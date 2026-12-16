type MatrixArgs = {
  mountEl: SVGSVGElement;
  props?: any;
};

export default function renderMatrix({ mountEl, props }: MatrixArgs) {
  const d3 = (globalThis as any).d3;
  if (!d3) return;

  const W = 600;
  const H = 400;
  const heat = props?.heat as
    | { max?: number; low?: string; high?: string; legendLabel?: string }
    | undefined;
  const M = { top: 60, right: 20, bottom: heat ? 64 : 20, left: 110 };
  const iW = W - M.left - M.right;
  const iH = H - M.top - M.bottom;

  const fallbackParties = ["PDIP", "Gerindra", "PKS", "Nasdem", "PKB", "Demokrat", "Golkar"];
  const fallbackMedia = ["TV", "Radio", "Newspaper", "Internet", "Google"];

  const fallbackSigData: Record<string, Record<string, string | null>> = {
    PDIP: { TV: null, Radio: null, Newspaper: null, Internet: null, Google: null },
    Gerindra: { TV: null, Radio: null, Newspaper: null, Internet: null, Google: "-0.69*" },
    PKS: { TV: null, Radio: null, Newspaper: null, Internet: null, Google: null },
    Nasdem: { TV: "-0.53*", Radio: null, Newspaper: null, Internet: null, Google: null },
    PKB: { TV: null, Radio: null, Newspaper: null, Internet: null, Google: "-0.54*" },
    Demokrat: { TV: null, Radio: "-0.40*", Newspaper: null, Internet: null, Google: null },
    Golkar: { TV: null, Radio: null, Newspaper: null, Internet: null, Google: null },
  };

  const parties = (props?.parties || fallbackParties) as string[];
  const media = (props?.media || fallbackMedia) as string[];
  const sigData = (props?.sigData || fallbackSigData) as Record<string, Record<string, string | null>>;

  const svg = d3.select(mountEl).attr("viewBox", `0 0 ${W} ${H}`);
  svg.selectAll("*").remove(); // Clear previous render

  const g = svg.append("g").attr("transform", `translate(${M.left},${M.top})`);

  // Scales
  const x = d3.scaleBand().domain(media).range([0, iW]).padding(0.15);

  const y = d3.scaleBand().domain(parties).range([0, iH]).padding(0.2);

  // Column Headers (Media)
  svg
    .append("g")
    .attr("transform", `translate(${M.left}, ${M.top - 10})`)
    .selectAll("text")
    .data(media)
    .join("text")
    .attr("x", (d: string) => (x(d) || 0) + x.bandwidth() / 2)
    .attr("class", "matrix-header")
    .text((d: string) => d);

  // Row Headers (Parties)
  svg
    .append("g")
    .attr("transform", `translate(${M.left - 10}, ${M.top})`)
    .selectAll("text")
    .data(parties)
    .join("text")
    .attr("y", (d: string) => (y(d) || 0) + y.bandwidth() / 2)
    .attr("class", "matrix-label")
    .attr("text-anchor", "end")
    .attr("dominant-baseline", "middle")
    .text((d: string) => d);

  // Heatmap mode: shade each cell by its numeric value on a single-hue ramp.
  const num = (v: string | null) => (v ? parseFloat(v.replace(/[^0-9.\-]/g, "")) : NaN);
  const heatMax = heat?.max ?? 100;
  const heatColor = heat
    ? d3.scaleSequential(d3.interpolateRgb(heat.low ?? "#F7EBDD", heat.high ?? "#9E3B25")).domain([0, heatMax])
    : null;

  // Matrix Cells
  parties.forEach((party, pi) => {
    media.forEach((m, mi) => {
      const val = sigData[party][m];
      const isSig = !!val;
      const cellG = g
        .append("g")
        .attr("transform", `translate(${x(m)}, ${y(party)})`)
        .attr("opacity", 0); // Start hidden for animation

      // Cell Rect
      cellG
        .append("rect")
        .attr("width", x.bandwidth())
        .attr("height", y.bandwidth())
        .attr("class", `matrix-cell-rect ${isSig ? "sig" : "not-sig"}`);
      if (heatColor && isSig) cellG.select("rect").style("fill", heatColor(Math.min(num(val), heatMax)));

      // Cell Text
      cellG
        .append("text")
        .attr("x", x.bandwidth() / 2)
        .attr("y", y.bandwidth() / 2)
        .attr("class", `matrix-cell-text ${isSig ? "sig" : "not-sig"}`)
        .text(val || "—");
      if (heatColor && isSig) {
        cellG
          .select("text")
          .style("fill", num(val) > heatMax * 0.45 ? "#fff" : "var(--ink)")
          .style("font-size", "13px");
      }

      // Tooltip (using SVG title)
      cellG
        .append("title")
        .text(heat ? (val ? `${party}: ${val} at ${m}` : "No data") : val ? `β=${val}, p<0.05` : "Not significant");

      // Animate reveal
      cellG
        .transition()
        .delay((pi * media.length + mi) * 80 + 300)
        .duration(500)
        .attr("opacity", 1);
    });
  });

  // Heatmap legend: a gradient bar from 0 to the max value.
  if (heat && heatColor) {
    const lw = Math.min(220, iW);
    const lx = M.left + (iW - lw) / 2;
    const ly = H - 34;
    const gradId = "matrix-heat-grad";
    const grad = svg
      .append("defs")
      .append("linearGradient")
      .attr("id", gradId);
    [0, 0.5, 1].forEach((t) =>
      grad.append("stop").attr("offset", `${t * 100}%`).attr("stop-color", heatColor(t * heatMax)),
    );
    const lg = svg.append("g").attr("transform", `translate(${lx},${ly})`);
    lg.append("rect").attr("width", lw).attr("height", 8).attr("rx", 4).attr("fill", `url(#${gradId})`);
    const tick = (x: number, anchor: string, label: string, yPos = 22) =>
      lg
        .append("text")
        .attr("x", x)
        .attr("y", yPos)
        .attr("text-anchor", anchor)
        .attr("class", "matrix-label")
        .style("font-weight", "500")
        .text(label);
    tick(0, "start", "0%");
    tick(lw, "end", `${heatMax}%`);
    if (heat.legendLabel) tick(lw / 2, "middle", heat.legendLabel, -8);
  }
}
