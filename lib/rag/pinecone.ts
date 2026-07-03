import { Pinecone } from "@pinecone-database/pinecone"
import { Document } from "@langchain/core/documents"
import { GoogleGenerativeAI } from "@google/generative-ai"

export const getPineconeClient = () => {
  if (!process.env.PINECONE_API_KEY) {
    throw new Error("PINECONE_API_KEY is missing in environment variables.");
  }
  return new Pinecone({
    apiKey: process.env.PINECONE_API_KEY,
  })
}

const genAI = new GoogleGenerativeAI(process.env.GOOGLE_GEMINI_API_KEY || "")

export const getGeminiEmbedding = async (text: string) => {
  const model = genAI.getGenerativeModel({ model: "text-embedding-004" })
  const result = await model.embedContent(text)
  return result.embedding.values
}

// Ensure the index exists, if not, create it
export const setupPineconeIndex = async () => {
    const pc = getPineconeClient();
    const indexName = process.env.PINECONE_INDEX || 'kalam-code'
    
    try {
        const indexList = await pc.listIndexes()
        const indexExists = indexList.indexes?.some(index => index.name === indexName)
        
        if (!indexExists) {
            console.log(`Creating Pinecone index: ${indexName}`)
             await pc.createIndex({
                name: indexName,
                dimension: 768, // text-embedding-004 dimensions
                metric: 'cosine',
                spec: { 
                  serverless: { 
                    cloud: 'aws', 
                    region: 'us-east-1' // adjust to your preference
                  }
                } 
            })
            console.log(`Pinecone index ${indexName} created successfully.`)
        } else {
             console.log(`Pinecone index ${indexName} already exists.`)
        }
        
    } catch(err) {
        console.error("Error setting up Pinecone index:", err)
    }
}
