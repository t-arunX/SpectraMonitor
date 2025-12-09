import React, { useState, useRef } from "react";
import countriesShapes from "world-map-country-shapes";
import { ChevronDown } from "lucide-react";

// ACTIVE USERS DATA
const userStats: Record<string, number> = {
  US: 816,
  IN: 218,
  MX: 5,
  PH: 3,
  CA: 1,
  DE: 1,
  DO: 1,
};

/* ---------- FIREBASE COLOR PALETTE (EXACT MATCH) ---------- */

const FIREBASE_BG = "#0f172a";          // slate-900 (replaces #1A1C1E)
const FIREBASE_CARD = "#1e293b";        // slate-800 (replaces #212326)
const FIREBASE_BORDER = "#334155";      // slate-700 (replaces #2C2F33)

const FIREBASE_TEXT = "#e2e8f0";        // slate-100 (replaces #E5E7EB)
const FIREBASE_TEXT_MUTED = "#94a3b8";  // slate-400 (replaces #9CA3AF)

const FIREBASE_BLUE = "#60a5fa";        // blue-400 (same purpose)
const FIREBASE_BLUE_DARK = "#2563eb";   // blue-600 (same purpose)



// BASE MAP COLOR (countries with no data)
const MAP_BASE = "#3A3D42";

// INTENSITY COLORS LIKE FIREBASE HEATMAP
const getIntensityColor = (count: number) => {
  if (count > 500) return "#60A5FA"; // light-blue
  if (count > 200) return "#3B82F6"; // medium
  if (count > 50) return "#2563EB"; // deep
  if (count > 5) return "#1E40AF"; // darkest
  return MAP_BASE;
};

export default function FirebaseMapCard() {
  const [hoveredId, setHoveredId] = useState<string | null>(null);
  const [tooltip, setTooltip] = useState<{ x: number; y: number } | null>(null);

  const svgRef = useRef<SVGSVGElement | null>(null);

  const handleMouseMove = (e: React.MouseEvent) => {
    const bounds = svgRef.current?.getBoundingClientRect();
    if (!bounds) return;
    setTooltip({
      x: e.clientX - bounds.left,
      y: e.clientY - bounds.top,
    });
  };

  const hoveredCountry = hoveredId
    ? countriesShapes.find((c) => c.id === hoveredId)
    : null;

  return (
    <div
      className="rounded-xl p-5 w-full"
      style={{
        background: FIREBASE_BG,
        border: `1px solid ${FIREBASE_BORDER}`,
      }}
    >
      {/* HEADER */}
      <div className="flex justify-between mb-5">
        <h2 style={{ color: FIREBASE_TEXT }} className="text-base font-semibold">
          Active users <span className="text-gray-400">by Country</span>
        </h2>

        <button
          className="flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs"
          style={{
            background: FIREBASE_CARD,
            border: `1px solid ${FIREBASE_BORDER}`,
            color: FIREBASE_TEXT,
          }}
        >
          <span className="w-2 h-2 bg-green-400 rounded-full animate-pulse"></span>
          <ChevronDown size={16} />
        </button>
      </div>

      {/* MAP + LIST SIDE-BY-SIDE */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* MAP CARD */}
        <div
          className="relative rounded-lg p-4"
          style={{
            background: FIREBASE_CARD,
            border: `1px solid ${FIREBASE_BORDER}`,
          }}
        >
          {/* WORLD MAP */}
          <svg
            ref={svgRef}
            viewBox="0 0 2000 1001"
            className="w-full h-[260px]"
            onMouseMove={handleMouseMove}
          >
            {countriesShapes.map((c) => {
              const count = userStats[c.id];
              const hasData = count !== undefined;
              const isHovered = hoveredId === c.id;

              return (
                <path
                  key={c.id}
                  d={c.shape}
                  fill={
                    isHovered
                      ? FIREBASE_BLUE
                      : hasData
                      ? getIntensityColor(count)
                      : MAP_BASE
                  }
                  stroke="#00000033"
                  strokeWidth={0.35}
                  className="transition duration-200"
                  onMouseEnter={() => setHoveredId(c.id)}
                  onMouseLeave={() => setHoveredId(null)}
                  style={{ cursor: hasData ? "pointer" : "default" }}
                />
              );
            })}
          </svg>

          {/* FIREBASE TOOLTIP */}
          {hoveredCountry && tooltip && userStats[hoveredCountry.id] && (
            <div
              className="absolute px-3 py-2 rounded-md text-xs shadow-xl pointer-events-none"
              style={{
                left: tooltip.x + 10,
                top: tooltip.y + 10,
                background: "#000000AA",
                border: "1px solid #ffffff22",
                color: FIREBASE_TEXT,
                backdropFilter: "blur(4px)",
              }}
            >
              <p className="font-medium">{hoveredCountry.name}</p>
              <p className="text-blue-300 font-semibold">
                {userStats[hoveredCountry.id]} active users
              </p>
            </div>
          )}
        </div>

      </div>
    </div>
  );
}
