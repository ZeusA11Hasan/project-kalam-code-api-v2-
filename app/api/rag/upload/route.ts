import { NextResponse } from "next/server"
import { indexDocumentToPinecone } from "@/lib/rag"

// Removed: localVectorDB — replaced entirely by Pinecone via indexDocumentToPinecone.
// This endpoint now accepts pre-chunked text segments and indexes them into Pinecone
// with the caller-supplied userId so retrieval can be filtered per-user.

export const runtime = "nodejs"

export async function POST(req: Request) {
  try {
    const body = await req.json()
    const { chunks, filename, userId, sessionId } = body

    if (!chunks || !Array.isArray(chunks) || chunks.length === 0) {
      return NextResponse.json(
        { error: "Missing or invalid 'chunks' array in request body." },
        { status: 400 }
      )
    }

    if (!userId) {
      return NextResponse.json(
        { error: "Missing 'userId'. All chunks must be scoped to a user." },
        { status: 400 }
      )
    }

    const resolvedFilename = filename || "unknown_file"

    console.log(`[RAG INGEST] Received ${chunks.length} chunks for file "${resolvedFilename}" (user: ${userId})`)

    // Join all chunks into a single text blob so indexDocumentToPinecone
    // applies its own overlap-aware chunker for optimal semantic retrieval.
    const fullText = chunks
      .filter((c: any) => typeof c === "string" && c.trim().length > 0)
      .join("\n\n")

    if (fullText.trim().length === 0) {
      return NextResponse.json({ error: "All provided chunks were empty." }, { status: 400 })
    }

    await indexDocumentToPinecone(fullText, resolvedFilename, userId, sessionId)

    console.log(`[RAG INGEST] Pinecone indexing complete for "${resolvedFilename}".`)

    return NextResponse.json({
      status: "indexed",
      filename: resolvedFilename,
      userId,
      chunkCount: chunks.length,
    })
  } catch (error: any) {
    console.error("[RAG INGEST] Error:", error)
    return NextResponse.json({ error: error.message }, { status: 500 })
  }
}
