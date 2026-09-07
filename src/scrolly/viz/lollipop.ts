type LollipopDatum = { label: string; value: number; displayValue?: string; color?: string };

type LollipopArgs = {
  mountEl: SVGSVGElement;
  props?: {
    data?: LollipopDatum[];
    xDomain?: [number, number];
    unit?: string;
  };
};

export default function renderLollipop({ mountEl, props }: LollipopArgs) {
  const d3 = (globalThis as any).d3;
  if (!d3) return;

  mountEl.replaceChildren();

  const rootStyles = getComputedStyle(document.documentElement);
  const accentBlue = rootStyles.getPropertyValue("--accent-blue").trim() || "#4DE1FF";

  const W = 600;
  const H = 400;
  const M = { top: 10, right: 60, bottom: 30, left: 168 };
  const iW = W - M.left - M.right;
  const iH = H - M.top - M.bottom;

  const fallbackData: LollipopDatum[] = [
    { label: "A", value: 0.5 },
    { label: "B", value: 0.3 },
  ];
  const data = props?.data && props.data.length ? props.data : fallbackData;
  const unit = props?.unit ?? "";

  const svg = d3
    .select(mountEl)
    .attr("viewBox", `0 0 ${W} ${H}`)
    .append("g")
    .attr("transform", `translate(${M.left},${M.top})`);

  const y = d3
    .scaleBand()
    .domain(data.map((d) => d.label))
    .range([0, iH])
    .padding(0.35);

  const maxVal = d3.max(data, (d: LollipopDatum) => d.value) || 1;
  const xDomain = props?.xDomain || [0, maxVal * 1.25];
  const x = d3.scaleLinear().domain(xDomain).range([0, iW]);

  svg.append("g").attr("class", "grid").call(d3.axisBottom(x).ticks(4).tickSize(iH).tickFormat(""));

  // Category labels (left side, multi-line aware)
  data.forEach((d) => {
    const words = d.label.split("\n");
    svg
      .append("text")
      .attr("x", -14)
      .attr("y", (y(d.label) || 0) + y.bandwidth() / 2)
      .attr("text-anchor", "end")
      .attr("dominant-baseline", "middle")
      .style("font-family", "Inter,sans-serif")
      .style("font-size", "12px")
      .attr("fill", "var(--ink-light)")
      .selectAll("tspan")
      .data(words)
      .join("tspan")
      .attr("x", -14)
      .attr("dy", (_: any, j: number) => (j === 0 ? -((words.length - 1) * 6) : 12))
      .text((w: string) => w);
  });

  data.forEach((d, i) => {
    const rowY = (y(d.label) || 0) + y.bandwidth() / 2;
    const color = d.color || accentBlue;

    svg
      .append("line")
      .attr("x1", 0)
      .attr("x2", 0)
      .attr("y1", rowY)
      .attr("y2", rowY)
      .attr("stroke", color)
      .attr("stroke-width", 2.5)
      .attr("opacity", 0.55)
      .transition()
      .delay(i * 130)
      .duration(650)
      .ease(d3.easeCubicOut)
      .attr("x2", x(d.value));

    const dot = svg
      .append("circle")
      .attr("cx", 0)
      .attr("cy", rowY)
      .attr("r", 0)
      .attr("fill", color)
      .attr("filter", "drop-shadow(0 2px 4px rgba(0,0,0,0.25))");

    dot
      .transition()
      .delay(i * 130)
      .duration(650)
      .ease(d3.easeCubicOut)
      .attr("cx", x(d.value))
      .attr("r", 7);

    svg
      .append("text")
      .attr("x", x(d.value) + 14)
      .attr("y", rowY)
      .attr("dominant-baseline", "middle")
      .style("font-family", "Inter,sans-serif")
      .style("font-size", "12px")
      .style("font-weight", "700")
      .attr("fill", color)
      .text(d.displayValue ?? `${d.value}${unit}`)
      .attr("opacity", 0)
      .transition()
      .delay(i * 130 + 500)
      .duration(300)
      .attr("opacity", 1);
  });
}
