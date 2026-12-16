type SeriesSpec = { key: string; label: string; color: string; shortLabel?: string };

type TimelineArgs = {
  mountEl: SVGSVGElement;
  legendEl?: HTMLElement | null;
  props?: {
    data?: Array<Record<string, number>>;
    xKey?: string;
    series?: SeriesSpec[];
    yDomain?: [number, number];
    unit?: string;
    xTickPrefix?: string;
    annotation?: { x: number; label: string };
    /** Label each line at its right end (default true). Turn off when a legend carries the names. */
    endLabels?: boolean;
    dotRadius?: number;
    /** Max number of x-axis ticks (default: one per integer step, up to 10). */
    xTicks?: number;
    xDomain?: [number, number];
    /** "linear" draws straight segments between points (default: smooth monotone curve). */
    curve?: "linear" | "monotone";
  };
};

export default function renderTimeline({ mountEl, legendEl, props }: TimelineArgs) {
  const d3 = (globalThis as any).d3;
  if (!d3) return;

  mountEl.replaceChildren();

  const W = 600;
  const H = 400;
  const endLabels = props?.endLabels ?? true;
  const M = { top: 20, right: endLabels ? 74 : 24, bottom: 50, left: 50 };
  const iW = W - M.left - M.right;
  const iH = H - M.top - M.bottom;

  const xKey = props?.xKey || "x";
  const fallbackData = [
    { [xKey]: 1, a: 10 },
    { [xKey]: 2, a: 20 },
  ];
  const data = props?.data && props.data.length ? props.data : fallbackData;
  const series: SeriesSpec[] = props?.series || [{ key: "a", label: "Series", color: "#4DE1FF" }];
  const unit = props?.unit ?? "";

  const svg = d3
    .select(mountEl)
    .attr("viewBox", `0 0 ${W} ${H}`)
    .append("g")
    .attr("transform", `translate(${M.left},${M.top})`);

  const xs = data.map((d) => d[xKey]).filter((v) => typeof v === "number");
  const minX = xs.length ? d3.min(xs) : 0;
  const maxX = xs.length ? d3.max(xs) : 1;

  const allVals = series.flatMap((s) => data.map((d) => d[s.key]).filter((v) => typeof v === "number"));
  const yDomain = props?.yDomain || [Math.min(0, d3.min(allVals) ?? 0), (d3.max(allVals) ?? 1) * 1.1];

  const x = d3.scaleLinear().domain(props?.xDomain || [minX, maxX]).range([0, iW]);
  const y = d3.scaleLinear().domain(yDomain).range([iH, 0]).nice();

  svg.append("g").attr("class", "grid").call(d3.axisLeft(y).ticks(5).tickSize(-iW).tickFormat(""));

  svg
    .append("g")
    .attr("class", "axis")
    .attr("transform", `translate(0,${iH})`)
    .call(
      d3
        .axisBottom(x)
        .ticks(props?.xTicks ?? Math.min(maxX - minX + 1, 10))
        .tickFormat((d: number) => `${props?.xTickPrefix || ""}${d}`),
    );
  svg
    .append("g")
    .attr("class", "axis")
    .call(d3.axisLeft(y).ticks(5).tickFormat((d: number) => `${d}${unit}`));

  const line = d3
    .line()
    .x((d: any) => x(d.v))
    .y((d: any) => y(d.value))
    .curve(props?.curve === "linear" ? d3.curveLinear : d3.curveMonotoneX);

  series.forEach((s, i) => {
    // Series may start late or skip waves: drop rows without a value.
    const lineData = data
      .map((d) => ({ v: d[xKey], value: d[s.key] }))
      .filter((d) => typeof d.v === "number" && typeof d.value === "number");
    if (!lineData.length) return;
    const path = svg
      .append("path")
      .datum(lineData)
      .attr("fill", "none")
      .attr("stroke", s.color)
      .attr("stroke-width", 2.5)
      .attr("d", line);

    const totalLength = path.node()?.getTotalLength() || 0;
    path
      .attr("stroke-dasharray", totalLength)
      .attr("stroke-dashoffset", totalLength)
      .transition()
      .duration(1200)
      .delay(i * 250)
      .ease(d3.easeCubicInOut)
      .attr("stroke-dashoffset", 0);

    lineData.forEach((d) => {
      svg
        .append("circle")
        .attr("cx", x(d.v))
        .attr("cy", y(d.value))
        .attr("r", props?.dotRadius ?? 3)
        .attr("fill", s.color)
        .attr("opacity", 0)
        .transition()
        .delay(i * 250 + 900)
        .duration(300)
        .attr("opacity", 1);
    });

    if (!endLabels) return;
    const last = lineData[lineData.length - 1];
    svg
      .append("text")
      .attr("x", x(last.v) + 8)
      .attr("y", y(last.value) + 4)
      .attr("fill", s.color)
      .style("font-family", "Inter,sans-serif")
      .style("font-size", "10.5px")
      .style("font-weight", "700")
      .text(s.shortLabel || s.label.split(" ")[0])
      .attr("opacity", 0)
      .transition()
      .delay(i * 250 + 1200)
      .attr("opacity", 1);
  });

  const annotation = props?.annotation;
  if (annotation) {
    svg
      .append("line")
      .attr("x1", x(annotation.x))
      .attr("x2", x(annotation.x))
      .attr("y1", 0)
      .attr("y2", iH)
      .attr("stroke", "var(--gold)")
      .attr("stroke-dasharray", "4,3")
      .attr("stroke-width", 1.5)
      .attr("opacity", 0)
      .transition()
      .delay(1600)
      .attr("opacity", 0.7);

    svg
      .append("text")
      .attr("x", x(annotation.x) + 6)
      .attr("y", 14)
      .attr("fill", "var(--gold)")
      .style("font-size", "10px")
      .style("font-family", "Inter,sans-serif")
      .style("font-weight", "600")
      .text(annotation.label)
      .attr("opacity", 0)
      .transition()
      .delay(1700)
      .attr("opacity", 1);
  }

  if (legendEl) {
    legendEl.innerHTML = series
      .map(
        (s) => `
    <div class="legend-item">
      <div class="legend-swatch" style="background:${s.color};height:2.5px"></div>
      <span>${s.label}</span>
    </div>
  `,
      )
      .join("");
  }
}
