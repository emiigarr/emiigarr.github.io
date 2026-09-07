type DonutSegment = { label: string; value: number; color: string; displayValue?: string };

type DonutArgs = {
  mountEl: SVGSVGElement;
  props?: {
    segments?: DonutSegment[];
    unit?: string;
    centerValue?: string;
    centerLabel?: string;
  };
};

export default function renderDonut({ mountEl, props }: DonutArgs) {
  const d3 = (globalThis as any).d3;
  if (!d3) return;

  mountEl.replaceChildren();

  const W = 600;
  const H = 400;
  const cx = W / 2;
  const cy = H / 2 - 6;
  const outerR = 130;
  const innerR = 82;

  const fallback: DonutSegment[] = [{ label: "A", value: 100, color: "#4DE1FF" }];
  const segments = props?.segments && props.segments.length ? props.segments : fallback;
  const unit = props?.unit ?? "%";

  const svg = d3.select(mountEl).attr("viewBox", `0 0 ${W} ${H}`);

  const pieGen = d3
    .pie<DonutSegment>()
    .value((d: DonutSegment) => d.value)
    .sort(null);
  const arcs = pieGen(segments);

  const arcGen = d3.arc().innerRadius(innerR).outerRadius(outerR).cornerRadius(4);
  const labelArc = d3.arc().innerRadius(outerR + 18).outerRadius(outerR + 18);

  const g = svg.append("g").attr("transform", `translate(${cx},${cy})`);

  arcs.forEach((a: any, i: number) => {
    const path = g
      .append("path")
      .attr("fill", a.data.color)
      .attr("opacity", 0.95);

    path
      .transition()
      .delay(i * 150)
      .duration(700)
      .ease(d3.easeCubicOut)
      .attrTween("d", function () {
        const interpStart = d3.interpolate(a.startAngle, a.startAngle);
        const interpEnd = d3.interpolate(a.startAngle, a.endAngle);
        return (t: number) => arcGen({ ...a, startAngle: interpStart(t), endAngle: interpEnd(t) } as any) as any;
      });

    const mid = (a.startAngle + a.endAngle) / 2;
    const lx = Math.sin(mid) * (outerR + 8);
    const ly = -Math.cos(mid) * (outerR + 8);
    const lx2 = Math.sin(mid) * (outerR + 26);
    const ly2 = -Math.cos(mid) * (outerR + 26);
    const anchor = Math.sin(mid) > 0.05 ? "start" : Math.sin(mid) < -0.05 ? "end" : "middle";

    g.append("polyline")
      .attr("points", `${lx},${ly} ${lx2},${ly2} ${lx2 + (anchor === "start" ? 14 : anchor === "end" ? -14 : 0)},${ly2}`)
      .attr("fill", "none")
      .attr("stroke", a.data.color)
      .attr("stroke-width", 1.2)
      .attr("opacity", 0)
      .transition()
      .delay(i * 150 + 500)
      .duration(300)
      .attr("opacity", 0.7);

    const labelG = g
      .append("g")
      .attr(
        "transform",
        `translate(${lx2 + (anchor === "start" ? 18 : anchor === "end" ? -18 : 0)},${ly2})`,
      )
      .attr("opacity", 0);

    labelG
      .append("text")
      .attr("text-anchor", anchor)
      .attr("dy", -3)
      .style("font-family", "Inter,sans-serif")
      .style("font-size", "16px")
      .style("font-weight", "800")
      .attr("fill", a.data.color)
      .text(a.data.displayValue ?? `${a.data.value}${unit}`);

    const words = a.data.label.split("\n");
    labelG
      .append("text")
      .attr("text-anchor", anchor)
      .style("font-family", "Inter,sans-serif")
      .style("font-size", "11px")
      .attr("fill", "var(--ink-light)")
      .selectAll("tspan")
      .data(words)
      .join("tspan")
      .attr("x", 0)
      .attr("dy", (_: any, j: number) => (j === 0 ? 12 : 13))
      .attr("text-anchor", anchor)
      .text((w: string) => w);

    labelG.transition().delay(i * 150 + 550).duration(350).attr("opacity", 1);
  });

  if (props?.centerValue || props?.centerLabel) {
    svg
      .append("text")
      .attr("x", cx)
      .attr("y", cy - 4)
      .attr("text-anchor", "middle")
      .style("font-family", "Inter,sans-serif")
      .style("font-size", "34px")
      .style("font-weight", "800")
      .attr("fill", "var(--ink)")
      .text(props.centerValue || "");
    svg
      .append("text")
      .attr("x", cx)
      .attr("y", cy + 20)
      .attr("text-anchor", "middle")
      .style("font-family", "Inter,sans-serif")
      .style("font-size", "11.5px")
      .attr("fill", "var(--ink-muted)")
      .text(props.centerLabel || "");
  }
}
