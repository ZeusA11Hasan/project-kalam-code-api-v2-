"use client";

import React, { useState, useRef, useEffect, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
    Code,
    Repeat,
    List,
    Sparkles,
    Lock,
    Check,
    Terminal,
    Cpu,
    Variable,
    Layers,
    ChevronRight,
    Pencil,
    Star,
    Crown,
    PenTool
} from "lucide-react";
import { cn } from "@/lib/utils";

// --- Types ---
type NodeStatus = "completed" | "current" | "locked";

interface LearningNode {
    id: string;
    title: string;
    description: string;
    status: NodeStatus;
    icon: React.ElementType;
}

// --- Data ---
const levels: LearningNode[] = [
    { id: "1", title: "Variables & Datatypes", description: "Learn how to store and manipulate data in your AI programs.", status: "completed", icon: Variable },
    { id: "2", title: "Logic & Branching", description: "Control the flow of your program with if-else statements.", status: "completed", icon: Code },
    { id: "3", title: "Loops & Iteration", description: "Repeat tasks efficiently using for and while loops.", status: "current", icon: Repeat },
    { id: "4", title: "Functions & Logic", description: "Write reusable blocks of code for your AI system.", status: "locked", icon: Terminal },
    { id: "5", title: "Lists & Collections", description: "Handle multiple pieces of data with arrays and objects.", status: "locked", icon: List },
    { id: "6", title: "Neural Networks 101", description: "Introduction to the architecture of modern AI.", status: "locked", icon: Layers },
    { id: "7", title: "Build Your Own AI", description: "Combine everything to create your first personal AI chatbot.", status: "locked", icon: Sparkles }
];

// THE NEW ORGANIC PATH: Loops, Bends, and Asymmetry
const ROADMAP_PATH = "M 400,0 C 400,150 650,100 650,300 C 650,500 200,400 200,600 C 200,800 600,700 600,900 C 600,1050 450,1100 400,1000 C 350,900 500,850 550,1000 C 600,1150 250,1200 250,1400 C 250,1650 550,1600 400,1800";

// --- Components ---

const DoodleNode = ({
    node,
    index,
    isExpanded,
    onToggle,
    position
}: {
    node: LearningNode;
    index: number;
    isExpanded: boolean;
    onToggle: () => void;
    position: { x: number; y: number; angle: number };
}) => {
    const Icon = node.icon;
    
    // Perpendicular Offsetting logic - removed to align with path
    const amount = 0;
    const offsetX = Math.cos(position.angle + Math.PI / 2) * amount;
    const offsetY = Math.sin(position.angle + Math.PI / 2) * amount;

    return (
        <div 
            className="absolute z-30"
            style={{ 
                left: `${((position.x + offsetX) / 800) * 100}%`,
                top: `${((position.y + offsetY) / 1800) * 100}%`,
                transform: "translate(-50%, -50%)",
                filter: "url(#wobble)"
            }}
        >
            <motion.div
                initial={{ opacity: 0, scale: 0.5, rotate: -15 }}
                animate={{ opacity: 1, scale: 1, rotate: index % 2 === 0 ? 5 : -5 }}
                whileHover={{ scale: 1.1, rotate: index % 2 === 0 ? 8 : -8 }}
                transition={{ 
                    delay: 0.2 + index * 0.1,
                    type: "spring",
                    stiffness: 200,
                    damping: 10
                }}
                className="group flex cursor-pointer flex-col items-center"
                onClick={onToggle}
            >
                {/* HAND-DRAWN STICKER NODE */}
                <div className="relative">
                    {/* Scribble Shadow */}
                    <div className="absolute inset-0 translate-x-3 translate-y-3 rounded-full bg-black/10 blur-xl" />

                    <div className={cn(
                        "relative size-24 rounded-[30%_70%_70%_30%_/_30%_30%_70%_70%] border-4 shadow-lg transition-all duration-300",
                        "flex items-center justify-center",
                        node.status === "completed" 
                            ? "rotate-[-2deg] border-black/80 bg-yellow-300 text-black" 
                            : node.status === "current"
                            ? "rotate-[3deg] scale-110 border-black/90 bg-blue-400 text-white"
                            : "rotate-[-5deg] border-white/20 bg-white/10 text-white/30"
                    )}>
                        <div className="relative z-10 filter-none">
                            {node.status === "completed" ? (
                                <Crown size={36} strokeWidth={2.5} />
                            ) : node.status === "current" ? (
                                <Star size={40} strokeWidth={2.5} fill="white" />
                            ) : (
                                <Icon size={32} strokeWidth={2} />
                            )}
                        </div>

                        {/* Hand-drawn Highlights */}
                        <div className="absolute left-4 top-2 h-2 w-6 rotate-[-20deg] rounded-full bg-white/40 blur-[1px]" />
                    </div>

                    {/* Level Number Sticker */}
                    <div className={cn(
                        "absolute -right-2 -top-2 rotate-12 border-2 border-black px-3 py-1 text-xs font-black italic shadow-md",
                        node.status === "completed" ? "bg-amber-400" : 
                        node.status === "current" ? "bg-pink-400" : "bg-white/5"
                    )}>
                        #{index + 1}
                    </div>
                </div>

                {/* DOODLE LABELS */}
                <div className={cn(
                    "mt-4 px-4 py-1 text-center transition-opacity duration-300",
                    isExpanded ? "opacity-0" : "opacity-100"
                )}>
                    <h3 className="text-sm font-black uppercase italic tracking-wide text-white/80 decoration-wavy group-hover:text-yellow-300 group-hover:underline">
                        {node.title}
                    </h3>
                </div>

                {/* EXPANSION PANEL - SKETCHY CARD */}
                <AnimatePresence>
                    {isExpanded && (
                        <motion.div
                            initial={{ opacity: 0, scale: 0.8, y: 10, rotate: -2 }}
                            animate={{ opacity: 1, scale: 1, y: 0, rotate: 0 }}
                            exit={{ opacity: 0, scale: 0.8, y: 10, rotate: 2 }}
                            className="absolute top-36 z-[100] w-72 rounded-[1rem_5rem_2rem_4rem] border-4 border-black bg-white p-6 text-black shadow-[10px_10px_0px_rgba(0,0,0,0.2)]"
                        >
                            <div className="mx-auto mb-4 h-2 w-16 rounded-full bg-black/10" />
                            <h4 className="mb-2 text-xl font-black uppercase italic tracking-tighter">{node.title}</h4>
                            <p className="mb-6 font-mono text-xs font-bold leading-tight text-black/60">
                                {node.description}
                            </p>
                            <button className={cn(
                                "w-full border-4 border-black py-4 text-[12px] font-black uppercase tracking-widest shadow-md transition-all hover:translate-x-1 hover:translate-y-1",
                                node.status === "locked" ? "cursor-not-allowed bg-black/10 text-black/30" : "bg-yellow-300 shadow-[5px_5px_0px_black] hover:bg-yellow-400"
                            )}>
                                {node.status === "locked" ? "LOCKED" : "LET'S DO IT!"}
                            </button>
                        </motion.div>
                    )}
                </AnimatePresence>
            </motion.div>
        </div>
    );
};

const LearningPath = () => {
    const [expandedId, setExpandedId] = useState<string | null>(null);
    const pathRef = useRef<SVGPathElement>(null);
    const containerRef = useRef<HTMLDivElement>(null);
    const [nodePositions, setNodePositions] = useState<{ x: number; y: number; angle: number }[]>([]);

    const calculatePositions = useCallback(() => {
        if (!pathRef.current) return;
        const path = pathRef.current;
        const totalLength = path.getTotalLength();
        const step = totalLength / (levels.length + 1);

        const positions = levels.map((_, i) => {
            const dist = step * (i + 1);
            const p1 = path.getPointAtLength(dist);
            const p2 = path.getPointAtLength(dist + 1);
            const angle = Math.atan2(p2.y - p1.y, p2.x - p1.x);
            
            return { x: p1.x, y: p1.y, angle };
        });

        setNodePositions(positions);
    }, []);

    useEffect(() => {
        setTimeout(calculatePositions, 100);
        const observer = new ResizeObserver(() => calculatePositions());
        if (containerRef.current) observer.observe(containerRef.current);
        window.addEventListener("resize", calculatePositions);
        return () => {
            observer.disconnect();
            window.removeEventListener("resize", calculatePositions);
        };
    }, [calculatePositions]);

    return (
        <div className="relative min-h-screen w-full overflow-x-hidden bg-[#0a0a0a] font-sans text-white selection:bg-yellow-400/50">
            {/* DOODLE BACKGROUND */}
            <div className="pointer-events-none fixed inset-0 opacity-20">
                {/* Graph/Grid Paper Effect */}
                <div className="absolute inset-0 bg-[linear-gradient(rgba(255,255,255,0.05)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.05)_1px,transparent_1px)] bg-[size:40px_40px]" />
                <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/notebook-dark.png')]" />
                
                {/* Random Sketches in Margin */}
                <div className="absolute right-10 top-20 rotate-12">
                    <Pencil size={120} strokeWidth={1} className="text-white/20" />
                </div>
                <div className="absolute bottom-20 left-10 -rotate-12">
                    <PenTool size={100} strokeWidth={1} className="text-white/20" />
                </div>
            </div>

            {/* Header */}
            <header className="relative z-20 px-6 pb-16 pt-32 text-center">
                <motion.div
                    initial={{ opacity: 0, scale: 0.8, rotate: -2 }}
                    animate={{ opacity: 1, scale: 1, rotate: 0 }}
                    transition={{ duration: 0.8, type: "spring" }}
                >
                    <div className="mb-8 inline-block rotate-[-2deg] border-4 border-dashed border-white bg-white/5 px-6 py-2">
                        <span className="text-xs font-black uppercase italic tracking-widest text-white/50">The Journal</span>
                    </div>
                    <h1 className="text-7xl font-black uppercase italic tracking-widest text-white [text-shadow:5px_5px_0px_rgba(255,255,255,0.1)] md:text-9xl">
                        Progress 
                    </h1>
                    <p className="mt-4 text-sm font-black uppercase italic tracking-widest text-white/40">
                        Sketching out the path to greatness.
                    </p>
                </motion.div>
            </header>

            {/* Main Roadmap */}
            <main 
                ref={containerRef}
                className="relative mx-auto mb-80 h-[1800px] max-w-4xl"
            >
                {/* SVG PATH: MARKER STROKE */}
                <div className="pointer-events-none absolute inset-0">
                    <svg 
                        className="size-full overflow-visible" 
                        viewBox="0 0 800 1800"
                        preserveAspectRatio="xMidYMid meet"
                    >
                        <defs>
                            {/* THE WOBBLE FILTER: Makes everything look hand-drawn */}
                            <filter id="wobble">
                                <feTurbulence type="fractalNoise" baseFrequency="0.05" numOctaves="3" result="noise" />
                                <feDisplacementMap in="SourceGraphic" in2="noise" scale="4" />
                            </filter>
                        </defs>

                        {/* Hand-drawn Path Layers */}
                        <path
                            d={ROADMAP_PATH}
                            fill="none"
                            stroke="white"
                            strokeWidth="10"
                            strokeOpacity="0.05"
                            filter="url(#wobble)"
                        />
                        <motion.path
                            ref={pathRef}
                            d={ROADMAP_PATH}
                            fill="none"
                            stroke="white"
                            strokeWidth="4"
                            strokeLinecap="round"
                            strokeDasharray="10 15"
                            initial={{ pathLength: 0, opacity: 0 }}
                            animate={{ pathLength: 1, opacity: 0.3 }}
                            transition={{ duration: 2.5, ease: "easeInOut" }}
                            filter="url(#wobble)"
                        />

                        {/* Animated "Pencil" line */}
                        <motion.path
                            d={ROADMAP_PATH}
                            fill="none"
                            stroke="#fbbf24"
                            strokeWidth="4"
                            strokeLinecap="round"
                            initial={{ pathLength: 0 }}
                            animate={{ pathLength: 0.4 }}
                            className="opacity-60"
                            filter="url(#wobble)"
                        />

                        {/* Doodle Particles */}
                        {[...Array(20)].map((_, i) => (
                            <motion.circle key={i} r={Math.random() * 2 + 1} fill="#fff" opacity="0.2">
                                <animateMotion 
                                    dur={`${8 + Math.random() * 5}s`}
                                    repeatCount="indefinite"
                                    begin={`${i * 0.5}s`}
                                    path={ROADMAP_PATH}
                                />
                            </motion.circle>
                        ))}
                    </svg>
                </div>

                {/* Level Nodes Layer */}
                <div className="absolute inset-0">
                    {nodePositions.length > 0 && levels.map((node, index) => (
                        <DoodleNode
                            key={node.id}
                            node={node}
                            index={index}
                            isExpanded={expandedId === node.id}
                            onToggle={() => setExpandedId(expandedId === node.id ? null : node.id)}
                            position={nodePositions[index]}
                        />
                    ))}
                </div>
            </main>

            {/* DOODLE FOOTER HUD */}
            <footer className="fixed bottom-12 left-1/2 z-[110] w-[92%] max-w-sm -translate-x-1/2">
                <motion.div
                    initial={{ opacity: 0, y: 50, rotate: 2 }}
                    animate={{ opacity: 1, y: 0, rotate: -2 }}
                    className="rounded-[2rem_0.5rem_3rem_1rem] border-4 border-black bg-white p-6 text-black shadow-[8px_8px_0px_black]"
                >
                    <div className="flex items-center gap-6">
                        <div className="relative flex size-16 items-center justify-center rounded-full border-4 border-black bg-yellow-300">
                             <Pencil size={24} className="rotate-[-45deg]" />
                             <span className="absolute -bottom-2 -right-2 border-2 border-black bg-pink-400 px-1 text-[10px] font-black">42%</span>
                        </div>
                        <div>
                            <p className="mb-1 text-lg font-black uppercase italic leading-none tracking-tighter">Sketching Life</p>
                            <p className="font-mono text-[10px] font-bold uppercase leading-none text-black/50">Mission 3 in Progress</p>
                        </div>
                    </div>
                </motion.div>
            </footer>
        </div>
    );
};

export default LearningPath;

