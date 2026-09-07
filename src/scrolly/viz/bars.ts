type BarDatum = {
  label: string;
  value: number;
  sig?: boolean;
  color?: string;
  displayValue?: string;
};

type BarsArgs = {
  mountEl: SVGSVGElement;
  props?: {
    data?: BarDatum[];
    unit?: string;
    yDomain?: [number, number];
    colorSig?: string;
    colorInsig?: string;
    zeroLine?: boolean;
    thresholdLine?: { value: number; label: string };
  };
};

export default function renderBars({ mountEl, props }: BarsArgs) {
  const d3 = (globalThis as any).d3;
  if (!d3) return;

  mountEl.replaceChildren();

  const rootStyles = getComputedStyle(document.documentElement);
  const inkMuted = rootStyles.getPropertyValue("--ink-muted").trim() || "#7E8AB8";
  const politicalRed = rootStyles.getPropertyValue("--political-red").trim() || "#FF4D9D";

  const W = 600;
  const H = 400;
  const M = { top: 30, right: 24, bottom: 70, left: 46 };
  const iW = W - M.left - M.right;
  const iH = H - M.top - M.bottom;

  const fallbackData: BarDatum[] = [
    { label: "A", value: 0.6, sig: true },
    { label: "B", value: 0.3, sig: false },
  ];
  const data = props?.data && props.data.length ? props.data : fallbackData;
  const unit = props?.unit ?? "";
  const colorSig = props?.colorSig || politicalRed;
  const colorInsig = props?.colorInsig || inkMuted;

  const values = data.map((d) => d.value);
  const dataMin = Math.min(0, ...values);
  const dataMax = Math.max(0, ...values);
  const pad = (dataMax - dataMin) * 0.25 || Math.abs(dataMax) * 0.25 || 1;
  const yDomain = props?.yDomain || [dataMin - (dataMin < 0 ? pad : 0), dataMax + pad];

  const svg = d3
    .select(mountEl)
    .attr("viewBox", `0 0 ${W} ${H}`)
    .append("g")
    .attr("transform", `translate(${M.left},${M.top})`);

  const x = d3
    .scaleBand()
    .domain(data.map((d) => d.label))
    .range([0, iW])
    .padding(0.35);
  const y = d3.scaleLinear().domain(yDomain).range([iH, 0]).nice();

  svg.append("g").attr("class", "grid").call(d3.axisLeft(y).ticks(5).tickSize(-iW).tickFormat(""));
  svg
    .append("g")
    .attr("class", "axis")
    .attr("transform", `translate(0,${y(0)})`)
    .call(d3.axisBottom(x).tickSize(0).tickFormat(() => ""))
    .call((g: any) => g.select(".domain").attr("stroke", "var(--border)"));
  svg
    .append("g")
    .attr("class", "axis")
    .call(
      d3
        .axisLeft(y)
        .ticks(5)
        .tickFormat((d: number) => (unit === "%" ? d + "%" : d)),
    );

  if (props?.zeroLine) {
    svg
      .append("line")
      .attr("x1", 0)
      .attr("x2", iW)
      .attr("y1", y(0))
      .attr("y2", y(0))
      .attr("stroke", "var(--border)")
      .attr("stroke-width", 1.5);
  }

  const threshold = props?.thresholdLine;
  if (threshold) {
    svg
      .append("line")
      .attr("x1", 0)
      .attr("x2", iW)
      .attr("y1", y(threshold.value))
      .attr("y2", y(threshold.value))
      .attr("stroke", "var(--gold)")
      .attr("stroke-width", 1.5)
      .attr("stroke-dasharray", "5,4")
      .attr("opacity", 0)
      .transition()
      .delay(900)
      .duration(400)
      .attr("opacity", 0.8);
    svg
      .append("text")
      .attr("x", iW)
      .attr("y", y(threshold.value) - 6)
      .attr("text-anchor", "end")
      .style("font-family", "Inter,sans-serif")
      .style("font-size", "9px")
      .style("font-weight", "600")
      .attr("fill", "var(--gold)")
      .text(threshold.label)
      .attr("opacity", 0)
      .transition()
      .delay(900)
      .duration(400)
      .attr("opacity", 1);
  }

  data.forEach((d, i) => {
    const color = d.color || (d.sig === false ? colorInsig : colorSig);
    const barTop = Math.min(y(d.value), y(0));
    const barBottom = Math.max(y(d.value), y(0));
    const barH = barBottom - barTop;
    const bx = x(d.label)!;

    svg
      .append("rect")
      .attr("x", bx)
      .attr("y", y(0))
      .attr("width", x.bandwidth())
      .attr("height", 0)
      .attr("fill", color)
      .attr("rx", 3)
      .transition()
      .delay(i * 110)
      .duration(700)
      .ease(d3.easeCubicOut)
      .attr("y", barTop)
      .attr("height", Math.max(barH, 1));

    const labelText = d.displayValue ?? `${d.value}${unit}`;
    const labelY = d.value >= 0 ? barTop - 8 : barTop + barH + 16;

    svg
      .append("text")
      .attr("x", bx + x.bandwidth() / 2)
      .attr("y", labelY)
      .attr("text-anchor", "middle")
      .style("font-family", "Inter,sans-serif")
      .style("font-size", "10px")
      .style("font-weight", "700")
      .attr("fill", color)
      .text(labelText)
      .attr("opacity", 0)
      .transition()
      .delay(i * 110 + 550)
      .duration(300)
      .attr("opacity", 1);

    // Multi-line category label under the axis
    const words = d.label.split("\n");
    svg
      .append("text")
      .attr("x", bx + x.bandwidth() / 2)
      .attr("y", iH + 20)
      .attr("text-anchor", "middle")
      .style("font-family", "Inter,sans-serif")
      .style("font-size", "9.5px")
      .attr("fill", "var(--ink-light)")
      .selectAll("tspan")
      .data(words)
      .join("tspan")
      .attr("x", bx + x.bandwidth() / 2)
      .attr("dy", (_: any, j: number) => (j === 0 ? 0 : 11))
      .text((w: string) => w);
  });
}
