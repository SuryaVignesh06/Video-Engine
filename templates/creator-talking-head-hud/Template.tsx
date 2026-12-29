import React from 'react';
import {
  AbsoluteFill,
  OffthreadVideo,
  interpolate,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from 'remotion';
import { z } from 'zod';
import { FONT_FAMILIES } from '../design-system/fonts';
import { SPRING_UI, SPRING_WHIP, handheldMicroSway, sineFloat, studioSpring } from '../design-system/physics';

export const CreatorTalkingHeadHUDPropsSchema = z.object({
  kickerText: z.string().default('THE REASON IS HIDDEN IN'),
  yellowHook: z.string().default('PLAIN SIGHT'),
  captionWord: z.string().default('COVERS'),
  ctaKeyword: z.string().default("COMMENT 'TEMPLATE'"),
  thumbnails: z
    .array(z.string())
    .default(['HOOK 01', 'EDIT 02', 'VIRAL 03']),
  videoFile: z.string().optional(),
  showBlueprintGrid: z.boolean().default(false),
});

export type CreatorTalkingHeadHUDProps = z.infer<typeof CreatorTalkingHeadHUDPropsSchema>;

/**
 * Template 04: creator-talking-head-hud (9:16, 1080x1920 @ 30fps)
 * Inspired by ref5 (66.43s creator talking-head tutorial reel):
 * - Warm golden-hour sunlit creator A-roll canvas (or real dropped videoFile!)
 * - Bold condensed yellow-gold (#FACC15) uppercase hook headline floating above head
 * - Fanned 3-card floating thumbnail arc hovering above the creator's silhouette
 * - Centered minimalist white word-by-word chest caption
 * - Glowing neon cyan-to-violet gradient CTA badge for comment automation
 * - Optional cobalt blue blueprint grid mode for 3D phone/UI cutaways
 */
export const CreatorTalkingHeadHUD: React.FC<CreatorTalkingHeadHUDProps> = ({
  kickerText,
  yellowHook,
  captionWord,
  ctaKeyword,
  thumbnails,
  videoFile,
  showBlueprintGrid,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const p1 = studioSpring(frame, fps, 0, SPRING_WHIP);
  const p2 = studioSpring(frame, fps, 5, SPRING_UI);
  const floatY = sineFloat(frame, fps, 10, 3.8);
  const sway = handheldMicroSway(frame, fps, 0.7);

  const cardColors = [
    ['#16A34A', '#14532D'],
    ['#2563EB', '#1E3A8A'],
    ['#EA580C', '#7C2D12'],
  ];

  return (
    <AbsoluteFill style={{ backgroundColor: '#0E1014', overflow: 'hidden' }}>
      {/* Background: Real A-roll video slot OR warm golden-hour studio backdrop */}
      {videoFile ? (
        <AbsoluteFill
          style={{
            transform: `scale(1.03) translate(${sway.x}px, ${sway.y}px)`,
          }}
        >
          <OffthreadVideo
            src={staticFile(videoFile)}
            muted
            style={{ width: '100%', height: '100%', objectFit: 'cover' }}
          />
        </AbsoluteFill>
      ) : (
        <AbsoluteFill
          style={{
            background: showBlueprintGrid
              ? 'radial-gradient(circle at 50% 42%, #1E3A8A 0%, #0F172A 65%, #020617 100%)'
              : 'radial-gradient(circle at 74% 38%, rgba(245,158,11,0.44) 0%, rgba(120,76,34,0.28) 38%, rgba(14,16,22,1) 78%)',
          }}
        >
          {showBlueprintGrid ? (
            <AbsoluteFill
              style={{
                backgroundImage:
                  'linear-gradient(to right, rgba(96,165,250,0.2) 1px, transparent 1px), linear-gradient(to bottom, rgba(96,165,250,0.2) 1px, transparent 1px)',
                backgroundSize: '80px 80px',
              }}
            />
          ) : (
            /* Stylized warm sunlit room + talking-head creator placeholder */
            <>
              <div
                style={{
                  position: 'absolute',
                  top: 380,
                  right: -40,
                  width: 520,
                  height: 760,
                  borderRadius: 40,
                  background: 'radial-gradient(circle, rgba(251,191,36,0.34), transparent 72%)',
                  filter: 'blur(40px)',
                }}
              />
              {/* Desk lamp glow silhouette */}
              <div
                style={{
                  position: 'absolute',
                  right: 90,
                  bottom: 520,
                  width: 240,
                  height: 240,
                  borderRadius: '50%',
                  background: 'radial-gradient(circle, rgba(254,240,138,0.65) 0%, rgba(245,158,11,0.2) 45%, transparent 72%)',
                }}
              />
              {/* Creator silhouette (person + MG layout guide) */}
              <svg
                width="1080"
                height="1200"
                viewBox="0 0 1080 1200"
                style={{ position: 'absolute', bottom: 0, left: 0 }}
              >
                <defs>
                  <linearGradient id="shirtGrad" x1="0%" y1="0%" x2="0%" y2="100%">
                    <stop offset="0%" stopColor="#F4EFE6" stopOpacity="0.92" />
                    <stop offset="100%" stopColor="#CBD5E1" stopOpacity="0.72" />
                  </linearGradient>
                </defs>
                {/* Head + cap outline */}
                <circle cx="540" cy="300" r="118" fill="#1F2937" stroke="rgba(250,204,21,0.45)" strokeWidth="3" />
                <path
                  d="M425 262 C425 186, 655 186, 655 262 Z"
                  fill="#FACC15"
                  fillOpacity="0.88"
                />
                <rect x="440" y="255" width="200" height="22" rx="11" fill="#1E293B" />
                {/* Shoulders / white tee */}
                <path
                  d="M170 1200 C180 760, 290 545, 540 545 C790 545, 900 760, 910 1200 Z"
                  fill="url(#shirtGrad)"
                />
                <text
                  x="540"
                  y="322"
                  textAnchor="middle"
                  fill="#F4EFE6"
                  fontSize="24"
                  fontFamily="monospace"
                  letterSpacing="3"
                >
                  A-ROLL
                </text>
              </svg>
            </>
          )}
        </AbsoluteFill>
      )}

      {/* Top/bottom subtle depth scrim so yellow hook & captions always pop */}
      <AbsoluteFill
        style={{
          pointerEvents: 'none',
          background:
            'linear-gradient(to bottom, rgba(8,10,16,0.72) 0%, transparent 32%, transparent 68%, rgba(8,10,16,0.75) 100%)',
        }}
      />

      {/* Top bold yellow-gold hook headline (signature ref5 style!) */}
      <div
        style={{
          position: 'absolute',
          top: 132,
          left: 60,
          right: 60,
          textAlign: 'center',
          opacity: p1,
          transform: `translateY(${interpolate(p1, [0, 1], [-36, 0])}px) scale(${interpolate(p1, [0, 1], [0.92, 1])})`,
        }}
      >
        <div
          style={{
            fontFamily: FONT_FAMILIES.montserrat,
            fontSize: 36,
            fontWeight: 800,
            color: '#FAF8F5',
            letterSpacing: '0.04em',
            textShadow: '0 6px 24px rgba(0,0,0,0.8)',
          }}
        >
          {kickerText}
        </div>
        <div
          style={{
            fontFamily: FONT_FAMILIES.bricolage,
            fontSize: 122,
            fontWeight: 800,
            color: '#FACC15',
            letterSpacing: '-0.03em',
            lineHeight: 0.94,
            textShadow: '0 10px 42px rgba(250,204,21,0.42), 0 8px 26px rgba(0,0,0,0.85)',
          }}
        >
          {yellowHook}
        </div>
      </div>

      {/* Fanned 3-Card Thumbnail Arc floating above creator's head */}
      <div
        style={{
          position: 'absolute',
          top: 410,
          left: 0,
          right: 0,
          height: 360,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          opacity: p2,
          transform: `translateY(${floatY}px)`,
        }}
      >
        {thumbnails.slice(0, 3).map((label, i) => {
          const offset = i - 1; // -1, 0, 1
          const rot = offset * 12;
          const tx = offset * 255;
          const ty = Math.abs(offset) * 34;
          const [c1, c2] = cardColors[i % cardColors.length];
          return (
            <div
              key={label}
              style={{
                position: 'absolute',
                width: 240,
                height: 300,
                borderRadius: 24,
                border: '5px solid #FFFFFF',
                background: `linear-gradient(155deg, ${c1}, ${c2})`,
                boxShadow: '0 28px 60px -16px rgba(0,0,0,0.72)',
                transform: `translate(${tx}px, ${ty}px) rotate(${rot}deg)`,
                zIndex: offset === 0 ? 3 : 1,
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'space-between',
                padding: 20,
              }}
            >
              <div
                style={{
                  alignSelf: 'flex-end',
                  width: 34,
                  height: 24,
                  borderRadius: 7,
                  background: '#FFFFFF',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  color: '#111827',
                  fontSize: 12,
                  fontWeight: 900,
                }}
              >
                ▶
              </div>
                <div
                  style={{
                    fontFamily: FONT_FAMILIES.bricolage,
                    fontSize: 34,
                    fontWeight: 800,
                    color: '#FFFFFF',
                    lineHeight: 0.96,
                    textAlign: offset < 0 ? 'left' : offset > 0 ? 'right' : 'center',
                    textShadow: '0 4px 12px rgba(0,0,0,0.45)',
                  }}
                >
                {label}
              </div>
            </div>
          );
        })}
      </div>

      {/* Centered minimalist white word caption on chest */}
      <div
        style={{
          position: 'absolute',
          top: 1290,
          left: 0,
          right: 0,
          textAlign: 'center',
          fontFamily: FONT_FAMILIES.poppins,
          fontSize: 66,
          fontWeight: 800,
          color: '#FFFFFF',
          letterSpacing: '0.02em',
          textShadow: '0 8px 28px rgba(0,0,0,0.85)',
        }}
      >
        {captionWord}
      </div>

      {/* Signature glowing cyan-to-purple comment automation CTA */}
      <div
        style={{
          position: 'absolute',
          bottom: 185,
          left: 80,
          right: 80,
          display: 'flex',
          justifyContent: 'center',
        }}
      >
        <div
          style={{
            padding: '22px 46px',
            borderRadius: 9999,
            background: 'rgba(12,14,22,0.86)',
            border: '2px solid rgba(56,189,248,0.75)',
            boxShadow:
              '0 0 44px rgba(56,189,248,0.48), 0 0 80px rgba(168,85,247,0.34), 0 20px 50px rgba(0,0,0,0.65)',
            backdropFilter: 'blur(20px)',
          }}
        >
          <span
            style={{
              fontFamily: FONT_FAMILIES.bricolage,
              fontSize: 44,
              fontWeight: 800,
              letterSpacing: '0.04em',
              background: 'linear-gradient(90deg, #38BDF8 0%, #818CF8 50%, #C084FC 100%)',
              WebkitBackgroundClip: 'text',
              WebkitTextFillColor: 'transparent',
            }}
          >
            {ctaKeyword}
          </span>
        </div>
      </div>

      <div
        style={{
          position: 'absolute',
          bottom: 50,
          left: 0,
          right: 0,
          textAlign: 'center',
          fontFamily: FONT_FAMILIES.jetbrains,
          fontSize: 16,
          letterSpacing: '0.18em',
          color: 'rgba(255,255,255,0.5)',
        }}
      >
        TEMPLATE · CREATOR-TALKING-HEAD-HUD · 9:16 JS/TS
      </div>
    </AbsoluteFill>
  );
};
