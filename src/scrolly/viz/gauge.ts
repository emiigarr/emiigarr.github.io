type GaugeArgs = {
  mountEl: SVGSVGElement;
  props?: {
    count: number;
    total: number;
    countSuffix?: string;
    subLabel?: string;
    color?: string;
    trackColor?: string;
    leftNote?: { value: string; label: string; color: string };
    rightNote?: { value: string; label: string; color: string };
  };
};

export default function renderGauge({ mountEl, props }: GaugeArgs) {
  const d3 = (globalThis as any).d3;
  if (!d3) return;

  mountEl.replaceChildren();

  const W = 600;
  const H = 420;
  const svg = d3.select(mountEl).attr("viewBox", `0 0 ${W} ${H}`);

  const count = props?.count ?? 21;
  const total = props?.total ?? 100;
  const color = props?.color || "var(--political-red)";
  const trackColor = props?.trackColor || "color-mix(in srgb, var(--ink-muted) 22%, transparent)";
  const pct = total > 0 ? count / total : 0;

  const cx = W / 2;
  const cy = H / 2 - 34;
  const arcMin = -Math.PI / 2;
  const arcMax = Math.PI / 2;
  const targetAngle = arcMin + (arcMax - arcMin) * pct;

  const arcGenerator = d3.arc().innerRadius(128).outerRadius(158).startAngle(arcMin).cornerRadius(8);

  svg
    .append("path")
    .attr("transform", `translate(${cx}, ${cy})`)
    .attr("d", arcGenerator({ endAngle: arcMax }) as any)
    .attr("fill", trackColor);

  const foreground = svg.append("path").attr("transform", `translate(${cx}, ${cy})`).attr("fill", color);

  foreground
    .transition()
    .duration(1400)
    .ease(d3.easeCubicOut)
    .attrTween("d", function () {
      const interpolate = d3.interpolate(arcMin, targetAngle);
      return function (t: number) {
        return arcGenerator({ endAngle: interpolate(t) }) as any;
      };
    });

  const tally = svg
    .append("text")
    .attr("x", cx)
    .attr("y", cy - 22)
    .attr("text-anchor", "middle")
    .style("font-size", "68px")
    .style("font-weight", "bold")
    .style("font-family", "Inter, sans-serif")
    .attr("fill", "var(--ink)");

  tally
    .transition()
    .duration(1400)
    .ease(d3.easeCubicOut)
    .tween("text", function () {
      const i = d3.interpolateRound(0, count);
      return function (this: any, t: number) {
        this.textContent = i(t).toString() + (props?.countSuffix || "");
      };
    });

  svg
    .append("text")
    .attr("x", cx)
    .attr("y", cy + 14)
    .attr("text-anchor", "middle")
    .style("font-size", "15px")
    .style("font-family", "Inter, sans-serif")
    .attr("fill", "var(--ink-muted)")
    .text(props?.subLabel || `out of ${total}`);

  const noteY = cy + 128;
  const note = (n: { value: string; label: string; color: string } | undefined, side: "left" | "right") => {
    if (!n) return;
    const colX = side === "left" ? W * 0.28 : W * 0.72;

    const g = svg.append("g").attr("opacity", 0);
    g.append("text")
      .attr("x", colX)
      .attr("y", noteY)
      .attr("text-anchor", "middle")
      .style("font-size", "28px")
      .style("font-weight", "700")
      .style("font-family", "Inter, sans-serif")
      .attr("fill", n.color)
      .text(n.value);
    g.append("text")
      .attr("x", colX)
      .attr("y", noteY + 22)
      .attr("text-anchor", "middle")
      .style("font-size", "13px")
      .style("font-weight", "600")
      .style("font-family", "Inter, sans-serif")
      .attr("fill", n.color)
      .text(n.label);

    g.transition()
      .delay(side === "left" ? 900 : 1050)
      .duration(600)
      .attr("opacity", 1);
  };

  note(props?.leftNote, "left");
  note(props?.rightNote, "right");
}
