'use client';

import React, { useEffect, useRef, useState, useCallback } from 'react';
import { motion, AnimatePresence, useAnimation } from 'framer-motion';

// ─── Streak Tier Config ────────────────────────────────────────────────────────
const getTier = (streak: number) => {
  if (streak >= 30) return { scale: 1.35, glowSize: 64, glowOpacity: 0.85, label: 'LEGENDARY', color: '#FF3D00', accent: '#FFD700', speed: 0.55 };
  if (streak >= 15) return { scale: 1.15, glowSize: 48, glowOpacity: 0.70, label: 'BLAZING',   color: '#FF5500', accent: '#FFAA00', speed: 0.70 };
  if (streak >= 8)  return { scale: 1.0,  glowSize: 36, glowOpacity: 0.55, label: 'HOT',       color: '#FF6A00', accent: '#FFBB33', speed: 0.85 };
  if (streak >= 4)  return { scale: 0.85, glowSize: 28, glowOpacity: 0.40, label: 'WARM',      color: '#FF7A00', accent: '#FFC355', speed: 1.05 };
  return              { scale: 0.75, glowSize: 18, glowOpacity: 0.28, label: 'SPARK',     color: '#FF9500', accent: '#FFCC66', speed: 1.25 };
};

const MILESTONES = [3, 7, 14, 30];

interface Particle {
  id: number; x: number; y: number; vx: number; vy: number;
  size: number; color: string;
}

interface StreakFireProps {
  streak?: number;
  className?: string;
}

export const StreakFire: React.FC<StreakFireProps> = ({ streak = 3, className = '' }) => {
  const tier = getTier(streak);
  const [displayCount, setDisplayCount] = useState(streak);
  const prevStreakRef = useRef(streak);
  const [isMilestone, setIsMilestone] = useState(false);
  const [particles, setParticles] = useState<Particle[]>([]);
  const particleIdRef = useRef(0);
  const flameControls = useAnimation();
  const glowControls = useAnimation();
  const numberControls = useAnimation();

  // ── Particle burst ─────────────────────────────────────────────────────────
  const spawnParticles = useCallback((count: number, intensity: number) => {
    const colors = ['#FF9500', '#FFD60A', '#FF6B00', '#FFAA00', '#FF3D00', '#FFE066'];
    const newParticles: Particle[] = Array.from({ length: count }, () => {
      const angle = Math.random() * Math.PI * 2;
      const speed = (1.5 + Math.random() * 3) * intensity;
      return {
        id: particleIdRef.current++,
        x: 0, y: 0,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 2,
        size: 3 + Math.random() * 5,
        color: colors[Math.floor(Math.random() * colors.length)],
      };
    });
    setParticles(prev => [...prev, ...newParticles]);
    setTimeout(() => setParticles(prev => prev.filter(p => !newParticles.find(n => n.id === p.id))), 1200);
  }, []);

  const triggerHaptic = useCallback(async () => {
    await flameControls.start({ scale: [1, 1.18, 0.93, 1.06, 1], transition: { duration: 0.45, ease: 'easeOut' } });
  }, [flameControls]);

  const triggerMilestone = useCallback(async (day: number) => {
    setIsMilestone(true);
    const count = day >= 30 ? 40 : day >= 14 ? 28 : day >= 7 ? 18 : 10;
    const intensity = day >= 30 ? 1.8 : day >= 14 ? 1.4 : day >= 7 ? 1.1 : 0.8;
    spawnParticles(count, intensity);
    await Promise.all([
      flameControls.start({ scale: [1, 1.6, 0.85, 1.2, 1], rotate: [0, -8, 8, -4, 0], transition: { duration: 0.7 } }),
      glowControls.start({ opacity: [0.4, 1, 0.4], scale: [1, 2.4, 1], transition: { duration: 0.9, ease: 'easeOut' } }),
      numberControls.start({ scale: [1, 1.5, 0.9, 1], y: [0, -8, 4, 0], transition: { duration: 0.6, ease: 'backOut' } }),
    ]);
    setTimeout(() => setIsMilestone(false), 2500);
  }, [flameControls, glowControls, numberControls, spawnParticles]);

  useEffect(() => {
    const prev = prevStreakRef.current;
    const duration = 900;
    const startTime = performance.now();
    const animate = (now: number) => {
      const progress = Math.min((now - startTime) / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      setDisplayCount(Math.round(prev + (streak - prev) * eased));
      if (progress < 1) requestAnimationFrame(animate);
    };
    requestAnimationFrame(animate);
    prevStreakRef.current = streak;
    if (streak > prev) {
      if (MILESTONES.includes(streak)) triggerMilestone(streak);
      else if (prev !== 0) triggerHaptic();
    }
  }, [streak, triggerMilestone, triggerHaptic]);

  // Animation speed multiplier for CSS vars
  const s = tier.speed; // lower = faster (more intense)

  return (
    <div className={`sf-root ${className}`} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 16, cursor: 'pointer', userSelect: 'none', position: 'relative', padding: '16px 20px', transition: 'all 0.6s ease' }}>

      {/* ── Inline CSS animations ── */}
      <style>{`
        /* 1. Whole flame sways left-right like wind */
        @keyframes sf-sway {
          0%   { transform: rotate(-3deg) scaleX(1); }
          20%  { transform: rotate(2.5deg) scaleX(0.97); }
          40%  { transform: rotate(-1.5deg) scaleX(1.02); }
          60%  { transform: rotate(3.5deg) scaleX(0.96); }
          80%  { transform: rotate(-2deg) scaleX(1.01); }
          100% { transform: rotate(-3deg) scaleX(1); }
        }

        /* 2. Outer flame stretches and compresses — main "breathing" */
        @keyframes sf-outer {
          0%   { transform: scaleY(1)    scaleX(1)    skewX(0deg);   opacity: 1; }
          15%  { transform: scaleY(1.1)  scaleX(0.95) skewX(3deg);   opacity: 0.95; }
          30%  { transform: scaleY(0.93) scaleX(1.04) skewX(-2deg);  opacity: 1; }
          50%  { transform: scaleY(1.08) scaleX(0.96) skewX(2.5deg); opacity: 0.92; }
          65%  { transform: scaleY(0.96) scaleX(1.02) skewX(-1.5deg);opacity: 1; }
          80%  { transform: scaleY(1.05) scaleX(0.97) skewX(2deg);   opacity: 0.96; }
          100% { transform: scaleY(1)    scaleX(1)    skewX(0deg);   opacity: 1; }
        }

        /* 3. Inner flame flickers faster & out of phase */
        @keyframes sf-inner {
          0%   { transform: scaleY(1)    skewX(0deg)  scaleX(1); }
          10%  { transform: scaleY(1.15) skewX(-4deg) scaleX(0.94); }
          25%  { transform: scaleY(0.9)  skewX(3deg)  scaleX(1.05); }
          45%  { transform: scaleY(1.12) skewX(-3deg) scaleX(0.95); }
          60%  { transform: scaleY(0.93) skewX(4deg)  scaleX(1.04); }
          75%  { transform: scaleY(1.08) skewX(-2deg) scaleX(0.97); }
          88%  { transform: scaleY(0.97) skewX(2deg)  scaleX(1.02); }
          100% { transform: scaleY(1)    skewX(0deg)  scaleX(1); }
        }

        /* 4. Core glow pulses (brightest inner spot) */
        @keyframes sf-core {
          0%,100% { opacity: 0.85; transform: scale(1);    }
          35%      { opacity: 1;    transform: scale(1.18); }
          70%      { opacity: 0.8;  transform: scale(0.92); }
        }

        /* 5. Tip flicker — tiny rapid movement at top */
        @keyframes sf-tip {
          0%,100% { transform: translateY(0) scaleY(1); }
          25%      { transform: translateY(-3px) scaleY(1.08); }
          50%      { transform: translateY(2px)  scaleY(0.95); }
          75%      { transform: translateY(-2px) scaleY(1.04); }
        }

        /* 6. Persistent Embers — rising sparkles */
        @keyframes sf-ember {
          0%   { transform: translateY(0)   translateX(0)   scale(1);   opacity: 0; }
          20%  { transform: translateY(-15px) translateX(4px)  scale(1.2); opacity: 0.8; }
          40%  { transform: translateY(-30px) translateX(-6px) scale(1);   opacity: 0.6; }
          60%  { transform: translateY(-45px) translateX(8px)  scale(0.8); opacity: 0.4; }
          80%  { transform: translateY(-60px) translateX(-4px) scale(0.6); opacity: 0.2; }
          100% { transform: translateY(-75px) translateX(0)   scale(0);   opacity: 0; }
        }

        .sf-sway   { transform-origin: center bottom; animation: sf-sway  ${(s * 3).toFixed(1)}s ease-in-out infinite; }
        .sf-outer  { transform-origin: center bottom; animation: sf-outer ${(s * 2.3).toFixed(1)}s ease-in-out infinite; }
        .sf-inner  { transform-origin: center bottom; animation: sf-inner ${(s * 1.7).toFixed(1)}s ease-in-out infinite; }
        .sf-core   { transform-origin: center;        animation: sf-core  ${(s * 1.5).toFixed(1)}s ease-in-out infinite; }
        .sf-tip    { transform-origin: center bottom; animation: sf-tip   ${(s * 0.9).toFixed(1)}s ease-in-out infinite; }
        
        .sf-ember { 
          animation: sf-ember linear infinite;
        }

        .sf-root:hover .sf-outer { animation-duration: ${(s * 1.4).toFixed(1)}s; }
        .sf-root:hover .sf-inner { animation-duration: ${(s * 1.0).toFixed(1)}s; }
        .sf-root:hover .sf-sway  { animation-duration: ${(s * 1.8).toFixed(1)}s; }
      `}</style>

      {/* Milestone badge */}
      <AnimatePresence>
        {isMilestone && (
          <motion.div
            initial={{ opacity: 0, y: 8, scale: 0.8 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -8, scale: 0.9 }}
            style={{ position: 'absolute', top: -10, left: '50%', transform: 'translateX(-50%)', background: 'linear-gradient(135deg,#FF6B00,#FFD60A)', borderRadius: 20, padding: '3px 12px', fontSize: 9, fontWeight: 900, color: '#000', letterSpacing: '0.15em', whiteSpace: 'nowrap', zIndex: 20 }}
          >
            🎯 MILESTONE!
          </motion.div>
        )}
      </AnimatePresence>

      {/* Particles */}
      <div style={{ position: 'absolute', top: '30%', left: '50%', pointerEvents: 'none', zIndex: 30 }}>
        <AnimatePresence>
          {particles.map(p => (
            <motion.div
              key={p.id}
              initial={{ x: 0, y: 0, opacity: 1, scale: 1 }}
              animate={{ x: p.vx * 40, y: p.vy * 40, opacity: 0, scale: 0.2 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 1.1, ease: 'easeOut' }}
              style={{ position: 'absolute', width: p.size, height: p.size, borderRadius: '50%', background: p.color, boxShadow: `0 0 ${p.size * 2}px ${p.color}`, marginLeft: -p.size / 2, marginTop: -p.size / 2 }}
            />
          ))}
        </AnimatePresence>
      </div>

      {/* Flame wrapper */}
      <motion.div animate={glowControls} style={{ position: 'relative', display: 'flex', alignItems: 'center', justifyContent: 'center', width: 80, height: 80 }}>
        
        {/* Ambient glow */}
        <motion.div
          animate={{ opacity: [tier.glowOpacity * 0.7, tier.glowOpacity, tier.glowOpacity * 0.7], scale: [1, 1.14, 1] }}
          transition={{ duration: 2.2, repeat: Infinity, ease: 'easeInOut' }}
          style={{ position: 'absolute', inset: -(tier.glowSize / 3), borderRadius: '50%', background: `radial-gradient(circle, ${tier.color}55 0%, transparent 70%)`, filter: `blur(${tier.glowSize / 3}px)` }}
        />

        {/* SVG — kicked by Framer on milestone/haptic, normally CSS-animated */}
        <motion.div 
          animate={flameControls} 
          whileHover={{ scale: 1.15, filter: `brightness(1.2) drop-shadow(0 0 ${tier.glowSize / 2}px ${tier.accent})` }}
          style={{ transformOrigin: 'center bottom' }}
        >
          {/* CSS sway wrapper */}
          <div className="sf-sway">
            <svg
              width={70 * tier.scale} height={120 * tier.scale}
              viewBox="0 0 70 120"
              fill="none"
              style={{ 
                overflow: 'visible', 
                filter: `drop-shadow(0 0 ${tier.glowSize / 2.5}px ${tier.color}BB)`, 
                display: 'block', 
                transition: 'all 0.4s cubic-bezier(0.175, 0.885, 0.32, 1.275)',
                mixBlendMode: 'screen'
              }}
            >
              <defs>
                <filter id="fire-blur-lg" x="-50%" y="-50%" width="200%" height="200%">
                  <feGaussianBlur in="SourceGraphic" stdDeviation="1.2" />
                </filter>
                <filter id="fire-blur-sm" x="-50%" y="-50%" width="200%" height="200%">
                  <feGaussianBlur in="SourceGraphic" stdDeviation="0.4" />
                </filter>
                
                <radialGradient id="gradRed" cx="50%" cy="100%" r="100%">
                  <stop offset="0%"   stopColor="#FF2200" />
                  <stop offset="70%"  stopColor="#FF4400" stopOpacity="0.85" />
                  <stop offset="100%" stopColor="#FF0000" stopOpacity="0" />
                </radialGradient>
                <radialGradient id="gradOrange" cx="50%" cy="100%" r="85%">
                  <stop offset="0%"   stopColor="#FF6A00" />
                  <stop offset="55%"  stopColor="#FF9933" stopOpacity="1" />
                  <stop offset="100%" stopColor="#FF6600" stopOpacity="0" />
                </radialGradient>
                <radialGradient id="gradYellow" cx="50%" cy="95%" r="65%">
                  <stop offset="0%"   stopColor="#FFD700" />
                  <stop offset="65%"  stopColor="#FFFFAA" stopOpacity="1" />
                  <stop offset="100%" stopColor="#FFD700" stopOpacity="0" />
                </radialGradient>
                <radialGradient id="gradWhite" cx="50%" cy="100%" r="55%">
                  <stop offset="0%"  stopColor="#FFFFFF" />
                  <stop offset="85%" stopColor="#FFF3B0" stopOpacity="0.95" />
                  <stop offset="100%" stopColor="#FFFFFF" stopOpacity="0" />
                </radialGradient>
              </defs>

              {/* L1: Deep Spectral Blow (Asymmetric) */}
              <g className="sf-outer" style={{ animationDelay: '-0.3s', opacity: 0.15 }} filter="url(#fire-blur-lg)">
                 <path d="M35 110 C10 110 -5 90 -5 70 C-5 45 10 30 30 15 C30 30 35 35 35 25 C30 10 35 0 35 0 C38 10 40 30 35 25 C35 35 40 30 45 15 C60 30 75 45 75 70 C75 90 60 110 35 110Z" fill="url(#gradRed)" />
              </g>

              {/* L2: Main Tapered Body */}
              <g className="sf-outer" style={{ animationDelay: '-1.4s' }}>
                <path
                  d="M35 108 C22 108 5 95 5 75 C5 52 15 42 22 28 C28 38 34 42 35 34 C28 22 30 12 35 4 C40 12 42 22 35 34 C36 42 42 38 48 28 C55 42 65 52 65 75 C65 95 48 108 35 108Z"
                  fill="url(#gradOrange)"
                />
              </g>

              {/* L3: Pulsing Inner Wisps */}
              <g className="sf-inner" style={{ animationDelay: '-0.7s' }}>
                <path
                  d="M35 104 C25 104 12 92 12 75 C12 60 18 52 24 40 C26 48 30 50 32 46 C28 36 29 20 35 12 C41 20 42 36 38 46 C40 50 44 48 46 40 C52 52 58 60 58 75 C58 92 45 104 35 104Z"
                  fill="url(#gradYellow)"
                />
              </g>

              {/* L4: Blinding Incandescent Core */}
              <g className="sf-core" filter="url(#fire-blur-sm)">
                <path
                  d="M35 100 C30 100 22 92 22 80 C22 70 26 64 32 54 C32 58 34 60 35 58 C32 52 33 46 35 42 C37 46 38 52 35 58 C36 60 38 58 38 54 C44 64 48 70 48 80 C48 92 40 100 35 100Z"
                  fill="url(#gradWhite)"
                />
              </g>

              {/* Hot core pop reflection on base */}
              <ellipse cx="32" cy="85" rx="8" ry="4" fill="#FFFFFF" opacity={0.3} filter="url(#fire-blur-lg)" />

              {/* Tip Flash (High Frequency Flicker) */}
              <g className="sf-tip">
                 <path d="M35 8 C33 4 33 0 35 -4 C37 0 37 4 35 8Z" fill="#FFF" opacity={0.6} />
              </g>

              {/* Premium Shrapnel Sparks with Glow - Dense System */}
              {[...Array(32)].map((_, i) => (
                <rect
                  key={i}
                  x={24 + Math.random() * 22}
                  y={40 + Math.random() * 60}
                  width={0.6 + Math.random() * 0.8}
                  height={1.5 + Math.random() * 5}
                  rx={1}
                  fill="#FFCC00"
                  className="sf-ember"
                  style={{
                    animationDuration: `${0.35 + Math.random() * 0.45}s`,
                    animationDelay: `${i * 0.04}s`,
                    filter: `blur(${Math.random() * 0.3}px) brightness(1.7)`,
                  }}
                />
              ))}
            </svg>
          </div>
        </motion.div>
      </motion.div>

      {/* Streak Number + Labels Block */}
      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 4 }}>
        <motion.span
          animate={numberControls}
          style={{ fontSize: '2.6rem', fontWeight: 900, lineHeight: 1, background: `linear-gradient(135deg, ${tier.accent} 0%, ${tier.color} 100%)`, WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', backgroundClip: 'text', letterSpacing: '-0.03em', fontVariantNumeric: 'tabular-nums', transition: 'background 0.8s ease' }}
        >
          {displayCount}
        </motion.span>

        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 0 }}>
          <AnimatePresence mode="wait">
            <motion.span
              key={tier.label}
              initial={{ opacity: 0, y: 4 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -4 }}
              transition={{ duration: 0.4 }}
              style={{ fontSize: '0.5rem', fontWeight: 800, letterSpacing: '0.22em', textTransform: 'uppercase', color: tier.accent, opacity: 0.7 }}
            >
              {tier.label}
            </motion.span>
          </AnimatePresence>
          <span style={{ fontSize: '0.62rem', fontWeight: 600, letterSpacing: '0.14em', textTransform: 'uppercase', color: `${tier.color}99` }}>
            days streak
          </span>
        </div>
      </div>
    </div>
  );
};

export default StreakFire;
