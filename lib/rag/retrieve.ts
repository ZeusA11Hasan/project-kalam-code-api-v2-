// ─── RAG RETRIEVE — PINECONE-BACKED ──────────────────────────────────────────
// FIX #5 + #6: This module previously used a local SQLite DB (ragDb) with
// in-memory cosine similarity. It now delegates to retrieveRelevantContext
// from lib/rag/index.ts which queries Pinecone with proper:
//   - userId metadata filtering (prevents cross-user context bleed)
//   - Relevance score thresholding (prevents hallucination)
//   - Strict grounding rules
//
// The old ScoredChunk interface and local retrieval logic have been removed.

import { retrieveRelevantContext } from "./index"

interface ScoredChunk {
  content: string
  score: number
  priority: number
  source: string
}

/**
 * Retrieves relevant RAG chunks for a query using Pinecone.
 * 
 * @param query - The user's question or search query
 * @param userId - Required. Ensures retrieval is scoped to this user's documents only.
 * @param sessionId - Optional. Further scopes retrieval to a specific session.
 * @returns Array of scored chunks with content and metadata
 */
export async function retrieveRagChunks(
  query: string,
  userId: string = "default",
  sessionId?: string
): Promise<ScoredChunk[]> {
  // Delegate to the Pinecone-backed retrieval which already handles:
  //  - userId metadata filtering
  //  - MIN_RELEVANCE_SCORE thresholding
  //  - Grounding rule injection
  //  - Full logging of chunks + scores

  const contextString = await retrieveRelevantContext(query, userId, sessionId, 5)

  if (!contextString || contextString.trim().length === 0) {
    console.log(`[retrieveRagChunks] No relevant context found for query.`)
    return []
  }

  // Parse the context string back into ScoredChunk format for backwards compat
  // with callers that expect the old interface.
  const chunks: ScoredChunk[] = []
  const sections = contextString.split(/--- SOURCE:/)

  for (const section of sections) {
    if (!section.trim()) continue

    // Extract metadata from header line: "filename | Chunk: N | Relevance: XX% ---"
    const headerMatch = section.match(/^(.*?)\s*\|\s*Chunk:\s*(\d+)\s*\|\s*Relevance:\s*([\d.]+)%\s*---/)
    if (headerMatch) {
      const source = headerMatch[1].trim()
      const score = parseFloat(headerMatch[3]) / 100
      // Extract content (everything after the header line, before grounding rule)
      const content = section
        .replace(/^.*?---\n/, "")
        .replace(/\[GROUNDING RULE\][\s\S]*$/, "")
        .trim()

      if (content.length > 0) {
        chunks.push({
          content,
          score,
          priority: 1, // All Pinecone chunks treated equally
          source,
        })
      }
    }
  }

  console.log(`[retrieveRagChunks] Returning ${chunks.length} parsed chunks.`)
  return chunks
}
