"use client"

import React from "react"
import { motion } from "framer-motion"

interface LanguageToggleButtonProps {
    language: "mixed" | "english"
    onToggle: () => void
    className?: string
    size?: "sm" | "md" | "lg"
}

export function LanguageToggleButton({
    language,
    onToggle,
    className = "",
    size = "md"
}: LanguageToggleButtonProps) {
    const isFlipped = language === "english"

    const sizeClasses = {
        sm: "size-8 text-sm", // 32px
        md: "size-11 text-base", // 44px
        lg: "size-14 text-lg" // 56px
    }

    return (
        <div
            className={`group relative shrink-0 cursor-pointer ${sizeClasses[size]} ${className}`}
            style={{ perspective: "1000px" }}
            onClick={onToggle}
            title={language === "mixed" ? "Switch to English Only" : "Switch to Tamil+English"}
        >
            <motion.div
                className="relative size-full rounded-full"
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                animate={{ rotateY: isFlipped ? 180 : 0 }}
                transition={{
                    type: "spring",
                    stiffness: 200,
                    damping: 18,
                    mass: 0.8
                }}
                style={{ transformStyle: "preserve-3d" }}
            >
                {/* Front Side: Tamil ('அ') */}
                <div
                    className="absolute inset-0 flex items-center justify-center rounded-full border border-white/5 bg-[#0d0d0f] shadow-[0_4px_12px_rgba(0,0,0,0.8)]"
                    style={{
                        backfaceVisibility: "hidden",
                        WebkitBackfaceVisibility: "hidden"
                    }}
                >
                    {/* subtle glow */}
                    <div className="pointer-events-none absolute inset-0 rounded-full bg-gradient-to-tr from-[#FF9500]/10 to-transparent" />
                    <span className="z-10 select-none font-bold text-[#FF9500] transition-colors group-hover:text-[#FF9500]">அ</span>
                </div>

                {/* Back Side: English ('A') */}
                <div
                    className="absolute inset-0 flex items-center justify-center rounded-full border border-white/5 bg-[#0d0d0f] shadow-[0_4px_12px_rgba(0,0,0,0.8)]"
                    style={{
                        backfaceVisibility: "hidden",
                        WebkitBackfaceVisibility: "hidden",
                        transform: "rotateY(180deg)"
                    }}
                >
                    {/* subtle glow */}
                    <div className="pointer-events-none absolute inset-0 rounded-full bg-gradient-to-tr from-[#0A84FF]/10 to-transparent" />
                    <span
                        className="z-10 select-none text-2xl text-white"
                        style={{
                            fontFamily: "Georgia, 'Times New Roman', serif",
                            fontStyle: "italic",
                            fontWeight: 600
                        }}
                    >
                        E
                    </span>
                </div>
            </motion.div>
        </div>
    )
}
