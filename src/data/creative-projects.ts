// Metadata for the Creative Projects section. Each entry backs both the card
// grid (src/pages/creative-projects/index.astro) and that project's own detail
// page (src/pages/creative-projects/<slug>.astro) — edit here to update copy
// or colors in both places at once.
//
// `embed` points at a self-contained, unmodified project under public/project-embeds/<slug>/
// (served as static files, so its own relative script/asset paths just work).
// A project without `embed` (e.g. one that needs a video instead of a live
// webcam demo) sets `video: true` and gets a placeholder slot on its page —
// see ProjectVideoSlot.astro.

export interface CreativeProject {
  slug: string;
  title: string;
  tagline: string; // one-liner for the card grid
  summary: string[]; // paragraph(s) for the detail page
  accent: string;
  secondary: string;
  stack: string; // short "built with" note
  embed?: {
    // Lives under /project-embeds/, a separate URL namespace from
    // /creative-projects/<slug> on purpose: an Astro static build outputs
    // each page route to <route>/index.html, so a public/ file at that same
    // path silently wins the collision and the real detail page never gets
    // built. Keeping embeds under their own path makes that collision
    // impossible regardless of what slugs get added later.
    path: string; // e.g. /project-embeds/chemical-bonding/index.html
    aspectRatio: string; // CSS aspect-ratio value
  };
  video?: boolean;
  requiresCamera?: boolean;
}

export const creativeProjects: CreativeProject[] = [
  {
    slug: "chemical-bonding",
    title: "Atomic Bonding Sonification",
    tagline: "Two-handed AR puppetry of the Lennard-Jones potential — hear molecular bonding happen.",
    summary: [
      "A webcam turns your two hands into two atoms. Pick an element for each hand — hydrogen, oxygen, sodium, chlorine — then move them toward or away from each other in the air.",
      "Under the hood, every frame computes the real Lennard-Jones potential between the pair from their atomic radius and electronegativity, live. The result is mapped to both a visual force field (attraction ribbons, repulsion shocks, an equilibrium ring when the bond is stable) and a generative audio synth, so you can literally hear the interaction shift from attraction to repulsion as you pull the atoms apart or push them together.",
    ],
    accent: "#00ffcc",
    secondary: "#0088ff",
    stack: "MediaPipe Hand Landmarker · Web Audio API · Canvas 2D",
    embed: { path: "/project-embeds/chemical-bonding/index.html", aspectRatio: "16 / 10" },
    requiresCamera: true,
  },
  {
    slug: "octaves",
    title: "AR Mathmagic Pythagorean String",
    tagline: "Fret and pluck a virtual string tuned to Pythagorean just-intonation ratios, with just your hands.",
    summary: [
      "One hand frets a virtual string in mid-air; the other plucks it. The fretting hand's horizontal position snaps to the classic Pythagorean ratios (1/1, 8/9, 4/5, 3/4, 2/3, 3/5, 8/15, 1/2) — the same just-intonation math behind the Do-Re-Mi scale — while its vertical position moves the string itself.",
      "A pluck gesture (crossing the string with the other hand) triggers a synthesized tone at the exact frequency ratio you fretted, with the note name flying off the string as visual feedback. It's a playable, physically-gestured demonstration of how simple integer ratios generate a musical scale.",
    ],
    accent: "#ff00ff",
    secondary: "#00ffcc",
    stack: "MediaPipe Hands · Web Audio API · Canvas 2D",
    embed: { path: "/project-embeds/octaves/index.html", aspectRatio: "16 / 10" },
    requiresCamera: true,
  },
  {
    slug: "fruit-ninja",
    title: "Fruit Ninja, Hand-Tracked",
    tagline: "No mouse, no touchscreen — slice falling fruit with your bare fingertip.",
    summary: [
      "A from-scratch Fruit Ninja clone controlled entirely by webcam hand-tracking. Your index fingertip becomes the blade — trailing a glowing, gradient swipe — and slicing through fruit (apples, bananas, lemons) racks up points while bombs cost you.",
      "Physics are simple and satisfying: fruit launches upward under gravity, splits into two falling halves with a juice-particle burst on a successful slice, and the whole scene runs as a real-time particle/trail system on canvas.",
    ],
    accent: "#ff3355",
    secondary: "#ffcc00",
    stack: "MediaPipe Hands · Canvas 2D",
    embed: { path: "/project-embeds/fruit-ninja/index.html", aspectRatio: "16 / 10" },
    requiresCamera: true,
  },
  {
    slug: "color-text",
    title: "AI Tone Spectrum",
    tagline: "Pinch a point on a hand-tracked color spectrum to rewrite your text in that emotional tone.",
    summary: [
      "A webcam-driven color spectrum runs down the right side of the screen, each band mapped to an emotional tone — from 'upset & not happy' to 'loving & vibrant.' Moving your fingertip up and down the spectrum previews the tone live; pinching your thumb and index finger together locks it in.",
      "That pinch sends your typed text to a generative-AI model with an instruction to rewrite it in the selected tone, returning a re-voiced version beside your original. A demo video is on the way — this one needs a small credential-handling rework before it can run safely for site visitors, so it isn't embedded live here yet.",
    ],
    accent: "#ffd180",
    secondary: "#8c9eff",
    stack: "MediaPipe Hands · Generative-AI text rewriting",
    video: true,
    requiresCamera: true,
  },
];
