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

  let delay = 0;
  categories.forEach((cat) => {
    series.forEach((s) => {
      const cell = data[cat]?.[s.key];
      if (!cell) return;

      const bx = (x0(cat) || 0) + (x1(s.key) || 0);
      const bw = x1.bandwidth();
      const barTop = y(cell.value);

      svg
        .append("rect")
        .attr("x", bx)
        .attr("y", iH)
        .attr("width", bw)
        .attr("height", 0)
        .attr("fill", `url(#ub-grad-${s.key})`)
        .attr("rx", 3)
        .transition()
        .delay(delay)
        .duration(650)
        .ease(d3.easeCubicOut)
        .attr("y", barTop)
        .attr("height", iH - barTop);

      const cx = bx + bw / 2;

      // Whisker + dot get a "casing" halo (a wider paper-colored line/stroke
      // drawn underneath) so they stay visible regardless of the bar's own
      // color — a plain same-hue marker disappears against its own bar.
      const whiskerCasing = svg
        .append("line")
        .attr("x1", cx)
        .attr("x2", cx)
        .attr("y1", y(cell.value))
        .attr("y2", y(cell.value))
        .attr("stroke", "var(--paper)")
        .attr("stroke-width", 3.5)
        .attr("opacity", 0);

      whiskerCasing
        .transition()
        .delay(delay + 500)
        .duration(400)
        .attr("y1", y(cell.ciLow))
        .attr("y2", y(cell.ciHigh))
        .attr("opacity", 0.9);

      const whisker = svg
        .append("line")
        .attr("x1", cx)
        .attr("x2", cx)
        .attr("y1", y(cell.value))
        .attr("y2", y(cell.value))
        .attr("stroke", s.color)
        .attr("stroke-width", 1.5)
        .attr("opacity", 0);

      whisker
        .transition()
        .delay(delay + 500)
        .duration(400)
        .attr("y1", y(cell.ciLow))
        .attr("y2", y(cell.ciHigh))
        .attr("opacity", 1);

      [cell.ciLow, cell.ciHigh].forEach((bound) => {
        svg
          .append("circle")
          .attr("cx", cx)
          .attr("cy", y(cell.value))
          .attr("r", 0)
          .attr("fill", s.color)
          .attr("stroke", "var(--paper)")
          .attr("stroke-width", 1.5)
          .transition()
          .delay(delay + 500)
          .duration(400)
          .attr("cy", y(bound))
          .attr("r", 4);
      });

      delay += 90;
    });
  });

  if (legendEl && series.length > 1) {
    legendEl.innerHTML = series
      .map((s) => `<div class="legend-item"><div class="legend-swatch" style="background:${s.color};height:10px;width:10px;border-radius:50%"></div><span>${s.label}</span></div>`)
      .join("");
  }
}
