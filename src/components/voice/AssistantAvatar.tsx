import React from "react";
import { cn } from "@/lib/utils";

export type AssistantState = "idle" | "speaking" | "listening" | "processing";

interface AssistantAvatarProps {
  state: AssistantState;
  size?: "sm" | "md" | "lg";
  className?: string;
  showStatusLabel?: boolean;
  statusLabel?: string;
}

export function AssistantAvatar({
  state,
  size = "md",
  className,
  showStatusLabel = false,
  statusLabel,
}: AssistantAvatarProps) {
  // Dimension mappings
<<<<<<< Updated upstream
  const dimension = size === "sm" ? 36 : size === "lg" ? 84 : 56;
=======
  const dimension = size === "sm" ? 44 : size === "lg" ? 88 : 64;
>>>>>>> Stashed changes

  return (
    <div
      className={cn("flex flex-col items-center justify-center select-none", className)}
      role="img"
      aria-label={`LIFEPath AI Assistant - State: ${state}${statusLabel ? ` (${statusLabel})` : ""}`}
    >
      <div
        className="relative flex items-center justify-center"
        style={{ width: dimension, height: dimension }}
      >
        {/* State-dependent Ambient Aura / Glow */}
        {state === "listening" && (
          <>
            <span
              className="absolute inset-0 rounded-full bg-blue-500/25 animate-ping motion-reduce:hidden"
              style={{ animationDuration: "2s" }}
              aria-hidden="true"
            />
            <span
              className="absolute -inset-1.5 rounded-full border-2 border-blue-400/50 animate-pulse motion-reduce:border-blue-400/30"
              aria-hidden="true"
            />
          </>
        )}

        {state === "speaking" && (
          <>
            <span
              className="absolute inset-0 rounded-full bg-primary/25 animate-ping motion-reduce:hidden"
              style={{ animationDuration: "2.5s" }}
              aria-hidden="true"
            />
            <span
              className="absolute -inset-1.5 rounded-full border-2 border-primary/50 animate-pulse motion-reduce:border-primary/30"
              aria-hidden="true"
            />
          </>
        )}

        {state === "processing" && (
          <span
            className="absolute -inset-2 rounded-full border-2 border-dashed border-amber-500/60 animate-spin motion-reduce:animate-none motion-reduce:border-amber-500/40"
            style={{ animationDuration: "3s" }}
            aria-hidden="true"
          />
        )}

        {state === "idle" && (
          <span
            className="absolute -inset-0.5 rounded-full bg-primary/10 transition-all duration-700"
            aria-hidden="true"
          />
        )}

        {/* Scalable SVG Robot Companion Character */}
        <svg
          viewBox="0 0 100 100"
          width={dimension}
          height={dimension}
          className={cn(
            "relative z-10 drop-shadow-sm transition-transform duration-300",
            state === "idle" && "hover:scale-105",
            state === "listening" && "scale-105",
            state === "speaking" && "scale-105",
            state === "processing" && "scale-100"
          )}
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
        >
          <defs>
            {/* Primary Companion Gradient (Pine/Teal Civic Warmth) */}
            <linearGradient id="avatarBodyGrad" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#1e4e46" />
              <stop offset="50%" stopColor="#153e37" />
              <stop offset="100%" stopColor="#0d2b26" />
            </linearGradient>

            {/* Screen Visor Gradient */}
            <linearGradient id="avatarVisorGrad" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#0f172a" />
              <stop offset="100%" stopColor="#1e293b" />
            </linearGradient>

            {/* Earphone Accent Gradient */}
            <linearGradient id="avatarEarGrad" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop
                offset="0%"
                stopColor={
                  state === "listening"
                    ? "#38bdf8"
                    : state === "speaking"
                    ? "#a855f7"
                    : state === "processing"
                    ? "#f59e0b"
                    : "#2dd4bf"
                }
              />
              <stop
                offset="100%"
                stopColor={
                  state === "listening"
                    ? "#0284c7"
                    : state === "speaking"
                    ? "#7e22ce"
                    : state === "processing"
                    ? "#d97706"
                    : "#0f766e"
                }
              />
            </linearGradient>

            {/* Eyes Glow Filter */}
            <filter id="eyeGlow" x="-20%" y="-20%" width="140%" height="140%">
              <feGaussianBlur stdDeviation="1.5" result="blur" />
              <feComposite in="SourceGraphic" in2="blur" operator="over" />
            </filter>
          </defs>

          {/* Antenna / Communicator Node */}
          <line
            x1="50"
            y1="18"
            x2="50"
            y2="7"
            stroke="#94a3b8"
            strokeWidth="3"
            strokeLinecap="round"
          />
          <circle
            cx="50"
            cy="6"
            r={state === "listening" || state === "speaking" ? 5 : 4}
            fill={
              state === "listening"
                ? "#38bdf8"
                : state === "speaking"
                ? "#c084fc"
                : state === "processing"
                ? "#fbbf24"
                : "#2dd4bf"
            }
            className={cn(
              (state === "listening" || state === "speaking") && "animate-pulse"
            )}
          />

          {/* Left Earphone / Audio Sensor */}
          <rect
            x="12"
            y="36"
            width="8"
            height="26"
            rx="4"
            fill="url(#avatarEarGrad)"
            className="transition-colors duration-300"
          />
          {state === "listening" && (
            <path
              d="M8 42 C4 46, 4 52, 8 56"
              stroke="#38bdf8"
              strokeWidth="2.5"
              strokeLinecap="round"
              fill="none"
              className="animate-pulse"
            />
          )}

          {/* Right Earphone / Audio Sensor */}
          <rect
            x="80"
            y="36"
            width="8"
            height="26"
            rx="4"
            fill="url(#avatarEarGrad)"
            className="transition-colors duration-300"
          />
          {state === "listening" && (
            <path
              d="M92 42 C96 46, 96 52, 92 56"
              stroke="#38bdf8"
              strokeWidth="2.5"
              strokeLinecap="round"
              fill="none"
              className="animate-pulse"
            />
          )}

          {/* Head Body (Rounded Modern Robot) */}
          <rect
            x="18"
            y="18"
            width="64"
            height="62"
            rx="20"
            fill="url(#avatarBodyGrad)"
            stroke="#334155"
            strokeWidth="1.5"
          />

          {/* Face Visor Display */}
          <rect
            x="24"
            y="26"
            width="52"
            height="46"
            rx="14"
            fill="url(#avatarVisorGrad)"
            stroke="#0f172a"
            strokeWidth="1"
          />

          {/* --- FACIAL EXPRESSIONS & EYES --- */}
          {state === "idle" && (
            <g filter="url(#eyeGlow)">
              {/* Friendly open eyes with soft blink keyframe */}
              <circle cx="38" cy="44" r="5" fill="#2dd4bf" className="animate-pulse" style={{ animationDuration: "3s" }} />
              <circle cx="39.5" cy="42.5" r="1.5" fill="#ffffff" />
              <circle cx="62" cy="44" r="5" fill="#2dd4bf" className="animate-pulse" style={{ animationDuration: "3s" }} />
              <circle cx="63.5" cy="42.5" r="1.5" fill="#ffffff" />
              {/* Gentle warm smile */}
              <path
                d="M42 56 Q50 62 58 56"
                stroke="#2dd4bf"
                strokeWidth="2.5"
                strokeLinecap="round"
                fill="none"
              />
            </g>
          )}

          {state === "listening" && (
            <g filter="url(#eyeGlow)">
              {/* Attentive wide listening eyes */}
              <circle cx="38" cy="43" r="5.5" fill="#38bdf8" />
              <circle cx="38" cy="43" r="2.5" fill="#0f172a" />
              <circle cx="62" cy="43" r="5.5" fill="#38bdf8" />
              <circle cx="62" cy="43" r="2.5" fill="#0f172a" />
              {/* Sound wave receptor line */}
              <path
                d="M40 56 Q45 52 50 56 T60 56"
                stroke="#38bdf8"
                strokeWidth="2.5"
                strokeLinecap="round"
                fill="none"
                className="animate-pulse"
              />
            </g>
          )}

          {state === "speaking" && (
            <g filter="url(#eyeGlow)">
              {/* Joyful curved eyes (^ ^) */}
              <path
                d="M33 46 Q38 38 43 46"
                stroke="#c084fc"
                strokeWidth="3"
                strokeLinecap="round"
                fill="none"
              />
              <path
                d="M57 46 Q62 38 67 46"
                stroke="#c084fc"
                strokeWidth="3"
                strokeLinecap="round"
                fill="none"
              />
              {/* Dynamic Sound Wave Equalizer Mouth */}
              <g className="animate-pulse motion-reduce:animate-none">
                <line x1="38" y1="58" x2="38" y2="54" stroke="#c084fc" strokeWidth="2.5" strokeLinecap="round" />
                <line x1="44" y1="61" x2="44" y2="51" stroke="#c084fc" strokeWidth="2.5" strokeLinecap="round" />
                <line x1="50" y1="63" x2="50" y2="49" stroke="#c084fc" strokeWidth="2.5" strokeLinecap="round" />
                <line x1="56" y1="61" x2="56" y2="51" stroke="#c084fc" strokeWidth="2.5" strokeLinecap="round" />
                <line x1="62" y1="58" x2="62" y2="54" stroke="#c084fc" strokeWidth="2.5" strokeLinecap="round" />
              </g>
            </g>
          )}

          {state === "processing" && (
            <g filter="url(#eyeGlow)">
              {/* Thinking eyes looking upwards */}
              <circle cx="39" cy="41" r="5" fill="#fbbf24" />
              <circle cx="40" cy="39" r="2" fill="#0f172a" />
              <circle cx="63" cy="41" r="5" fill="#fbbf24" />
              <circle cx="64" cy="39" r="2" fill="#0f172a" />
              {/* 3 Thinking dots */}
              <circle cx="42" cy="57" r="2" fill="#fbbf24" className="animate-bounce" style={{ animationDelay: "0ms" }} />
              <circle cx="50" cy="57" r="2" fill="#fbbf24" className="animate-bounce" style={{ animationDelay: "150ms" }} />
              <circle cx="58" cy="57" r="2" fill="#fbbf24" className="animate-bounce" style={{ animationDelay: "300ms" }} />
            </g>
          )}

          {/* Neck / Chest Collar Accent */}
          <path
            d="M34 80 L66 80 L60 88 L40 88 Z"
            fill="#334155"
          />
          <circle
            cx="50"
            cy="84"
            r="2"
            fill={
              state === "listening"
                ? "#38bdf8"
                : state === "speaking"
                ? "#c084fc"
                : state === "processing"
                ? "#fbbf24"
                : "#2dd4bf"
            }
          />
        </svg>
      </div>

      {/* Optional Status Label Text */}
      {showStatusLabel && statusLabel && (
        <span
          className={cn(
            "mt-2 inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-medium tracking-wide transition-colors",
            state === "idle" && "bg-muted text-muted-foreground border border-border/50",
            state === "listening" && "bg-blue-500/10 text-blue-600 dark:text-blue-400 border border-blue-500/20 animate-pulse",
            state === "speaking" && "bg-purple-500/10 text-purple-600 dark:text-purple-400 border border-purple-500/20",
            state === "processing" && "bg-amber-500/10 text-amber-600 dark:text-amber-400 border border-amber-500/20"
          )}
        >
          <span
            className={cn(
              "size-1.5 rounded-full",
              state === "idle" && "bg-teal-500",
              state === "listening" && "bg-blue-500",
              state === "speaking" && "bg-purple-500",
              state === "processing" && "bg-amber-500 animate-spin"
            )}
            aria-hidden="true"
          />
          {statusLabel}
        </span>
      )}
    </div>
  );
}
