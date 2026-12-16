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
    tagline: "An interactive activity for learning about covalent and ionic chemical bonds.",
    summary: [
      "Each index fingertip holds an atom. Pick an element for each hand, then move your fingertips closer together and farther apart. Too close, and the atoms' electron clouds push each other away. At the optimal distance, the shared electrons appear between them.",
      "A live Lennard-Jones energy curve tracks every movement, with a dot sliding along it to show that the bond forms where the energy is lowest. Each pair's electronegativity difference decides what kind of bond forms (nonpolar covalent, polar covalent or mostly ionic), shown with partial charges and electrons drifting toward the atom that pulls harder.",
    ],
    accent: "#00ffcc",
    secondary: "#0088ff",
    stack: "MediaPipe Hand Landmarker · React · Canvas 2D",
    embed: { path: "/project-embeds/chemical-bonding/index.html", aspectRatio: "5 / 4" },
    requiresCamera: true,
  },
  {
    slug: "fruit-ninja",
    title: "Fruit Ninja",
    tagline: "A recreation of the popular game app Fruit Ninja.",
    summary: ["My first project with MediaPipe :) It's exactly like Fruit Ninja, except your hands act as the blade to slice the fruit. Slice fruit to earn points, and lose points if you slice the bomb!"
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
    tagline: "In Progress",
    summary: [
      "I overheard two mothers talking about their children's school experiences. One mother said that her child was on the spectrum and was struggling with social interactions, but that he communicates well through color. Inspired by this story, I am working on a project that uses generative AI to rewrite text in a different tone based on a chosen color. Some challenges I am facing are:",
      "Color perception: Color is subjective, and different people may perceive colors differently. How can I ensure that the AI model understands the intended tone of the color?",
      "User Interface: What would be the most sensible way to deploy a tool like this for the intended audience?",
      "The project is still in progress, and I am exploring different approaches to address these challenges and others.",
    ],
    accent: "#ffd180",
    secondary: "#8c9eff",
    stack: "MediaPipe Hands · Generative AI text rewriting",
    video: true,
    requiresCamera: true,
  },
  {
    slug: "point-cloud",
    title: "Point Cloud Deformer",
    tagline: "Bending and swirling a 3D point-cloud scan live in TouchDesigner.",
    summary: [
      "A 3D point-cloud scan of a landscape floats in space, and my hands reshape it. MediaPipe tracks my hands through a webcam, and their movement feeds a point-cloud surface deformer that pulls the scan's points into a swirling vortex, inside a wireframe shell that reacts along with it.",
      "I also added features that react to my hand gestures. For example, a peace-sign gesture triggers a sound effect and makes the point cloud swirl around the sphere. Making the sphere bigger or smaller adjusts the volume and muffledness of the music as well.",
      "This project was built in an app called TouchDesigner, so this page shows a demo. This is probably one of my favorite projects I've built so far!",
    ],
    accent: "#ff3355",
    secondary: "#c0c8ff",
    stack: "TouchDesigner · MediaPipe Hands · Point clouds",
    video: true,
  },
];
