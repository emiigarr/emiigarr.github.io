export const config = {
  metadata: {
    title: "Number Nexus",
    description:
      "A scrollytelling walkthrough of an original embodied-cognition experiment testing whether 3D spatial audio improves short-term digit memorization.",
    brand: "Number Nexus",
    homeNavUrl: "/scrolly",
  },
  theme: {
    // bingata dye pair: ochre leads, indigo highlights findings
    accent: "#D9A441",
    secondary: "#1D3E5C",
  },
  hero: {
    label: "Original Research",
    titleHtml: 'Number Nexus',
    subtitleHtml:
      "A self-designed embodied-cognition experiment testing whether 3D spatial audio helps short-term digit memorization",
    authorsHtml: "Emina Garcia",
    courseHtml: "EDUC 398 Core Mechanics for Learning &middot; Winter 2026",
    teaserHtml:
      "How we absorb and retain information depends on the sensory and perceptual systems our bodies experience. Can spatial audio enrich our knowledge-construction process?",
    ctaHref: "#section-hook",
    stats: [
      { target: 13, label: "Participants" },
      { target: 8, label: "Memorization Rounds" },
      { target: 2, label: "Conditions Compared" },
      { target: 7, label: "Max Digits Recalled" },
    ],
  },
  sections: [
    {
      id: "hook",
      navLabel: "The Theory",
      mobileLabel: "The Theory",
      viz: {
        key: "bubbles",
        title: "The Theoretical Bet",
        mount: "svg",
        captionHtml:
          "Embodied cognition predicts that richer sensory encoding should help memory, but only if the added sense is congruent and clearly understood.",
        props: {
          centers: [{ id: "learning", label: "Working\nMemory", dx: 0, dy: 10, r: 58, color: "#3E92CC" }],
          vars: [
            { label: "Embodied\nCognition", cat: "theory", angle: -90, dist: 165, r: 46, color: "#8657CC" },
            { label: "Cognitive\nOffloading", cat: "theory", angle: 18, dist: 160, r: 46, color: "#8657CC" },
            { label: "Spatial\nAudio Cue", cat: "manipulation", angle: 126, dist: 160, r: 46, color: "#3E92CC" },
            { label: "Extraneous\nCognitive Load", cat: "risk", angle: 198, dist: 155, r: 42, color: "#D9822B" },
          ],
          cornerLabels: { media: "THE HYPOTHESIS", socioEcon: "Barsalou 1999/2008 · Wilson 2002" },
        },
      },
    },
    {
      id: "design",
      navLabel: "The Experiment",
      mobileLabel: "Design",
      viz: {
        key: "donut",
        title: "Two Conditions, Eight Rounds",
        mount: "svg",
        captionHtml:
          "Both groups saw the same rainbow-colored digits. Only the Multimodal group heard each digit spoken from a distinct spatial direction.",
        props: {
          centerValue: "13",
          centerLabel: "participants",
          segments: [
            { label: "Multimodal\n(spatial audio)", value: 8, displayValue: "n = 8", color: "#8657CC" },
            { label: "Color Only\n(control)", value: 5, displayValue: "n = 5", color: "#3E92CC" },
          ],
        },
      },
    },
    {
      id: "accuracy",
      navLabel: "Finding 1",
      mobileLabel: "Accuracy",
      viz: {
        key: "timeline",
        title: "Recall Accuracy by Round",
        mount: "svg",
        legend: true,
        captionHtml:
          "The Color Only condition (93.45% overall) consistently outperformed the Multimodal condition (85.66% overall), the opposite of the hypothesis.",
        props: {
          xKey: "round",
          unit: "%",
          yDomain: [55, 105],
          xTickPrefix: "R",
          series: [
            { key: "multimodal", label: "Multimodal", color: "#8657CC" },
            { key: "colorOnly", label: "Color Only", color: "#3E92CC" },
          ],
          annotation: { x: 6, label: "7-digit sequences begin" },
          data: [
            { round: 1, multimodal: 100, colorOnly: 100 },
            { round: 2, multimodal: 100, colorOnly: 93.4 },
            { round: 3, multimodal: 87.5, colorOnly: 100 },
            { round: 4, multimodal: 92.5, colorOnly: 100 },
            { round: 5, multimodal: 97.5, colorOnly: 100 },
            { round: 6, multimodal: 66, colorOnly: 77.2 },
            { round: 7, multimodal: 71.375, colorOnly: 77 },
            { round: 8, multimodal: 69.625, colorOnly: 100 },
          ],
        },
      },
    },
    {
      id: "time",
      navLabel: "Finding 2",
      mobileLabel: "Recall Time",
      viz: {
        key: "timeline",
        title: "Recall Time by Round (seconds)",
        mount: "svg",
        legend: true,
        captionHtml:
          "Overall averages were nearly identical (5.70s vs. 5.67s), but the shapes are opposites: Multimodal climbs steadily, Color Only swings wildly.",
        props: {
          xKey: "round",
          unit: "s",
          yDomain: [0, 10.5],
          xTickPrefix: "R",
          series: [
            { key: "multimodal", label: "Multimodal", color: "#8657CC" },
            { key: "colorOnly", label: "Color Only", color: "#3E92CC" },
          ],
          annotation: { x: 6, label: "7-digit sequences begin" },
          data: [
            { round: 1, multimodal: 3.9875, colorOnly: 3.36 },
            { round: 2, multimodal: 3.725, colorOnly: 3.78 },
            { round: 3, multimodal: 4.9375, colorOnly: 4.48 },
            { round: 4, multimodal: 4.9125, colorOnly: 9.46 },
            { round: 5, multimodal: 5.325, colorOnly: 5.44 },
            { round: 6, multimodal: 8.475, colorOnly: 7.3 },
            { round: 7, multimodal: 6.475, colorOnly: 6.34 },
            { round: 8, multimodal: 7.8, colorOnly: 5.2 },
          ],
        },
      },
    },
    {
      id: "confidence",
      navLabel: "Finding 3",
      mobileLabel: "Confidence",
      viz: {
        key: "timeline",
        title: "Round-by-Round Confidence (1–5 scale)",
        mount: "svg",
        legend: true,
        captionHtml:
          "Confidence held steady for both groups through the easier rounds, then the Multimodal group's confidence collapsed the moment sequences hit 7 digits.",
        props: {
          xKey: "round",
          unit: "",
          yDomain: [2.5, 5.1],
          xTickPrefix: "R",
          series: [
            { key: "multimodal", label: "Multimodal", color: "#8657CC" },
            { key: "colorOnly", label: "Color Only", color: "#3E92CC" },
          ],
          annotation: { x: 6, label: "7-digit sequences begin" },
          data: [
            { round: 1, multimodal: 4.75, colorOnly: 4.98 },
            { round: 2, multimodal: 4.5, colorOnly: 4.18 },
            { round: 3, multimodal: 4.625, colorOnly: 4.98 },
            { round: 4, multimodal: 4.875, colorOnly: 4.78 },
            { round: 5, multimodal: 4.375, colorOnly: 4.58 },
            { round: 6, multimodal: 2.875, colorOnly: 3.98 },
            { round: 7, multimodal: 3.375, colorOnly: 3.78 },
            { round: 8, multimodal: 3, colorOnly: 4.38 },
          ],
        },
      },
    },
    {
      id: "survey",
      navLabel: "The Survey",
      mobileLabel: "Survey",
      viz: {
        key: "lollipop",
        title: "Did Spatial Audio Actually Help? (Multimodal Group, n=7)",
        mount: "svg",
        captionHtml:
          "Most Multimodal participants rated the spatial audio cue as unhelpful, but a meaningful minority (3 of 7) said it helped them anchor digits to locations.",
        props: {
          unit: "",
          xDomain: [0, 4],
          data: [
            { label: "Not helpful\nat all (1)", value: 2, color: "#8657CC" },
            { label: "Somewhat\nunhelpful (2)", value: 3, color: "#8657CC" },
            { label: "Neutral (3)", value: 1, color: "#7E8AB8" },
            { label: "Somewhat\nhelpful (4)", value: 1, color: "#3E92CC" },
            { label: "Very\nhelpful (5)", value: 0, color: "#3E92CC" },
          ],
        },
      },
    },
    {
      id: "conclusion",
      navLabel: "Conclusion",
      mobileLabel: "Takeaway",
      viz: {
        key: "bubbles",
        title: "What Embodied Design Actually Requires",
        mount: "svg",
        captionHtml:
          "Spatial audio wasn't a bad idea, just an under-explained one. Without training on the mapping, a would-be memory aid became one more thing to track.",
        props: {
          centers: [{ id: "design", label: "Effective\nEmbodied Design", dx: 0, dy: 10, r: 60, color: "#3E92CC" }],
          vars: [
            { label: "Congruent\nwith Content", cat: "need", angle: -90, dist: 165, r: 46, color: "#3E92CC" },
            { label: "Predictable\nMapping", cat: "need", angle: 18, dist: 160, r: 46, color: "#3E92CC" },
            { label: "Clearly\nTaught", cat: "need", angle: 126, dist: 160, r: 46, color: "#3E92CC" },
            { label: "Otherwise:\nExtraneous Load", cat: "risk", angle: 198, dist: 158, r: 44, color: "#D9822B" },
          ],
          cornerLabels: { media: "THE DESIGN PRINCIPLE", socioEcon: "Sweller 1988 · Fugate et al. 2018" },
        },
      },
    },
  ],
  footerHtml: `
    <div class="footer-inner">
      <div class="footer-thesis">
        <div class="footer-label">Full Report</div>
        <p><em>Number Nexus: A Spatial Audio Embodied Learning Study</em></p>
      </div>
      <div class="footer-meta">
        <p><strong>Research by:</strong> Emina Garcia</p>
        <p><strong>Course:</strong> EDUC 398, Core Mechanics for Learning &mdash; Dr. Kristen Blair, Stanford Graduate School of Education, March 2026</p>
        <p><strong>Try the task:</strong> numbernexus.netlify.app</p>
      </div>
      <div class="footer-bottom">
        <p>Key sources: Barsalou, <em>Behavioral and Brain Sciences</em> (1999) &middot; Barsalou, <em>Annual Review of Psychology</em> (2008) &middot; Wilson, <em>Psychonomic Bulletin &amp; Review</em> (2002) &middot; Fugate et al., <em>Int'l J. of School &amp; Educational Psychology</em> (2018) &middot; Sweller, <em>Cognitive Science</em> (1988) &middot; Suo et al., <em>Frontiers in Psychology</em> (2026)</p>
      </div>
    </div>
  `,
};
