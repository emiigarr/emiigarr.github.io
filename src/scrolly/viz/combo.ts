type ComboDatum = { x: number; bar: number; line: number };

type ComboArgs = {
  mountEl: SVGSVGElement;
  legendEl?: HTMLElement | null;
  props?: {
    data?: ComboDatum[];
    barLabel?: string;
    lineLabel?: string;
    barUnit?: string;
    lineUnit?: string;
    barColor?: string;
    lineColor?: string;
    barDomain?: [number, number];
    lineDomain?: [number, number];
    xTicks?: number[];
    xTickFormat?: (v: number) => string;
  };
};

export default function renderCombo({ mountEl, legendEl, props }: ComboArgs) {
  const d3 = (globalThis as any).d3;
  if (!d3) return;

  mountEl.replaceChildren();

  const rootStyles = getComputedStyle(document.documentElement);
  const gold = rootStyles.getPropertyValue("--gold").trim() || "#D9A441";
  const accent = rootStyles.getPropertyValue("--political-red").trim() || "#C1543C";

  const W = 600;
  const H = 400;
  const M = { top: 24, right: 50, bottom: 40, left: 46 };
  const iW = W - M.left - M.right;
  const iH = H - M.top - M.bottom;

  const fallbackData: ComboDatum[] = [
    { x: 0, bar: 10, line: 5 },
    { x: 1, bar: 20, line: 10 },
  ];
  const data = props?.data && props.data.length ? props.data : fallbackData;

  const barColor = props?.barColor || gold;
  const lineColor = props?.lineColor || accent;
  const barUnit = props?.barUnit ?? "";
  const lineUnit = props?.lineUnit ?? "%";
  const xTickFormat = props?.xTickFormat || ((v: number) => String(v));

  const xVals = data.map((d) => d.x);
  const xDomain: [number, number] = [d3.min(xVals), d3.max(xVals)];

  const barVals = data.map((d) => d.bar);
  const barDomain = props?.barDomain || [0, (d3.max(barVals) ?? 1) * 1.18];

  const lineVals = data.map((d) => d.line);
  const lineDomain = props?.lineDomain || [0, (d3.max(lineVals) ?? 1) * 1.18];

  const svg = d3
    .select(mountEl)
    .attr("viewBox", `0 0 ${W} ${H}`)
    .append("g")
    .attr("transform", `translate(${M.left},${M.top})`);

  const x = d3.scaleLinear().domain(xDomain).range([0, iW]);
  const yBar = d3.scaleLinear().domain(barDomain).range([iH, 0]).nice();
  const yLine = d3.scaleLinear().domain(lineDomain).range([iH, 0]).nice();

  svg.append("g").attr("class", "grid").call(d3.axisLeft(yBar).ticks(5).tickSize(-iW).tickFormat(""));

  const xTicks = props?.xTicks || xDomain;
  svg
    .append("g")
    .attr("class", "axis")
    .attr("transform", `translate(0,${iH})`)
    .call(d3.axisBottom(x).tickValues(xTicks).tickFormat((d: number) => xTickFormat(d)));

  svg
    .append("g")
    .attr("class", "axis")
    .call(d3.axisLeft(yBar).ticks(5).tickFormat((d: number) => `${d}${barUnit}`))
    .call((g: any) => g.selectAll("text").attr("fill", barColor));

  svg
    .append("g")
    .attr("class", "axis")
    .attr("transform", `translate(${iW},0)`)
    .call(d3.axisRight(yLine).ticks(5).tickFormat((d: number) => `${d}${lineUnit}`))
    .call((g: any) => g.selectAll("text").attr("fill", lineColor));

  const sortedX = [...xVals].sort((a, b) => a - b);
  const minGap = sortedX.reduce((min, v, i) => (i === 0 ? min : Math.min(min, v - sortedX[i - 1])), Infinity);
  const pxGap = isFinite(minGap) && minGap > 0 ? x(sortedX[0] + minGap) - x(sortedX[0]) : iW / data.length;
  const barW = Math.max(2, Math.min(18, pxGap * 0.62));
  data.forEach((d, i) => {
    svg
      .append("rect")
      .attr("x", x(d.x) - barW / 2)
      .attr("y", yBar(0))
      .attr("width", barW)
      .attr("height", 0)
      .attr("fill", barColor)
      .attr("rx", 1.5)
      .transition()
      .delay(i * 18)
      .duration(600)
      .ease(d3.easeCubicOut)
      .attr("y", yBar(d.bar))
      .attr("height", Math.max(yBar(0) - yBar(d.bar), 1));
  });

  const line = d3
    .line()
    .x((d: any) => x(d.x))
    .y((d: any) => yLine(d.line))
    .curve(d3.curveMonotoneX);

  const path = svg
    .append("path")
    .datum(data)
    .attr("fill", "none")
    .attr("stroke", lineColor)
    .attr("stroke-width", 2.5)
    .attr("d", line as any);

  const totalLength = path.node()?.getTotalLength() || 0;
  path
    .attr("stroke-dasharray", totalLength)
    .attr("stroke-dashoffset", totalLength)
    .transition()
    .duration(1400)
    .delay(300)
    .ease(d3.easeCubicInOut)
    .attr("stroke-dashoffset", 0);

  const last = data[data.length - 1];
  svg
    .append("circle")
    .attr("cx", x(last.x))
    .attr("cy", yLine(last.line))
    .attr("r", 3.5)
    .attr("fill", lineColor)
    .attr("opacity", 0)
    .transition()
    .delay(1500)
    .duration(300)
    .attr("opacity", 1);

  if (legendEl) {
    legendEl.innerHTML = `
      <div class="legend-item"><div class="legend-swatch" style="background:${barColor};height:8px"></div><span>${props?.barLabel || ""}</span></div>
      <div class="legend-item"><div class="legend-swatch" style="background:${lineColor};height:2.5px"></div><span>${props?.lineLabel || ""}</span></div>
    `;
  }
}
