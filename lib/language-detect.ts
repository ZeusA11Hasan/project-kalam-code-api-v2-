/**
 * Shared Language Detection Utility
 * 
 * Centralized Tamil/English detection used across STT, AI prompt, and TTS layers.
 * Uses Tamil Unicode range \u0B80-\u0BFF and known Tanglish words.
 */

// Tamil Unicode range: \u0B80-\u0BFF
const TAMIL_UNICODE_REGEX = /[\u0B80-\u0BFF]/

// Common Tanglish words — Tamil words written in English script
const TANGLISH_WORDS = [
    "enna", "epdi", "inga", "pannu", "iruku", "venum",
    "seri", "appo", "ippo", "athukku", "idhu", "adhu",
    "theriyala", "purila", "solluga", "enaku", "podu",
    "paaru", "vanakkam", "nandri", "romba", "konjam",
    "illa", "aamaa", "aama", "sollu", "keelu", "vaanga",
    "panna", "pannunga", "irukku", "theriyum", "theriyathu",
    "eppadi", "yenna", "yaaru", "enga", "ange", "inge",
    "mudiyala", "mudiyum", "vendam", "aagum", "pogum",
    "varum", "padam", "padikka", "kaattru", "thanni",
    "nalla", "kettadu", "perisu", "sirisu"
]

/**
 * Check if text contains Tamil Unicode characters
 */
export function hasTamilScript(text: string): boolean {
    return TAMIL_UNICODE_REGEX.test(text)
}

/**
 * Check if text contains known Tanglish words
 */
export function hasTanglishWords(text: string): boolean {
    const lower = text.toLowerCase()
    return TANGLISH_WORDS.some(word => {
        const regex = new RegExp(`\\b${word}\\b`, 'i')
        return regex.test(lower)
    })
}

/**
 * Detect language mode from transcript text.
 * Returns 'tamil' if Tamil script or Tanglish words are found, else 'english'.
 */
export function detectLanguageFromText(text: string): 'tamil' | 'english' {
    if (hasTamilScript(text) || hasTanglishWords(text)) {
        return 'tamil'
    }
    return 'english'
}

/**
 * Get TTS language code based on detected language
 */
export function getTTSLanguageCode(language: 'tamil' | 'english'): string {
    return language === 'tamil' ? 'ta-IN' : 'en-IN'
}

/**
 * Get TTS voice name for Edge TTS based on detected language
 */
export function getEdgeTTSVoice(language: 'tamil' | 'english'): string {
    return language === 'tamil' ? 'ta-IN-PallaviNeural' : 'en-US-AriaNeural'
}

/**
 * Get AI prompt language mode string
 */
export function getAILanguageMode(language: 'tamil' | 'english'): string {
    return language === 'tamil' ? 'mixed' : 'english'
}
