import { getPineconeClient, getGeminiEmbedding } from "./pinecone"
import { Document } from "@langchain/core/documents"

export const MAX_CHUNK_SIZE = 1500
export const CHUNK_OVERLAP = 200

// Minimum cosine similarity score to include a chunk in context.
// Chunks below this threshold are discarded to prevent hallucination.
const MIN_RELEVANCE_SCORE = 0.70

// ─── INDEXING ─────────────────────────────────────────────────────────────────

export const indexDocumentToPinecone = async (
  fullText: string,
  filename: string,
  userId: string,
  sessionId?: string
) => {
  if (!process.env.PINECONE_API_KEY) {
    console.warn("[RAG] PINECONE_API_KEY missing. Skipping indexing.");
    return;
  }
  const pc = getPineconeClient()
  const index = pc.index(process.env.PINECONE_INDEX || "kalam-code")

  // Fixed-stride chunker with overlap to maintain semantic continuity
  const chunks: Document[] = []
  let i = 0
  while (i < fullText.length) {
    const chunkStr = fullText.substring(i, i + MAX_CHUNK_SIZE)
    chunks.push(
      new Document({
        pageContent: chunkStr,
        metadata: {
          filename,
          userId,
          sessionId: sessionId || "default"
        }
      })
    )
    i += MAX_CHUNK_SIZE - CHUNK_OVERLAP
  }

  console.log(`[RAG] Indexing ${chunks.length} chunks for file "${filename}" (user: ${userId})`)

  const vectors: any[] = []
  for (let j = 0; j < chunks.length; j++) {
    const chunk = chunks[j]
    try {
      const embedding = await getGeminiEmbedding(chunk.pageContent)
      vectors.push({
        id: `${userId}-${filename}-chunk${j}-${Date.now()}`,
        values: embedding,
        metadata: {
          ...chunk.metadata,
          text: chunk.pageContent,
          chunk_index: j,
        }
      })

      // Batch upsert every 10 vectors or at the end
      if (vectors.length >= 10 || j === chunks.length - 1) {
        await index.upsert(vectors)
        console.log(`[RAG] Upserted batch of ${vectors.length} vectors.`)
        vectors.length = 0
      }
    } catch (err) {
      console.error(`[RAG] Error embedding chunk ${j} of "${filename}":`, err)
    }
  }

  console.log(`[RAG] Indexing complete for "${filename}".`)
}

// ─── RETRIEVAL ────────────────────────────────────────────────────────────────
// FIX #5 (RAG Safety):
//   1. Strict metadata filter: only chunks belonging to current userId
//   2. Relevance score filtering: discard low-similarity chunks
//   3. Grounding rule appended to context string
//   4. Full logging of retrieved chunks and similarity scores

export const retrieveRelevantContext = async (
  query: string,
  userId: string,
  sessionId?: string,
  topK: number = 10
): Promise<string> => {
  const FALLBACK_MESSAGE = "\n\n[GROUNDING RULE] No matching context found in uploaded documents. You MUST reply exactly with: \"I don't have enough information from the uploaded documents to answer that.\"\n";

  if (!process.env.PINECONE_API_KEY) {
    console.warn("[RAG] PINECONE_API_KEY missing. Returning empty context.");
    return FALLBACK_MESSAGE;
  }
  const pc = getPineconeClient()
  const indexName = process.env.PINECONE_INDEX || "kalam-code"

  // Guard: Check that the index actually exists before querying
  try {
    const indexList = await pc.listIndexes()
    if (!indexList.indexes?.some(i => i.name === indexName)) {
      console.warn(`[RAG] Index "${indexName}" does not exist. Returning empty context.`)
      return FALLBACK_MESSAGE;
    }
  } catch (indexErr) {
    console.warn("[RAG] Failed to verify Pinecone index existence:", indexErr)
    return FALLBACK_MESSAGE;
  }

  const index = pc.index(indexName)

  try {
    console.log(`[RAG] Generating embedding for query: "${query.substring(0, 80)}..."`)
    const queryEmbedding = await getGeminiEmbedding(query)

    // ── STRICT METADATA FILTER (FIX #5) ─────────────────────────────────────
    // Only retrieve chunks belonging to this userId. This prevents cross-user
    // context bleed and ensures document grounding is per-student.
    const filter: Record<string, any> = { userId }
    if (sessionId) {
      filter.sessionId = sessionId
    }

    console.log(`[RAG] Querying Pinecone (topK: ${topK}, filter: ${JSON.stringify(filter)})`)
    const queryResponse = await index.query({
      vector: queryEmbedding,
      topK: 10, // Hardcoded to 10 to fetch broader candidates for reranking
      filter,
      includeMetadata: true
    })

    if (!queryResponse.matches || queryResponse.matches.length === 0) {
      console.log(`[RAG] No matches found for query.`)
      return FALLBACK_MESSAGE;
    }

    // ── CANDIDATE FILTERING & RE-RANKING (PRODUCTION UPGRADE) ───────────────
    let relevantMatches = queryResponse.matches.filter(m => {
      const score = m.score ?? 0
      const passes = score >= MIN_RELEVANCE_SCORE
      console.log(
        `[RAG] Candidate Chunk ${(m.metadata as any)?.chunk_index ?? '?'} ` +
        `from "${(m.metadata as any)?.filename ?? 'unknown'}" → ` +
        `score: ${(score * 100).toFixed(1)}% ${passes ? '✓' : '✗ DISCARDED'}`
      )
      return passes
    })

    if (relevantMatches.length === 0) {
      console.log(`[RAG] All candidate chunks below relevance threshold (${MIN_RELEVANCE_SCORE * 100}%). Returning empty context.`)
      return FALLBACK_MESSAGE;
    }

    // Re-rank by score descending
    relevantMatches.sort((a, b) => (b.score || 0) - (a.score || 0))
    // Slice top 4
    relevantMatches = relevantMatches.slice(0, 4)

    console.log(`[RAG] Finalizing top ${relevantMatches.length} reranked chunks:`)

    // ── BUILD CONTEXT STRING WITH PROVENANCE ────────────────────────────────
    let contextString = ""
    relevantMatches.forEach((match, idx) => {
      const score = match.score ? (match.score * 100).toFixed(1) : "N/A"
      const metadata = match.metadata as any
      const filename = metadata?.filename || "Unknown Document"
      const text = metadata?.text || ""
      const chunkIndex = metadata?.chunk_index ?? idx

      console.log(`  [RAG] Chunk ${chunkIndex} from "${filename}" → ${score}% relevance`)

      contextString += `\n--- SOURCE: ${filename} | Chunk: ${chunkIndex} | Relevance: ${score}% ---\n`
      contextString += `${text}\n`
    })

    // ── STRICT GROUNDING INSTRUCTION (FIX #5) ──────────────────────────────
    // Append an explicit instruction that the LLM must only answer from context.
    contextString += `\n\n[GROUNDING RULE] Answer ONLY using the document context above.\n`
    contextString += `If the answer is not present in the retrieved context, respond with:\n`
    contextString += `"I don't have enough information from the uploaded documents to answer that."\n`
    contextString += `Do NOT invent or extrapolate facts beyond what is in the context.\n`

    return contextString

  } catch (err) {
    console.error("[RAG] Retrieval error:", err)
    return FALLBACK_MESSAGE;
  }
}
