import * as topojson from "topojson-client";
import topology from "./world-topo.json";

// Vanilla-D3 reimplementation of https://visx.airbnb.tech/geo-mercator
// (originally built with @visx/geo; converted to match every other module in
// this folder, which all run on the global d3 instance loaded via CDN in
// ScrollyLayout.astro rather than a React/visx dependency).

type FeatureShape = {
  type: "Feature";
  id: string;
  geometry: { coordinates: [number, number][][]; type: "Polygon" };
  properties: { name: string };
};

const world = topojson.feature(topology as any, (topology as any).objects.units) as unknown as {
  type: "FeatureCollection";
  features: FeatureShape[];
};

const background = "#f9f7e8";
const defaultColorRange = ["#ffb01d", "#ffa020", "#ff9221", "#ff8424", "#ff7425", "#fc5e2f", "#f94b3a", "#f63a48"];

type GeoMercatorArgs = {
  mountEl: SVGSVGElement;
  props?: {
    events?: boolean;
    /** Feature id -> value, for driving the color scale with real data instead
     * of the reference demo's default (coordinate-ring count). */
    valuesById?: Record<string, number>;
    colorRange?: string[];
  };
};

export default function renderGeoMercator({ mountEl, props }: GeoMercatorArgs) {
  const d3 = (globalThis as any).d3;
  if (!d3) return;

  mountEl.replaceChildren();

  const W = 600;
  const H = 420;
  const events = props?.events ?? false;
  const colorRange = props?.colorRange || defaultColorRange;
  const valuesById = props?.valuesById;

  const getValue = (f: FeatureShape) => (valuesById ? (valuesById[f.id] ?? 0) : f.geometry.coordinates.length);
  const values = world.features.map(getValue);
  const color = d3
    .scaleQuantize()
    .domain([d3.min(values), d3.max(values)])
    .range(colorRange);

  const projection = d3
    .geoMercator()
    .scale((W / 630) * 100)
    .translate([W / 2, H / 2 + 50]);
  const path = d3.geoPath(projection);

  const svg = d3.select(mountEl).attr("viewBox", `0 0 ${W} ${H}`);

  svg.append("rect").attr("x", 0).attr("y", 0).attr("width", W).attr("height", H).attr("fill", background).attr("rx", 14);

  svg
    .append("path")
    .datum(d3.geoGraticule10())
    .attr("d", path)
    .attr("fill", "none")
    .attr("stroke", "rgba(33,33,33,0.05)");

  svg
    .selectAll("path.country")
    .data(world.features)
    .join("path")
    .attr("class", "country")
    .attr("d", (f: FeatureShape) => path(f as any) || "")
    .attr("fill", (f: FeatureShape) => color(getValue(f)))
    .attr("stroke", background)
    .attr("stroke-width", 0.5)
    .style("cursor", events ? "pointer" : "default")
    .attr("opacity", 0)
    .on("click", (_event: unknown, f: FeatureShape) => {
      if (events) console.log(`Clicked: ${f.properties.name} (${f.id})`);
    })
    .transition()
    .delay((_d: FeatureShape, i: number) => i * 3)
    .duration(400)
    .attr("opacity", 1);
}
