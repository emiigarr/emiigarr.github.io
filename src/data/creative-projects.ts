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
    title: "Bond Lab",
    tagline: "Hold an atom in each hand and find the perfect bond distance, with a live energy graph.",
    summary: [
      "Each index fingertip holds an atom. Pick an element for each hand, from hydrogen and carbon to sodium, chlorine and bromine, then move your fingertips closer together and farther apart. Too close and the atoms' electron clouds push each other away; too far and they barely feel each other. Hit the sweet spot and the shared electrons appear between them, so pinch both hands to lock the bond in.",
      "A live Lennard-Jones energy curve tracks every movement, with a dot sliding along it to show why the bond distance is where energy is lowest. Each pair's electronegativity difference decides what kind of bond forms (nonpolar covalent, polar covalent or mostly ionic), shown with partial charges and electrons drifting toward the atom that pulls harder.",
    ],
    accent: "#00ffcc",
    secondary: "#0088ff",
    stack: "MediaPipe Hand Landmarker · React · Canvas 2D",
    embed: { path: "/project-embeds/chemical-bonding/index.html", aspectRatio: "5 / 4" },
    requiresCamera: true,
  },
  {
    slug: "octaves",
    title: "Pythagoras' String",
    tagline: "Inspired by Donald in Mathmagic Land — divide a virtual string into fractions and hear the octave appear.",
    summary: [
      "One hand frets a virtual string in mid-air; the other plucks it. Inspired by the Pythagoras scene in Disney's Donald in Mathmagic Land (1959), it recreates the ancient discovery that a single string, divided into simple fractions, produces every note of the musical scale — with a faint 'ghost' of the full string always visible so you can see exactly how much of it you're using.",
      "The fretting hand's horizontal position snaps to real just-intonation ratios (1/1, 8/9, 4/5, 3/4, 2/3, 3/5, 8/15, 1/2) — the same Do-Re-Mi-Fa-Sol-La-Ti-Do scale still used today. The three starred ratios (3/4, 2/3, 1/2) are Pythagoras's original discoveries: the fourth, the fifth, and the octave. Land exactly on 1/2 and you'll hear it for yourself — the open string's note plays alongside the halved string's note, the same pitch exactly one octave higher.",
    ],
    accent: "#ff00ff",
    secondary: "#00ffcc",
    stack: "MediaPipe Hands · Tone.js · Canvas 2D",
    embed: { path: "/project-embeds/octaves/index.html", aspectRatio: "16 / 10" },
    requiresCamera: true,
  },
  {
    slug: "fruit-ninja",
    title: "Fruit Ninja",
    tagline: "A recreation of the popular game app, Fruit Ninja",
    summary: ["My first project with MediaPipe :) It's exactly like Fruit Ninja, except your hands act as the blade to slice the fruits. Slice the fruits to earn points, and lose points if you slice the bomb! "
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
  {
    slug: "point-cloud",
    title: "Point Cloud Deformer",
    tagline: "Bend and swirl a 3D point-cloud scan with your bare hands, live in TouchDesigner.",
    summary: [
      "A 3D point-cloud scan of a landscape floats in space, and your hands reshape it. MediaPipe tracks your fingers through a webcam, and their movement feeds a point-cloud surface deformer that pulls the scan's points into a swirling vortex, inside a wireframe shell that reacts along with it.",
      "Built in TouchDesigner, which runs as a native app rather than in a browser, so this page shows a screen recording of the piece in action: the deformed point cloud on top, the hand-tracking camera feed below.",
    ],
    accent: "#ff3355",
    secondary: "#c0c8ff",
    stack: "TouchDesigner · MediaPipe Hands · Point clouds",
    video: true,
  },
];
