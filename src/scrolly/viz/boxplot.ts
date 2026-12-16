// Faceted box plots: one panel per group, one box per condition inside it.
// Each box carries its own five-number summary (whiskers, quartiles, median),
// optional outlier dots and an optional mean printed above the median line.

type Box = {
  whiskerLow: number;
  q1: number;
  median: number;
  q3: number;
  whiskerHigh: number;
  mean?: number;
  outliers?: number[];
};

type BoxPanel = { title: string; boxes: Record<string, Box> };
type Condition = { key: string; label: string; color: string };

type BoxplotArgs = {
  mountEl: SVGSVGElement;
  props?: {
    panels?: BoxPanel[];
    conditions?: Condition[];
    yDomain?: [number, number];
    yTicks?: number[];
    yLabel?: string;
    xLabel?: string;
  };
};

export default function renderBoxplot({ mountEl, props }: BoxplotArgs) {
  const d3 = (globalThis as any).d3;
  if (!d3) return;
  mountEl.replaceChildren();

  const panels = props?.panels ?? [];
  const conditions = props?.conditions ?? [];
  if (!panels.length || !conditions.length) return;

  const W = 640;
  const H = 440;
  const M = { top: 12, right: 8, bottom: 62, left: 58 };
  const gap = 12;
  const stripH = 26;
  const pW = (W - M.left - M.right - gap * (panels.length - 1)) / panels.length;
  const pH = H - M.top - M.bottom - stripH;

  const yDomain = props?.yDomain ?? [0, 5];
  const yTicks = props?.yTicks ?? d3.ticks(yDomain[0], yDomain[1], 5);
  const y = d3.scaleLinear().domain(yDomain).range([pH, 0]);

  const svg = d3.select(mountEl).attr("viewBox", `0 0 ${W} ${H}`);
  const root = svg.append("g").attr("transform", `translate(${M.left},${M.top})`);
  const font = "Inter,sans-serif";

  // shared y-axis title, sideways
  if (props?.yLabel) {
    svg
      .append("text")
      .attr("transform", `translate(16,${M.top + stripH + pH / 2}) rotate(-90)`)
      .attr("text-anchor", "middle")
      .style("font-family", font)
      .style("font-size", "13px")
      .style("font-weight", "600")
      .attr("fill", "var(--ink-light)")
      .text(props.yLabel);
  }
  if (props?.xLabel) {
    svg
      .append("text")
      .attr("x", M.left + (W - M.left - M.right) / 2)
      .attr("y", H - 10)
      .attr("text-anchor", "middle")
      .style("font-family", font)
      .style("font-size", "13px")
      .style("font-weight", "600")
      .attr("fill", "var(--ink-light)")
      .text(props.xLabel);
  }

  panels.forEach((panel, pi) => {
    const g = root.append("g").attr("transform", `translate(${pi * (pW + gap)},0)`);

    // title strip
    g.append("rect")
      .attr("width", pW)
      .attr("height", stripH - 4)
      .attr("rx", 3)
      .attr("fill", "rgba(0,0,0,0.07)");
    g.append("text")
      .attr("x", pW / 2)
      .attr("y", (stripH - 4) / 2)
      .attr("text-anchor", "middle")
      .attr("dominant-baseline", "middle")
      .style("font-family", font)
      .style("font-size", "11.5px")
      .style("font-weight", "600")
      .attr("fill", "var(--ink)")
      .text(panel.title);

    const plot = g.append("g").attr("transform", `translate(0,${stripH})`);
    plot
      .append("rect")
      .attr("width", pW)
      .attr("height", pH)
      .attr("fill", "none")
      .attr("stroke", "rgba(0,0,0,0.12)");

    // gridlines + y ticks (labels on the first panel only)
    plot
      .append("g")
      .attr("class", "grid")
      .call(d3.axisLeft(y).tickValues(yTicks).tickSize(-pW).tickFormat(""))
      .call((s: any) => s.select(".domain").remove());
    if (pi === 0) {
      plot
        .append("g")
        .attr("class", "axis")
        .call(d3.axisLeft(y).tickValues(yTicks).tickSize(0).tickPadding(8).tickFormat((d: number) => String(d)))
        .call((s: any) => s.select(".domain").remove());
    }

    const x = d3
      .scaleBand()
      .domain(conditions.map((c) => c.key))
      .range([0, pW])
      .paddingInner(0)
      .paddingOuter(0.12);
    plot
      .append("g")
      .attr("class", "axis")
      .attr("transform", `translate(0,${pH})`)
      .call(
        d3
          .axisBottom(x)
          .tickSize(0)
          .tickPadding(10)
          .tickFormat((k: string) => conditions.find((c) => c.key === k)?.label ?? k),
      )
      .call((s: any) => s.select(".domain").remove());

    conditions.forEach((c, ci) => {
      const b = panel.boxes[c.key];
      if (!b) return;
      const cx = (x(c.key) ?? 0) + x.bandwidth() / 2;
      const bw = x.bandwidth();
      const delay = pi * 220 + ci * 120;

      // whiskers
      [
        [b.q3, b.whiskerHigh],
        [b.q1, b.whiskerLow],
      ].forEach(([from, to]) => {
        plot
          .append("line")
          .attr("x1", cx)
          .attr("x2", cx)
          .attr("y1", y(from))
          .attr("y2", y(from))
          .attr("stroke", "var(--ink)")
          .attr("stroke-width", 1.3)
          .transition()
          .delay(delay + 350)
          .duration(450)
          .attr("y2", y(to));
      });

      // box grows out from the median
      plot
        .append("rect")
        .attr("x", cx - bw / 2)
        .attr("width", bw)
        .attr("y", y(b.median))
        .attr("height", 0)
        .attr("fill", c.color)
        .attr("stroke", "var(--ink)")
        .attr("stroke-width", 1.2)
        .transition()
        .delay(delay)
        .duration(550)
        .ease(d3.easeCubicOut)
        .attr("y", y(b.q3))
        .attr("height", y(b.q1) - y(b.q3));

      plot
        .append("line")
        .attr("x1", cx - bw / 2)
        .attr("x2", cx + bw / 2)
        .attr("y1", y(b.median))
        .attr("y2", y(b.median))
        .attr("stroke", "var(--ink)")
        .attr("stroke-width", 2.6);

      (b.outliers ?? []).forEach((o) => {
        plot
          .append("circle")
          .attr("cx", cx)
          .attr("cy", y(o))
          .attr("r", 3.2)
          .attr("fill", "var(--ink)")
          .attr("opacity", 0)
          .transition()
          .delay(delay + 700)
          .duration(300)
          .attr("opacity", 1);
      });

      if (b.mean != null) {
        plot
          .append("text")
          .attr("x", cx)
          .attr("y", y(b.median) - 12)
          .attr("text-anchor", "middle")
          .style("font-family", font)
          .style("font-size", "14px")
          .style("font-weight", "600")
          .attr("fill", "var(--ink)")
          .text(String(b.mean))
          .attr("opacity", 0)
          .transition()
          .delay(delay + 550)
          .duration(300)
          .attr("opacity", 1);
      }
    });
  });
}
