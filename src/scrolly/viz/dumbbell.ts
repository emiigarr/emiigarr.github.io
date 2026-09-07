type DumbbellPair = { label: string; from: number; to: number; color: string; fromDisplay?: string; toDisplay?: string };

type DumbbellArgs = {
  mountEl: SVGSVGElement;
  props?: {
    pairs?: DumbbellPair[];
    domain?: [number, number];
    unit?: string;
    fromLabel?: string;
    toLabel?: string;
  };
};

export default function renderDumbbell({ mountEl, props }: DumbbellArgs) {
  const d3 = (globalThis as any).d3;
  if (!d3) return;

  mountEl.replaceChildren();

  const W = 600;
  const H = 400;
  const M = { top: 20, right: 60, bottom: 60, left: 150 };
  const iW = W - M.left - M.right;
  const iH = H - M.top - M.bottom;

  const fallback: DumbbellPair[] = [{ label: "A", from: 0.3, to: 0.6, color: "#4DE1FF" }];
  const pairs = props?.pairs && props.pairs.length ? props.pairs : fallback;
  const unit = props?.unit ?? "";

  const allVals = pairs.flatMap((p) => [p.from, p.to]);
  const domain = props?.domain || [0, (d3.max(allVals) || 1) * 1.15];

  const svg = d3
    .select(mountEl)
    .attr("viewBox", `0 0 ${W} ${H}`)
    .append("g")
    .attr("transform", `translate(${M.left},${M.top})`);

  const y = d3
    .scaleBand()
    .domain(pairs.map((p) => p.label))
    .range([0, iH])
    .padding(0.45);
  const x = d3.scaleLinear().domain(domain).range([0, iW]);

  svg.append("g").attr("class", "grid").call(d3.axisBottom(x).ticks(5).tickSize(iH).tickFormat(""));
  svg
    .append("g")
    .attr("class", "axis")
    .attr("transform", `translate(0,${iH})`)
    .call(d3.axisBottom(x).ticks(5).tickFormat((d: number) => `${d}${unit}`));

  pairs.forEach((p) => {
    const words = p.label.split("\n");
    svg
      .append("text")
      .attr("x", -14)
      .attr("y", (y(p.label) || 0) + y.bandwidth() / 2)
      .attr("text-anchor", "end")
      .attr("dominant-baseline", "middle")
      .style("font-family", "Inter,sans-serif")
      .style("font-size", "12.5px")
      .style("font-weight", "600")
      .attr("fill", "var(--ink-light)")
      .selectAll("tspan")
      .data(words)
      .join("tspan")
      .attr("x", -14)
      .attr("dy", (_: any, j: number) => (j === 0 ? -((words.length - 1) * 6) : 12))
      .text((w: string) => w);
  });

  pairs.forEach((p, i) => {
    const rowY = (y(p.label) || 0) + y.bandwidth() / 2;
    const x1 = x(p.from);
    const x2 = x(p.to);

    svg
      .append("line")
      .attr("x1", x1)
      .attr("x2", x1)
      .attr("y1", rowY)
      .attr("y2", rowY)
      .attr("stroke", p.color)
      .attr("stroke-width", 3)
      .attr("opacity", 0.55)
      .transition()
      .delay(i * 180)
      .duration(650)
      .ease(d3.easeCubicOut)
      .attr("x2", x2);

    svg
      .append("circle")
      .attr("cx", x1)
      .attr("cy", rowY)
      .attr("r", 6)
      .attr("fill", "var(--paper)")
      .attr("stroke", p.color)
      .attr("stroke-width", 2.5)
      .attr("opacity", 0)
      .transition()
      .delay(i * 180)
      .duration(300)
      .attr("opacity", 1);

    const toDot = svg
      .append("circle")
      .attr("cx", x1)
      .attr("cy", rowY)
      .attr("r", 0)
      .attr("fill", p.color)
      .attr("filter", "drop-shadow(0 2px 4px rgba(0,0,0,0.25))");

    toDot
      .transition()
      .delay(i * 180)
      .duration(650)
      .ease(d3.easeCubicOut)
      .attr("cx", x2)
      .attr("r", 8);

    svg
      .append("text")
      .attr("x", x1)
      .attr("y", rowY - 16)
      .attr("text-anchor", "middle")
      .style("font-family", "Inter,sans-serif")
      .style("font-size", "11px")
      .attr("fill", "var(--ink-muted)")
      .text(p.fromDisplay ?? `${p.from}${unit}`)
      .attr("opacity", 0)
      .transition()
      .delay(i * 180 + 200)
      .duration(300)
      .attr("opacity", 1);

    svg
      .append("text")
      .attr("x", x2)
      .attr("y", rowY - 16)
      .attr("text-anchor", "middle")
      .style("font-family", "Inter,sans-serif")
      .style("font-size", "12px")
      .style("font-weight", "700")
      .attr("fill", p.color)
      .text(p.toDisplay ?? `${p.to}${unit}`)
      .attr("opacity", 0)
      .transition()
      .delay(i * 180 + 700)
      .duration(300)
      .attr("opacity", 1);
  });

  const legG = svg.append("g").attr("transform", `translate(0,${iH + 44})`);
  legG
    .append("circle")
    .attr("cx", 6)
    .attr("cy", 0)
    .attr("r", 6)
    .attr("fill", "var(--paper)")
    .attr("stroke", "var(--ink-muted)")
    .attr("stroke-width", 2);
  legG
    .append("text")
    .attr("x", 20)
    .attr("y", 4)
    .style("font-family", "Inter,sans-serif")
    .style("font-size", "11px")
    .attr("fill", "var(--ink-muted)")
    .text(props?.fromLabel || "From");
  legG
    .append("circle")
    .attr("cx", 150)
    .attr("cy", 0)
    .attr("r", 6)
    .attr("fill", "var(--ink-muted)");
  legG
    .append("text")
    .attr("x", 164)
    .attr("y", 4)
    .style("font-family", "Inter,sans-serif")
    .style("font-size", "11px")
    .attr("fill", "var(--ink-muted)")
    .text(props?.toLabel || "To");
}
