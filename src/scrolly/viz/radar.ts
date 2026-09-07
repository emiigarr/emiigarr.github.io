type RadarAxis = { key: string; label: string };

type RadarArgs = {
  mountEl: SVGSVGElement;
  props?: {
    axes?: RadarAxis[];
    data?: Record<string, number>;
    domain?: [number, number];
    color?: string;
    highlightKey?: string;
    highlightColor?: string;
  };
};

export default function renderRadar({ mountEl, props }: RadarArgs) {
  const d3 = (globalThis as any).d3;
  if (!d3) return;

  mountEl.replaceChildren();

  const W = 600;
  const H = 420;
  const cx = W / 2;
  const cy = H / 2 + 6;
  const radius = 148;

  const axes: RadarAxis[] = props?.axes || [
    { key: "a", label: "A" },
    { key: "b", label: "B" },
  ];
  const data = props?.data || {};
  const domain = props?.domain || [0, 1];
  const color = props?.color || "var(--accent-blue)";
  const highlightKey = props?.highlightKey;
  const highlightColor = props?.highlightColor || "var(--political-red)";

  const n = axes.length;
  const angleFor = (i: number) => (Math.PI * 2 * i) / n - Math.PI / 2;
  const scale = d3.scaleLinear().domain(domain).range([0, radius]);

  const svg = d3.select(mountEl).attr("viewBox", `0 0 ${W} ${H}`);

  // Concentric grid rings
  const rings = 4;
  for (let ring = 1; ring <= rings; ring++) {
    const rr = (radius * ring) / rings;
    const points = axes.map((_, i) => {
      const a = angleFor(i);
      return [cx + Math.cos(a) * rr, cy + Math.sin(a) * rr];
    });
    svg
      .append("polygon")
      .attr("points", points.map((p) => p.join(",")).join(" "))
      .attr("fill", "none")
      .attr("stroke", "var(--border)")
      .attr("stroke-width", 1);
  }

  // Axis spokes + labels
  axes.forEach((axis, i) => {
    const a = angleFor(i);
    const x2 = cx + Math.cos(a) * radius;
    const y2 = cy + Math.sin(a) * radius;
    svg.append("line").attr("x1", cx).attr("y1", cy).attr("x2", x2).attr("y2", y2).attr("stroke", "var(--border)").attr("stroke-width", 1);

    const labelR = radius + 34;
    const lx = cx + Math.cos(a) * labelR;
    const ly = cy + Math.sin(a) * labelR;
    const isHighlight = axis.key === highlightKey;

    const words = axis.label.split("\n");
    svg
      .append("text")
      .attr("x", lx)
      .attr("y", ly)
      .attr("text-anchor", "middle")
      .attr("dominant-baseline", "middle")
      .style("font-family", "Inter,sans-serif")
      .style("font-size", "12px")
      .style("font-weight", isHighlight ? "700" : "600")
      .attr("fill", isHighlight ? highlightColor : "var(--ink-light)")
      .selectAll("tspan")
      .data(words)
      .join("tspan")
      .attr("x", lx)
      .attr("dy", (_: any, j: number) => (j === 0 ? -((words.length - 1) * 6) : 12))
      .text((w: string) => w);
  });

  // Data polygon
  const values = axes.map((axis, i) => {
    const v = data[axis.key] ?? 0;
    const a = angleFor(i);
    const rr = scale(v);
    return { x: cx + Math.cos(a) * rr, y: cy + Math.sin(a) * rr, v, axis };
  });

  const centerPoints = axes.map((_, i) => {
    const a = angleFor(i);
    return [cx + Math.cos(a) * 0, cy + Math.sin(a) * 0];
  });

  const polygon = svg
    .append("polygon")
    .attr("points", centerPoints.map((p) => p.join(",")).join(" "))
    .attr("fill", color)
    .attr("fill-opacity", 0.22)
    .attr("stroke", color)
    .attr("stroke-width", 2.5);

  polygon
    .transition()
    .duration(1000)
    .ease(d3.easeCubicOut)
    .attr("points", values.map((p) => `${p.x},${p.y}`).join(" "));

  values.forEach((p, i) => {
    const isHighlight = p.axis.key === highlightKey;
    const dot = svg
      .append("circle")
      .attr("cx", cx)
      .attr("cy", cy)
      .attr("r", 0)
      .attr("fill", isHighlight ? highlightColor : color)
      .attr("filter", "drop-shadow(0 2px 4px rgba(0,0,0,0.25))");

    dot
      .transition()
      .delay(200)
      .duration(900)
      .ease(d3.easeCubicOut)
      .attr("cx", p.x)
      .attr("cy", p.y)
      .attr("r", 5);

    svg
      .append("text")
      .attr("x", p.x)
      .attr("y", p.y - 12)
      .attr("text-anchor", "middle")
      .style("font-family", "Inter,sans-serif")
      .style("font-size", "11px")
      .style("font-weight", "700")
      .attr("fill", isHighlight ? highlightColor : color)
      .style("paint-order", "stroke")
      .style("stroke", "var(--paper)")
      .style("stroke-width", "3px")
      .text(p.v.toFixed(2))
      .attr("opacity", 0)
      .transition()
      .delay(1100 + i * 40)
      .duration(300)
      .attr("opacity", 1);
  });
}
