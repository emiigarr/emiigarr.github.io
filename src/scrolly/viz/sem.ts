type SemArgs = {
  mountEl: SVGSVGElement;
  props?: any;
};

export default function renderSEM({ mountEl, props }: SemArgs) {
  const d3 = (globalThis as any).d3;
  if (!d3) return;

  mountEl.replaceChildren();

  const rootStyles = getComputedStyle(document.documentElement);
  const paper = rootStyles.getPropertyValue("--paper").trim() || "#070A12";
  const ink = rootStyles.getPropertyValue("--ink").trim() || "#F3F6FF";
  const inkMuted = rootStyles.getPropertyValue("--ink-muted").trim() || "#7E8AB8";
  const scholarlyBlue = rootStyles.getPropertyValue("--scholarly-blue").trim() || "#DDE6FF";
  const accentBlue = rootStyles.getPropertyValue("--accent-blue").trim() || "#4DE1FF";
  const politicalRed = rootStyles.getPropertyValue("--political-red").trim() || "#FF4D9D";

  const W = 820;
  const H = 440;
  const svg = d3.select(mountEl).attr("viewBox", `0 0 ${W} ${H}`);

  const fallbackNodes = [
    { id: "tv", label: "TV", x: 80, y: 40, w: 90, h: 36, color: "#2C3E50" },
    { id: "radio", label: "Radio", x: 80, y: 110, w: 90, h: 36, color: "#C0392B" },
    { id: "internet", label: "Internet", x: 80, y: 180, w: 90, h: 36, color: "#2C3E50" },
    { id: "news", label: "Newspaper", x: 80, y: 250, w: 90, h: 36, color: "#2C3E50" },
    { id: "google", label: "Google", x: 80, y: 320, w: 90, h: 36, color: "#2C3E50" },
    { id: "turnout", label: "Voter\nTurnout", x: W - 120, y: 100, w: 100, h: 50, color: "#1A5276" },
    { id: "direct", label: "Vote\nDirection", x: W - 120, y: 240, w: 100, h: 50, color: "#922B21" },
  ];

  const fallbackPaths = [
    { from: "radio", to: "turnout", sig: true, coef: "β=0.61*" },
    { from: "tv", to: "turnout", sig: false, coef: "ns" },
    { from: "internet", to: "turnout", sig: false, coef: "ns" },
    { from: "google", to: "direct", sig: true, coef: "β=-0.69*" },
    { from: "tv", to: "direct", sig: true, coef: "β=-0.53*" },
    { from: "radio", to: "direct", sig: true, coef: "β=-0.40*" },
    { from: "news", to: "direct", sig: false, coef: "ns" },
    { from: "internet", to: "direct", sig: false, coef: "ns" },
  ];

  const nodes = (props?.nodes || fallbackNodes) as Array<{ id: string; label: string; x: number; y: number; w: number; h: number; color: string }>;
  type PathSpec = { from: string; to: string; sig: boolean; coef: string; stage?: number; toSide?: "left" | "top" | "bottom"; fromSide?: "right" | "bottom"; dotted?: boolean };
  const allPaths = (props?.paths || fallbackPaths) as PathSpec[];
  // Staged reveal: when props.stage is set, paths of that stage are drawn
  // live (animated, full color); earlier stages are shown at once but dimmed
  // so the reader keeps the whole model in view; later stages stay hidden.
  const stage: number | undefined = typeof props?.stage === "number" ? props.stage : undefined;
  const isDim = (p: PathSpec) => stage !== undefined && (p.stage ?? stage) < stage;
  const paths = allPaths.filter((p) => stage === undefined || (p.stage ?? stage) <= stage);
  const legendRaw = props?.legend as
    | { sigLabel: string; insigLabel: string }
    | { items: Array<{ label: string; color: string; dashed?: boolean; dotted?: boolean }> }
    | undefined;
  const legendItems: Array<{ label: string; color: string; dashed?: boolean; dotted?: boolean }> =
    legendRaw && "items" in legendRaw
      ? legendRaw.items
      : [
          { label: legendRaw?.sigLabel || "Significant (p<0.05)", color: "var(--political-red)", dashed: false },
          { label: legendRaw?.insigLabel || "Not significant", color: "var(--ink-muted)", dashed: true },
        ];

  // Dimmed paths first, then non-significant before significant, so the
  // emphasized lines sit on top.
  paths.sort((a, b) => {
    if (isDim(a) !== isDim(b)) return isDim(a) ? -1 : 1;
    return a.sig === b.sig ? 0 : a.sig ? 1 : -1;
  });
  const DIM_OPACITY = 0.25;
  let liveIndex = 0;

  // Lines first, then every coefficient label on its own layer above all
  // lines, so a later path can never cross an earlier path's label.
  const linesLayer = svg.append("g");
  const labelsLayer = svg.append("g");

  const getNode = (id: string) => nodes.find((n) => n.id === id)!;

  paths.forEach((p) => {
    const dim = isDim(p);
    const i = dim ? 0 : liveIndex++;
    const layer = linesLayer.append("g").attr("opacity", dim ? DIM_OPACITY : 1);
    const from = getNode(p.from);
    const to = getNode(p.to);
    const x1 = from.x + from.w;
    const y1 = from.y + from.h / 2;
    const x2 = to.x;
    const y2 = to.y + to.h / 2;
    const mx = (x1 + x2) / 2;

    // Hand-drawn arrowhead instead of an SVG <marker>: markers introduced a
    // persistent visual gap between the line and the arrowhead in testing
    // (a browser marker-rendering quirk, not a dasharray issue — verified
    // the path geometry and dasharray math were both already exact). Drawing
    // the triangle ourselves and pulling the line back to end at the
    // triangle's horizontal middle guarantees the line is always drawn
    // underneath part of the arrowhead, so there's no seam regardless of
    // path length, curve, or dash pattern.
    const dir = x2 >= mx ? 1 : -1;
    const arrowLen = 9;
    const arrowHalfWidth = 5;
    const tipX = x2;
    const baseX = x2 - dir * arrowLen;
    const midX = x2 - dir * (arrowLen / 2);
    const color = p.sig ? "var(--political-red)" : "var(--ink-muted)";

    // Routing options for paths that would otherwise cut through boxes:
    //  - toSide "top":    leave the source's right edge, run along its row,
    //                     then turn down into the target's top edge.
    //  - toSide "bottom": same, but turn up into the target's bottom edge.
    //    With fromSide "bottom" it instead drops out of the source's bottom
    //    edge and swings underneath the row (a U shape) into the target.
    const tcx = to.x + to.w / 2;
    let d: string;
    let arrowPoints: string;
    if (p.toSide === "top" || p.toSide === "bottom") {
      const up = p.toSide === "bottom";
      const edgeY = up ? to.y + to.h : to.y;
      const s = up ? 1 : -1; // which side of the edge the arrow base sits on
      const endY = edgeY + s * (arrowLen / 2);
      if (p.fromSide === "bottom") {
        const sx = from.x + from.w / 2;
        const sy = from.y + from.h;
        const dip = Math.max(sy, edgeY) + 140;
        d = `M${sx},${sy} C${sx},${dip} ${tcx},${dip} ${tcx},${endY}`;
      } else {
        d = `M${x1},${y1} C${tcx},${y1} ${tcx},${y1} ${tcx},${endY}`;
      }
      const baseY = edgeY + s * arrowLen;
      arrowPoints = `${tcx},${edgeY} ${tcx - arrowHalfWidth},${baseY} ${tcx + arrowHalfWidth},${baseY}`;
    } else {
      d = `M${x1},${y1} C${mx},${y1} ${mx},${y2} ${midX},${y2}`;
      arrowPoints = `${tipX},${y2} ${baseX},${y2 - arrowHalfWidth} ${baseX},${y2 + arrowHalfWidth}`;
    }

    const path = layer
      .append("path")
      .attr("d", d)
      .attr("fill", "none")
      .attr("stroke", p.sig ? "var(--political-red)" : "var(--border)")
      .attr("stroke-width", p.sig ? 2 : 1.5)
      .attr("opacity", 0);

    if (!p.sig) {
      // Same "always end on a dash" solve as before, now over the shortened
      // (pulled-back) path length.
      const totalLen = path.node()!.getTotalLength();
      const dash = 5;
      const nominalGap = 4;
      let n = Math.max(1, Math.round((totalLen + nominalGap) / (dash + nominalGap)));
      let gap = n > 1 ? (totalLen - n * dash) / (n - 1) : 0;
      if (gap < 1 && n > 1) {
        n -= 1;
        gap = n > 1 ? (totalLen - n * dash) / (n - 1) : 0;
      }
      path.attr("stroke-dasharray", n > 1 ? `${dash},${Math.max(gap, 0)}` : "none");
    }

    // Dotted: a path that's part of the model but wasn't hypothesized
    // (e.g. a predictor added later), kept visually distinct from dashes.
    if (p.dotted) {
      path
        .attr("stroke", "var(--ink-muted)")
        .attr("stroke-width", 2)
        .attr("stroke-linecap", "round")
        .attr("stroke-dasharray", "0.1,5");
    }

    const arrow = layer
      .append("polygon")
      .attr("points", arrowPoints)
      .attr("fill", color)
      .attr("opacity", 0);

    // Coefficient sits centered on the curve's true midpoint, on a
    // panel-colored chip so the line visibly passes behind it.
    const pathNode = path.node() as SVGPathElement;
    const mid = pathNode.getPointAtLength(pathNode.getTotalLength() / 2);
    const label = labelsLayer
      .append("g")
      .attr("opacity", 0);
    // Unlabeled paths (empty coef) get no chip at all.
    const chip = label.append("rect").attr("rx", 4).attr("fill", p.coef ? "var(--paper-dark)" : "none");
    const text = label
      .append("text")
      .attr("x", mid.x)
      .attr("y", mid.y)
      .attr("text-anchor", "middle")
      .attr("dominant-baseline", "central")
      .attr("fill", p.sig ? "var(--political-red)" : "var(--ink-muted)")
      .style("font-family", "Inter,sans-serif")
      .style("font-size", "12px")
      .style("font-weight", p.sig ? "700" : "500")
      .text(p.coef);
    const bb = (text.node() as SVGTextElement).getBBox?.();
    const tw = bb && bb.width ? bb.width : p.coef.length * 6.5;
    const th = bb && bb.height ? bb.height : 14;
    chip
      .attr("x", mid.x - tw / 2 - 5)
      .attr("y", mid.y - th / 2 - 2)
      .attr("width", tw + 10)
      .attr("height", th + 4);

    if (dim) {
      // Already revealed on an earlier slide: show it immediately, no replay.
      path.attr("opacity", 1);
      arrow.attr("opacity", 1);
      label.attr("opacity", DIM_OPACITY);
      return;
    }

    path.transition().delay(i * 120 + 300).duration(600).attr("opacity", 1);
    arrow.transition().delay(i * 120 + 300).duration(600).attr("opacity", 1);
    label.transition().delay(i * 120 + 800).attr("opacity", 1);

    if (p.sig) {
      const totalLen = path.node().getTotalLength();
      path
        .attr("stroke-dasharray", `${totalLen} ${totalLen}`)
        .attr("stroke-dashoffset", totalLen)
        .transition()
        .delay(i * 120 + 300)
        .duration(800)
        .ease(d3.easeCubicInOut)
        .attr("stroke-dashoffset", 0)
        .attr("opacity", 1)
        .on("end", function (this: any) {
          d3.select(this).attr("stroke-dasharray", "none");
        });
    }
  });

  nodes.forEach((n, i) => {
    const g = svg.append("g").attr("opacity", 0);
    g.transition().delay(i * 60).duration(400).attr("opacity", 1);
    g.append("rect")
      .attr("x", n.x)
      .attr("y", n.y)
      .attr("width", n.w)
      .attr("height", n.h)
      .attr("rx", 10)
      .attr("fill", n.color)
      .attr("filter", "drop-shadow(0 2px 6px rgba(0,0,0,0.2))");
    g.selectAll("text")
      .data(n.label.split("\n"))
      .join("text")
      .attr("x", n.x + n.w / 2)
      .attr("y", (_: any, j: number, arr: any[]) => n.y + n.h / 2 + (j - (arr.length - 1) / 2) * 16)
      .attr("text-anchor", "middle")
      .attr("dominant-baseline", "middle")
      .attr("fill", "white")
      .style("font-family", "Inter,sans-serif")
      .style("font-size", "13px")
      .style("font-weight", "600")
      .text((d: string) => d);
  });

  let legendX = 10;
  legendItems.forEach((item) => {
    if (item.dashed || item.dotted) {
      svg
        .append("line")
        .attr("x1", legendX)
        .attr("x2", legendX + 20)
        .attr("y1", H - 18)
        .attr("y2", H - 18)
        .attr("stroke", item.color)
        .attr("stroke-dasharray", item.dotted ? "0.1,5" : "4,3")
        .attr("stroke-linecap", item.dotted ? "round" : "butt")
        .attr("stroke-width", item.dotted ? 2 : 1.5);
      legendX += 26;
    } else {
      svg.append("circle").attr("cx", legendX + 5).attr("cy", H - 18).attr("r", 5).attr("fill", item.color);
      legendX += 16;
    }
    const label = svg
      .append("text")
      .attr("x", legendX)
      .attr("y", H - 14)
      .style("font-size", "12px")
      .style("font-family", "Inter,sans-serif")
      .attr("fill", item.dashed || item.dotted ? "var(--ink-muted)" : "var(--scholarly-blue)")
      .text(item.label);
    const w = (label.node() as SVGTextElement)?.getBBox?.().width || item.label.length * 5.5;
    legendX += w + 32;
  });
}
