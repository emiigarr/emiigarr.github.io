// Small-multiples line chart: one panel per topic, the same few series drawn
// in every panel on a shared y scale (like ggplot's facet_wrap). Used for the
// RAPID "most cited sources of family conflict by household type" figure.

type SeriesSpec = { key: string; label: string; color: string };
type PanelSpec = {
  key: string;
  title: string; // "\n" for a line break
  /** series key -> [x, y] points */
  data: Record<string, Array<[number, number]>>;
  /** optional uncertainty ribbon: series key -> [x, low, high] */
  bands?: Record<string, Array<[number, number, number]>>;
};

type FacetsArgs = {
  mountEl: SVGSVGElement;
  legendEl?: HTMLElement | null;
  props?: {
    panels?: PanelSpec[];
    series?: SeriesSpec[];
    columns?: number;
    xDomain?: [number, number];
    xTicks?: number[];
    yDomain?: [number, number];
    yTicks?: number[];
    unit?: string;
    /** Plot height per panel (default 150). */
    plotHeight?: number;
    /** "short" labels years as '21, "full" as 2021 (default "short"). */
    xLabelStyle?: "short" | "full";
    /** Axis titles (useful for a single large panel). */
    yLabel?: string;
    xLabel?: string;
    /** Dot radius (default 2). */
    dotRadius?: number;
  };
};

export default function renderFacets({ mountEl, legendEl, props }: FacetsArgs) {
  const d3 = (globalThis as any).d3;
  if (!d3) return;
  mountEl.replaceChildren();

  const panels = props?.panels ?? [];
  const series = props?.series ?? [];
  if (!panels.length || !series.length) return;

  const cols = props?.columns ?? 4;
  const rows = Math.ceil(panels.length / cols);
  const unit = props?.unit ?? "";

  const W = 640;
  const M = {
    top: 4,
    right: 6,
    bottom: props?.xLabel ? 24 : 4,
    left: props?.yLabel ? 52 : 34,
  };
  const gapX = 8;
  // No title strips when no panel has a title (e.g. one large panel).
  const stripH = panels.some((p) => p.title) ? 30 : 6;
  const plotH = props?.plotHeight ?? 150;
  const axisH = 22;
  const rowGap = 10;
  const cellW = (W - M.left - M.right - gapX * (cols - 1)) / cols;
  const rowH = stripH + plotH + axisH;
  const H = M.top + rows * rowH + (rows - 1) * rowGap + M.bottom;

  const svg = d3.select(mountEl).attr("viewBox", `0 0 ${W} ${H}`);

  const axisTitle = (txt: string) =>
    svg
      .append("text")
      .attr("text-anchor", "middle")
      .style("font-family", "Inter,sans-serif")
      .style("font-size", "11px")
      .style("font-weight", "600")
      .attr("fill", "var(--ink-light)")
      .text(txt);
  if (props?.yLabel) {
    const midY = M.top + stripH + (H - M.top - M.bottom - stripH - axisH) / 2;
    axisTitle(props.yLabel).attr(
      "transform",
      `translate(14,${midY}) rotate(-90)`,
    );
  }
  if (props?.xLabel) {
    axisTitle(props.xLabel)
      .attr("x", M.left + (W - M.left - M.right) / 2)
      .attr("y", H - 8);
  }

  const allX = panels.flatMap((p) =>
    Object.values(p.data).flatMap((pts) => pts.map((d) => d[0])),
  );
  const xDomain = props?.xDomain ?? [d3.min(allX), d3.max(allX)];
  const yDomain = props?.yDomain ?? [0, 60];
  const x = d3.scaleLinear().domain(xDomain).range([0, cellW]);
  const y = d3.scaleLinear().domain(yDomain).range([plotH, 0]);
  const yTicks = props?.yTicks ?? y.ticks(4);
  const xTicks = props?.xTicks ?? x.ticks(3);

  const line = d3
    .line()
    .x((d: [number, number]) => x(d[0]))
    .y((d: [number, number]) => y(d[1]));

  const fmtDate = (v: number) => {
    const yr = Math.floor(v);
    const mo = Math.min(11, Math.floor((v - yr) * 12));
    return `${["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"][mo]} ${yr}`;
  };

  panels.forEach((p, i) => {
    const col = i % cols;
    const row = Math.floor(i / cols);
    // Center an incomplete last row.
    const inRow = Math.min(cols, panels.length - row * cols);
    const rowShift = ((cols - inRow) * (cellW + gapX)) / 2;
    const gx = M.left + rowShift + col * (cellW + gapX);
    const gy = M.top + row * (rowH + rowGap);
    const g = svg.append("g").attr("transform", `translate(${gx},${gy})`);

    // Title strip
    if (p.title) {
      g.append("rect")
        .attr("width", cellW)
        .attr("height", stripH - 4)
        .attr("rx", 4)
        .attr("fill", "color-mix(in srgb, var(--ink) 8%, transparent)");
      const lines = p.title.split("\n");
      g.append("text")
        .attr("x", cellW / 2)
        .attr("y", (stripH - 4) / 2 - ((lines.length - 1) * 11) / 2)
        .attr("text-anchor", "middle")
        .attr("dominant-baseline", "middle")
        .style("font-family", "Inter,sans-serif")
        .style("font-size", "9.5px")
        .style("font-weight", "600")
        .attr("fill", "var(--ink)")
        .selectAll("tspan")
        .data(lines)
        .join("tspan")
        .attr("x", cellW / 2)
        .attr("dy", (_: string, j: number) => (j === 0 ? 0 : 11))
        .text((t: string) => t);
    }

    const plot = g.append("g").attr("transform", `translate(0,${stripH})`);

    // Frame + gridlines
    plot
      .append("rect")
      .attr("width", cellW)
      .attr("height", plotH)
      .attr("fill", "none")
      .attr("stroke", "color-mix(in srgb, var(--ink) 18%, transparent)");
    yTicks.forEach((t: number) =>
      plot
        .append("line")
        .attr("x1", 0)
        .attr("x2", cellW)
        .attr("y1", y(t))
        .attr("y2", y(t))
        .attr("stroke", "color-mix(in srgb, var(--ink) 10%, transparent)"),
    );
    xTicks.forEach((t: number) =>
      plot
        .append("line")
        .attr("x1", x(t))
        .attr("x2", x(t))
        .attr("y1", 0)
        .attr("y2", plotH)
        .attr("stroke", "color-mix(in srgb, var(--ink) 7%, transparent)"),
    );

    // Y labels on the first panel of each row (shared scale)
    if (col === 0) {
      yTicks.forEach((t: number) =>
        plot
          .append("text")
          .attr("x", -5)
          .attr("y", y(t))
          .attr("text-anchor", "end")
          .attr("dominant-baseline", "middle")
          .style("font-family", "Inter,sans-serif")
          .style("font-size", "9px")
          .attr("fill", "var(--ink-light)")
          .text(`${t}${unit}`),
      );
    }
    // X labels under every panel
    xTicks.forEach((t: number) =>
      plot
        .append("text")
        .attr("x", x(t))
        .attr("y", plotH + 13)
        .attr("text-anchor", "middle")
        .style("font-family", "Inter,sans-serif")
        .style("font-size", "9px")
        .attr("fill", "var(--ink-light)")
        .text(
          props?.xLabelStyle === "full" ? String(t) : `'${String(t).slice(2)}`,
        ),
    );

    // Uncertainty ribbons, under every line
    if (p.bands) {
      const area = d3
        .area()
        .x((d: [number, number, number]) => x(d[0]))
        .y0((d: [number, number, number]) => y(d[1]))
        .y1((d: [number, number, number]) => y(d[2]));
      series.forEach((s, si) => {
        const band = p.bands?.[s.key];
        if (!band?.length) return;
        plot
          .append("path")
          .datum(band)
          .attr("fill", s.color)
          .attr("stroke", "none")
          .attr("d", area)
          .attr("opacity", 0)
          .transition()
          .delay(i * 90 + si * 120 + 500)
          .duration(600)
          .attr("opacity", 0.14);
      });
    }

    // Lines + dots
    series.forEach((s, si) => {
      const pts = p.data[s.key];
      if (!pts?.length) return;
      const path = plot
        .append("path")
        .datum(pts)
        .attr("fill", "none")
        .attr("stroke", s.color)
        .attr("stroke-width", 1.6)
        .attr("stroke-linejoin", "round")
        .attr("d", line);
      const len = path.node()?.getTotalLength() || 0;
      path
        .attr("stroke-dasharray", len)
        .attr("stroke-dashoffset", len)
        .transition()
        .delay(i * 90 + si * 120)
        .duration(900)
        .ease(d3.easeCubicInOut)
        .attr("stroke-dashoffset", 0)
        .on("end", function (this: SVGPathElement) {
          d3.select(this).attr("stroke-dasharray", null);
        });

      plot
        .append("g")
        .selectAll("circle")
        .data(pts)
        .join("circle")
        .attr("cx", (d: [number, number]) => x(d[0]))
        .attr("cy", (d: [number, number]) => y(d[1]))
        .attr("r", props?.dotRadius ?? 2)
        .attr("fill", s.color)
        .attr("opacity", 0)
        .call((sel: any) =>
          sel
            .append("title")
            .text(
              (d: [number, number]) =>
                `${s.label}, ${fmtDate(d[0])}: ${Math.round(d[1])}${unit}`,
            ),
        )
        .transition()
        .delay(i * 90 + si * 120 + 700)
        .duration(300)
        .attr("opacity", 1);
    });
  });

  if (legendEl) {
    legendEl.onclick = null;
    legendEl.innerHTML = series
      .map(
        (s) => `
    <div class="legend-item">
      <div class="legend-swatch" style="background:${s.color};height:2.5px"></div>
      <span>${s.label}</span>
    </div>`,
      )
      .join("");
  }
}
