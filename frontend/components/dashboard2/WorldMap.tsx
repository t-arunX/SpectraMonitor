import React, { useState, useRef } from "react";
import { ChevronDown } from "lucide-react";
import { MOCK_COUNTRY_SHAPES as countriesShapes, MOCK_COUNTRY_STATS as userStats } from './constants';

// Helper to determine intensity color based on theme
const getIntensityColor = (count: number) => {
  if (count > 500) return "#71717a"; // zinc-500
  if (count > 200) return "#52525b"; // zinc-600
  if (count > 50) return "#3f3f46"; // zinc-700
  if (count > 5) return "#27272a"; // zinc-800
  return null; 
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
    <div className="rounded-xl p-4 w-full bg-white dark:bg-black border border-zinc-200 dark:border-zinc-800 transition-colors duration-300">
      {/* HEADER */}
      <div className="flex justify-between mb-4">
        <h2 className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">
          Active users <span className="text-zinc-400 dark:text-zinc-500">by Country</span>
        </h2>

        <button className="flex items-center gap-2 px-2.5 py-1 rounded-lg text-xs bg-zinc-100 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 text-zinc-700 dark:text-zinc-300 transition-colors">
          <span className="w-1.5 h-1.5 bg-zinc-500 dark:bg-zinc-400 rounded-full animate-pulse"></span>
          <ChevronDown size={14} />
        </button>
      </div>

      {/* MAP + LIST SIDE-BY-SIDE */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {/* MAP CARD */}
        <div className="relative rounded-lg p-3 bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 transition-colors">
          {/* WORLD MAP */}
          <svg
            ref={svgRef}
            viewBox="0 0 1000 500"
            className="w-full h-[240px]"
            onMouseMove={handleMouseMove}
          >
            {/* Background for "water" */}
            <rect width="1000" height="500" className="fill-zinc-100 dark:fill-zinc-950 transition-colors duration-300" />
            
            {countriesShapes.map((c) => {
              const count = userStats[c.id];
              const hasData = count !== undefined;
              const isHovered = hoveredId === c.id;
              
              let fill = "fill-zinc-300 dark:fill-zinc-900"; // Base land color
              if (isHovered) fill = "fill-zinc-500 dark:fill-zinc-400";
              else if (hasData) {
                 // handled via style prop
              }

              return (
                <path
                  key={c.id}
                  d={c.shape}
                  className={`transition-colors duration-200 stroke-zinc-50 dark:stroke-black stroke-[1px] ${!hasData && !isHovered ? 'fill-zinc-300 dark:fill-zinc-900' : ''}`}
                  fill={isHovered ? '#71717a' : (hasData ? getIntensityColor(count)! : undefined)}
                  onMouseEnter={() => setHoveredId(c.id)}
                  onMouseLeave={() => setHoveredId(null)}
                  style={{ cursor: hasData ? "pointer" : "default" }}
                />
              );
            })}
          </svg>

          {/* TOOLTIP */}
          {hoveredCountry && tooltip && userStats[hoveredCountry.id] && (
            <div
              className="absolute px-2.5 py-1.5 rounded-md text-xs shadow-lg pointer-events-none z-10 bg-white/90 dark:bg-black/90 border border-zinc-200 dark:border-zinc-800 backdrop-blur-sm"
              style={{
                left: tooltip.x + 10,
                top: tooltip.y + 10,
              }}
            >
              <p className="font-bold text-zinc-800 dark:text-zinc-100">{hoveredCountry.name}</p>
              <p className="text-zinc-500 dark:text-zinc-400 font-semibold">
                {userStats[hoveredCountry.id]} active users
              </p>
            </div>
          )}
        </div>

        {/* List Side */}
        <div className="flex flex-col gap-1 overflow-y-auto max-h-[240px] custom-scrollbar pr-1">
          {Object.entries(userStats)
            .sort(([, a], [, b]) => b - a)
            .map(([code, count]) => {
              const country = countriesShapes.find(c => c.id === code);
              return (
                <div key={code} className="flex items-center justify-between p-2 rounded hover:bg-zinc-50 dark:hover:bg-zinc-900 transition-colors group">
                  <div className="flex items-center gap-3">
                    <span className="text-sm font-medium text-zinc-700 dark:text-zinc-300 group-hover:text-zinc-900 dark:group-hover:text-white transition-colors">{country?.name || code}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <div className="w-16 h-1.5 bg-zinc-200 dark:bg-zinc-800 rounded-full overflow-hidden">
                       <div className="h-full bg-zinc-500 dark:bg-zinc-400" style={{ width: `${Math.min(100, (count / 1000) * 100)}%` }}></div>
                    </div>
                    <span className="text-xs font-mono text-zinc-500 dark:text-zinc-400">{count}</span>
                  </div>
                </div>
              );
            })
          }
        </div>

      </div>
    </div>
  );
}