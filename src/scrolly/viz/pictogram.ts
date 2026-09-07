type PictogramGroup = { label: string; sublabel?: string; percent: number; color: string };

type PictogramArgs = {
  mountEl: SVGSVGElement;
  props?: {
    groups?: PictogramGroup[];
    iconsPerGroup?: number;
    cols?: number;
  };
};

export default function renderPictogram({ mountEl, props }: PictogramArgs) {
  const d3 = (globalThis as any).d3;
  if (!d3) return;

  mountEl.replaceChildren();

  const rootStyles = getComputedStyle(document.documentElement);
  const track = rootStyles.getPropertyValue("--border").trim() || "rgba(255,255,255,0.12)";

  const W = 600;
  const H = 400;
  const groups = props?.groups && props.groups.length ? props.groups : [{ label: "Group", percent: 25, color: "#4DE1FF" }];
  const total = props?.iconsPerGroup || 20;
  const cols = props?.cols || 10;
  const rows = Math.ceil(total / cols);

  const groupW = W / groups.length;
  const r = 9;
  const gap = 8;
  const gridW = cols * (r * 2 + gap) - gap;
  const gridH = rows * (r * 2 + gap) - gap;

  const svg = d3.select(mountEl).attr("viewBox", `0 0 ${W} ${H}`);

  groups.forEach((g, gi) => {
    const filled = Math.round((g.percent / 100) * total);
    const groupCx = groupW * gi + groupW / 2;
    const gridX = groupCx - gridW / 2 + r;
    const gridY = 60;

    const cell = svg.append("g");

    for (let n = 0; n < total; n++) {
      const col = n % cols;
      const row = Math.floor(n / cols);
      const cx = gridX + col * (r * 2 + gap);
      const cy = gridY + row * (r * 2 + gap);
      const isFilled = n < filled;

      cell
        .append("circle")
        .attr("cx", cx)
        .attr("cy", cy)
        .attr("r", 0)
        .attr("fill", isFilled ? g.color : "transparent")
        .attr("stroke", isFilled ? "none" : track)
        .attr("stroke-width", 1.5)
        .transition()
        .delay(gi * 200 + n * 22)
        .duration(320)
        .ease(d3.easeBackOut)
        .attr("r", r);
    }

    const labelY = gridY + gridH + 44;
    svg
      .append("text")
      .attr("x", groupCx)
      .attr("y", labelY)
      .attr("text-anchor", "middle")
      .style("font-family", "Inter,sans-serif")
      .style("font-size", "30px")
      .style("font-weight", "800")
      .attr("fill", g.color)
      .text(`${g.percent}%`)
      .attr("opacity", 0)
      .transition()
      .delay(gi * 200 + total * 22 + 200)
      .duration(400)
      .attr("opacity", 1);

    const words = g.label.split("\n");
    svg
      .append("text")
      .attr("x", groupCx)
      .attr("y", labelY + 26)
      .attr("text-anchor", "middle")
      .style("font-family", "Inter,sans-serif")
      .style("font-size", "12.5px")
      .style("font-weight", "600")
      .attr("fill", "var(--ink-light)")
      .selectAll("tspan")
      .data(words)
      .join("tspan")
      .attr("x", groupCx)
      .attr("dy", (_: any, j: number) => (j === 0 ? 0 : 15))
      .text((w: string) => w);

    if (g.sublabel) {
      svg
        .append("text")
        .attr("x", groupCx)
        .attr("y", labelY + 26 + words.length * 15 + 6)
        .attr("text-anchor", "middle")
        .style("font-family", "Inter,sans-serif")
        .style("font-size", "10.5px")
        .attr("fill", "var(--ink-muted)")
        .text(g.sublabel);
    }
  });

  if (groups.length > 1) {
    svg
      .append("line")
      .attr("x1", groupW)
      .attr("x2", groupW)
      .attr("y1", 30)
      .attr("y2", 340)
      .attr("stroke", track)
      .attr("stroke-width", 1);
  }
}
