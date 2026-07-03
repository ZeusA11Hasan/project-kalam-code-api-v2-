import { NextRequest, NextResponse } from "next/server"
import { createClient } from "@supabase/supabase-js"
import pdfParse from "pdf-parse"
import { GoogleGenerativeAI } from "@google/generative-ai"
import { indexDocumentToPinecone } from "@/lib/rag"

// Initialize Supabase Client
const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!
const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
const supabase = createClient(supabaseUrl, supabaseKey)

// Initialize Gemini
const genAI = new GoogleGenerativeAI(process.env.GOOGLE_GEMINI_API_KEY || "")

export async function POST(req: NextRequest) {
  try {
    const formData = await req.formData()
    const file = formData.get("file") as File
    if (!file) {
      return NextResponse.json({ error: "No file provided" }, { status: 400 })
    }

    const buffer = Buffer.from(await file.arrayBuffer())
    const fileName = `${Date.now()}_${file.name.replace(/\s+/g, "_")}`

    // 1. Upload to Supabase Storage (files bucket)
    const { data: uploadData, error: uploadError } = await supabase.storage
      .from("files")
      .upload(fileName, buffer, {
        contentType: file.type,
        upsert: false
      })

    if (uploadError) {
      console.error("Supabase Upload Error:", uploadError)
      return NextResponse.json({ error: "Failed to upload file to storage" }, { status: 500 })
    }

    const { data: publicUrlData } = supabase.storage.from("files").getPublicUrl(fileName)
    const fileUrl = publicUrlData.publicUrl

    let extractedContext = ""
    const userId = req.headers.get("x-user-id") || "anonymous"

    // 2. Process based on File Type — ALL text content is routed to Pinecone.
    // Images are analysed by Gemini Vision then also indexed for semantic retrieval.
    if (file.type === "application/pdf") {
      try {
        const pdfData = await pdfParse(buffer)
        const fullText = pdfData.text

        console.log(`[Upload] PDF extracted — ${fullText.length} chars from "${file.name}" (user: ${userId})`)
        console.log(`[Upload] Preview: ${fullText.substring(0, 300).replace(/\n/g, " ")}...`)

        if (fullText.trim().length > 0) {
          await indexDocumentToPinecone(fullText, file.name, userId)
          extractedContext = `[INDEXED] "${file.name}" has been vectorised and is ready for semantic retrieval.`
        } else {
          extractedContext = `[WARNING] PDF text extraction returned empty. The file may be image-only.`
        }
      } catch (err) {
        console.error("[Upload] PDF Parse Error:", err)
        extractedContext = "[Error extracting text from PDF]"
      }
    } else if (file.type.startsWith("text/")) {
      // Plain text / markdown / source code — index directly into Pinecone
      try {
        const fullText = buffer.toString("utf-8")
        console.log(`[Upload] Text file — ${fullText.length} chars from "${file.name}" (user: ${userId})`)

        if (fullText.trim().length > 0) {
          await indexDocumentToPinecone(fullText, file.name, userId)
          extractedContext = `[INDEXED] "${file.name}" has been vectorised and is ready for semantic retrieval.`
        } else {
          extractedContext = "[WARNING] Text file was empty."
        }
      } catch (err) {
        console.error("[Upload] Text Index Error:", err)
        extractedContext = "[Error indexing text file]"
      }
    } else if (file.type.startsWith("image/")) {
      // Images: extract description via Gemini Vision, then index the description
      try {
        if (!process.env.GOOGLE_GEMINI_API_KEY) {
          extractedContext = "[Image uploaded, but GOOGLE_GEMINI_API_KEY is missing — cannot analyse.]"
        } else {
          const model = genAI.getGenerativeModel({ model: "gemini-1.5-flash" })
          const base64Data = buffer.toString("base64")
          const prompt = "Describe this image in full detail as educational content for a student, including all visible text and diagrams."
          const imageParts = [{ inlineData: { data: base64Data, mimeType: file.type } }]
          const result = await model.generateContent([prompt, ...imageParts])
          const description = (await result.response).text()

          console.log(`[Upload] Gemini Vision result — ${description.length} chars for "${file.name}"`)

          // Index the image description so it becomes searchable in RAG
          if (description.trim().length > 0) {
            await indexDocumentToPinecone(description, `image:${file.name}`, userId)
          }
          extractedContext = description
        }
      } catch (err) {
        console.error("[Upload] Gemini Vision Error:", err)
        extractedContext = "[Error analysing image with Gemini Vision]"
      }
    } else {
      extractedContext = `[Unsupported file type: ${file.type}]`
    }

    return NextResponse.json({
      url: fileUrl,
      type: file.type,
      name: file.name,
      context: extractedContext
    })
  } catch (error: any) {
    console.error("Upload Route Error:", error)
    return NextResponse.json({ error: error.message }, { status: 500 })
  }
}
