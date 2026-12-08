// Bars topped with an uncertainty-interval whisker (line + dot at the upper
// bound) — the house style used throughout WHO's "From Loneliness to Social
// Connection" report (2025) for prevalence estimates with 95% uncertainty
// intervals (e.g. Fig. 2, Fig. 4).
//
// Supports both a single bar per category (Fig. 2: one series) and grouped/
// clustered bars (Fig. 4: several series per category, with a legend).

type SeriesSpec = { key: string; label: string; color: string };
type CellValue = { value: number; ciLow: number; ciHigh: number; displayValue?: string };

type UncertaintyBarArgs = {
  mountEl: SVGSVGElement;
  legendEl?: HTMLElement | null;
  props?: {
    categories?: string[];
    series?: SeriesSpec[];
    data?: Record<string, Record<string, CellValue>>;
    unit?: string;
    yDomain?: [number, number];
  };
};

// Real fallback data: WHO global loneliness prevalence by age group, 2014–2023
// (Fig. 2, "From Loneliness to Social Connection", WHO Commission on Social
// Connection, 2025). Uncertainty bounds read from the published chart.
const fallbackCategories = ["All", "Adolescent\n(13–17)", "Young adult\n(18–29)", "Adult\n(30–59)", "Older adult\n(≥ 60)"];
const fallbackSeries: SeriesSpec[] = [{ key: "loneliness", label: "Loneliness", color: "#B05C8F" }];
const fallbackData: Record<string, Record<string, CellValue>> = {
  All: { loneliness: { value: 15.8, ciLow: 13.0, ciHigh: 19.9 } },
  "Adolescent\n(13–17)": { loneliness: { value: 20.9, ciLow: 15.8, ciHigh: 28.1 } },
  "Young adult\n(18–29)": { loneliness: { value: 17.4, ciLow: 13.4, ciHigh: 23.5 } },
  "Adult\n(30–59)": { loneliness: { value: 15.1, ciLow: 11.2, ciHigh: 21.0 } },
  "Older adult\n(≥ 60)": { loneliness: { value: 11.8, ciLow: 8.4, ciHigh: 17.5 } },
};

export default function renderUncertaintyBar({ mountEl, legendEl, props }: UncertaintyBarArgs) {
  const d3 = (globalThis as any).d3;
  if (!d3) return;

  mountEl.replaceChildren();

  const categories = props?.categories?.length ? props.categories : fallbackCategories;
  const series = props?.series?.length ? props.series : fallbackSeries;
  const data = props?.data && Object.keys(props.data).length ? props.data : fallbackData;
  const unit = props?.unit ?? "%";

  const W = 600;
  const H = 400;
  const M = { top: 30, right: 20, bottom: 46, left: 44 };
  const iW = W - M.left - M.right;
  const iH = H - M.top - M.bottom;

  const allCells: CellValue[] = categories.flatMap((c) => series.map((s) => data[c]?.[s.key]).filter(Boolean) as CellValue[]);
  const maxCi = d3.max(allCells, (d: CellValue) => d.ciHigh) ?? 1;
  const yDomain = props?.yDomain || [0, maxCi * 1.12];

  const svg = d3
    .select(mountEl)
    .attr("viewBox", `0 0 ${W} ${H}`)
    .append("g")
    .attr("transform", `translate(${M.left},${M.top})`);

  const x0 = d3.scaleBand().domain(categories).range([0, iW]).padding(0.28);
  const x1 = d3
    .scaleBand()
    .domain(series.map((s) => s.key))
    .range([0, x0.bandwidth()])
    .padding(0.18);
  const y = d3.scaleLinear().domain(yDomain).range([iH, 0]).nice();

  svg.append("g").attr("class", "grid").call(d3.axisLeft(y).ticks(5).tickSize(-iW).tickFormat(""));
  svg
    .append("g")
    .attr("class", "axis")
    .call(d3.axisLeft(y).ticks(5).tickFormat((d: number) => `${d}${unit}`));

  // Category labels (multi-line aware, matches the house convention in bars.ts)
  categories.forEach((cat) => {
    const words = cat.split("\n");
    svg
      .append("text")
      .attr("x", (x0(cat) || 0) + x0.bandwidth() / 2)
      .attr("y", iH + 18)
      .attr("text-anchor", "middle")
      .style("font-family", "Inter,sans-serif")
      .style("font-size", "10px")
      .attr("fill", "var(--ink-light)")
      .selectAll("tspan")
      .data(words)
      .join("tspan")
      .attr("x", (x0(cat) || 0) + x0.bandwidth() / 2)
      .attr("dy", (_: any, j: number) => (j === 0 ? 0 : 12))
      .text((w: string) => w);
  });

  // Gradient fill per series (light tint at the base -> full color at the top,
  // matching the report's soft "candy" bar look).
  const defs = svg.append("defs");
  series.forEach((s) => {
    const grad = defs
      .append("linearGradient")
      .attr("id", `ub-grad-${s.key}`)
      .attr("x1", "0")
      .attr("x2", "0")
      .attr("y1", "1")
      .attr("y2", "0");
    grad.append("stop").attr("offset", "0%").attr("stop-color", s.color).attr("stop-opacity", 0.35);
    grad.append("stop").attr("offset", "100%").attr("stop-color", s.color).attr("stop-opacity", 0.95);
  });

  // Marks live in their own layer so region toggles can re-join them without
  // touching the axes. The y scale is fixed (computed from every series above)
  // so bar heights stay comparable whichever regions are showing.
  const barsLayer = svg.append("g").attr("class", "ub-bars");
  const seriesByKey = new Map(series.map((s) => [s.key, s]));
  const visible = new Set(series.map((s) => s.key));

  type Cell = { id: string; cat: string; s: SeriesSpec; v: CellValue };

  const drawBars = (animate: "intro" | "toggle") => {
    const keys = series.map((s) => s.key).filter((k) => visible.has(k));
    x1.domain(keys);
    const bw = x1.bandwidth();
    const cells: Cell[] = [];
    categories.forEach((cat) =>
      keys.forEach((k) => {
        const v = data[cat]?.[k];
        if (v) cells.push({ id: `${cat}|${k}`, cat, s: seriesByKey.get(k)!, v });
      }),
    );
    const xOf = (d: Cell) => (x0(d.cat) || 0) + (x1(d.s.key) || 0);
    const intro = animate === "intro";
    const stagger = (i: number) => (intro ? i * 90 : 0);
    const grow = intro ? 650 : 450;

    barsLayer
      .selectAll("g.ub-cell")
      .data(cells, (d: Cell) => d.id)
      .join(
        (enter: any) => {
          const g = enter
            .append("g")
            .attr("class", "ub-cell")
            .attr("transform", (d: Cell) => `translate(${xOf(d)},0)`);

          g.append("rect")
            .attr("class", "ub-bar")
            .attr("y", iH)
            .attr("width", bw)
            .attr("height", 0)
            .attr("rx", 3)
            .attr("fill", (d: Cell) => `url(#ub-grad-${d.s.key})`)
            .transition()
            .delay((_: Cell, i: number) => stagger(i))
            .duration(grow)
            .ease(d3.easeCubicOut)
            .attr("y", (d: Cell) => y(d.v.value))
            .attr("height", (d: Cell) => iH - y(d.v.value));

          // Whisker + dots get a paper-colored "casing" underneath so they
          // stay visible against their own same-hue bar.
          const whisker = (cls: string, stroke: (d: Cell) => string, width: number, opacity: number) =>
            g
              .append("line")
              .attr("class", cls)
              .attr("x1", bw / 2)
              .attr("x2", bw / 2)
              .attr("y1", (d: Cell) => y(d.v.value))
              .attr("y2", (d: Cell) => y(d.v.value))
              .attr("stroke", stroke)
              .attr("stroke-width", width)
              .attr("opacity", 0)
              .transition()
              .delay((_: Cell, i: number) => stagger(i) + grow - 150)
              .duration(400)
              .attr("y1", (d: Cell) => y(d.v.ciLow))
              .attr("y2", (d: Cell) => y(d.v.ciHigh))
              .attr("opacity", opacity);
          whisker("ub-casing", () => "var(--paper)", 3.5, 0.9);
          whisker("ub-whisker", (d) => d.s.color, 1.5, 1);

          (["ciLow", "ciHigh"] as const).forEach((bound) => {
            g.append("circle")
              .attr("class", "ub-dot")
              .attr("cx", bw / 2)
              .attr("cy", (d: Cell) => y(d.v.value))
              .attr("r", 0)
              .attr("fill", (d: Cell) => d.s.color)
              .attr("stroke", "var(--paper)")
              .attr("stroke-width", 1.5)
              .transition()
              .delay((_: Cell, i: number) => stagger(i) + grow - 150)
              .duration(400)
              .attr("cy", (d: Cell) => y(d.v[bound]))
              .attr("r", 4);
          });
          return g;
        },
        (update: any) => {
          const t = update.transition().duration(400).ease(d3.easeCubicInOut);
          t.attr("transform", (d: Cell) => `translate(${xOf(d)},0)`);
          t.select("rect.ub-bar").attr("width", bw);
          t.selectAll("line").attr("x1", bw / 2).attr("x2", bw / 2);
          t.selectAll("circle").attr("cx", bw / 2);
          return update;
        },
        (exit: any) => exit.transition().duration(250).attr("opacity", 0).remove(),
      );
  };

  drawBars("intro");

  if (legendEl && series.length > 1) {
    const renderLegend = () => {
      legendEl.innerHTML = series
          .map((s) => {
            const on = visible.has(s.key);
            return `<button type="button" class="legend-item legend-toggle" data-key="${s.key}" aria-pressed="${on}" style="--swatch:${s.color}"><span class="legend-swatch legend-swatch-dot"></span><span>${s.label}</span></button>`;
          })
          .join("");
    };
    renderLegend();

    // Assigned (not added) so a re-render of this chart replaces the handler
    // instead of stacking a second one on the reused legend element.
    legendEl.onclick = (e: MouseEvent) => {
      const btn = (e.target as HTMLElement).closest<HTMLButtonElement>("button[data-key]");
      if (!btn) return;
      const key = btn.dataset.key!;
      if (visible.has(key)) {
        if (visible.size === 1) return; // never leave the chart empty
        visible.delete(key);
      } else {
        visible.add(key);
      }
      renderLegend();
      legendEl.querySelector<HTMLButtonElement>(`button[data-key="${key}"]`)?.focus({ preventScroll: true });
      drawBars("toggle");
    };
  } else if (legendEl) {
    legendEl.onclick = null;
  }
}
