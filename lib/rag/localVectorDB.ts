// ─── LOCAL VECTOR DB — DEPRECATED ─────────────────────────────────────────────
// This module is no longer used. All vector storage and retrieval is handled by
// Pinecone via lib/rag/index.ts (indexDocumentToPinecone + retrieveRelevantContext).
//
// This file is kept as a stub to prevent import errors from any legacy code that
// may still reference it. All functions are no-ops that log deprecation warnings.
//
// TODO: Remove this file entirely once all imports are confirmed clean.

/** @deprecated Use indexDocumentToPinecone from lib/rag/index.ts instead */
export function addVector(_content: string, _embedding: number[]) {
  console.warn("[DEPRECATED] localVectorDB.addVector() called — use Pinecone instead.")
}

/** @deprecated Use retrieveRelevantContext from lib/rag/index.ts instead */
export function searchVectors(
  _queryEmbedding: number[],
  _k = 3
): { content: string; score: number }[] {
  console.warn("[DEPRECATED] localVectorDB.searchVectors() called — use Pinecone instead.")
  return []
}
