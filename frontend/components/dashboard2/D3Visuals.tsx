import React, { useEffect, useRef } from 'react';
import * as d3 from 'd3';
import { ApiHeatmapData } from '@/types';

interface ApiHeatmapProps {
  data: ApiHeatmapData[];
}

export const ApiHeatmap: React.FC<ApiHeatmapProps> = ({ data }) => {
  const svgRef = useRef<SVGSVGElement>(null);

  useEffect(() => {
    if (!svgRef.current || !data.length) return;

    const svg = d3.select(svgRef.current);
    svg.selectAll("*").remove();

    const margin = { top: 20, right: 10, bottom: 20, left: 30 };
    const width = svgRef.current.clientWidth - margin.left - margin.right;
    const height = 200 - margin.top - margin.bottom;

    const days = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
    const hours = Array.from({ length: 24 }, (_, i) => i);

    const x = d3.scaleBand()
      .range([0, width])
      .domain(hours.map(String))
      .padding(0.05);

    const y = d3.scaleBand()
      .range([height, 0])
      .domain(days)
      .padding(0.05);

    const colorScale = d3.scaleSequential()
      .interpolator(d3.interpolateInferno)
      .domain([0, 400]);

    const g = svg.append("g")
      .attr("transform", `translate(${margin.left},${margin.top})`);

    g.append("g")
      .attr("transform", `translate(0,${height})`)
      .call(d3.axisBottom(x).tickValues(x.domain().filter((_, i) => i % 3 === 0)))
      .select(".domain").remove();

    g.append("g")
      .call(d3.axisLeft(y))
      .select(".domain").remove();

    g.selectAll()
      .data(data)
      .enter()
      .append("rect")
      .attr("x", (d) => x(String(d.hour)) || 0)
      .attr("y", (d) => y(d.day) || 0)
      .attr("width", x.bandwidth())
      .attr("height", y.bandwidth())
      .style("fill", (d) => colorScale(d.value))
      .style("opacity", 0.9)
      .style("rx", 2)
      .style("ry", 2)
      .on("mouseover", function () { d3.select(this).style("stroke", "white").style("stroke-width", 2); })
      .on("mouseout", function () { d3.select(this).style("stroke", "none"); });

    // Ensure text is gray to be visible on both white and dark bg, though dark bg prefers lighter gray.
    // D3 doesn't auto-update on react state change unless we pass theme prop. 
    // We'll stick to a neutral zinc-500 (#71717a) for axis text.
    svg.selectAll("text").style("fill", "#71717a").style("font-size", "10px").style("font-family", "Inter, sans-serif");

  }, [data]);

  return <svg ref={svgRef} className="w-full h-[200px]" />;
};
