// One grid shared by every path-model slide (hypothesized and results), so
// boxes stay put from slide to slide. Columns at x = 10 / 240 / 480 / 700;
// rows at y = 50 / 200 on the sem viz's 820×440 canvas; the space below
// the middle row carries the Social Media → Cognitive Autonomy curve.
const layout = {
  isel: { label: "Perceived\nSocial Support", x: 10, y: 50, w: 130, h: 48, color: "#3A3F63" },
  sm: { label: "Social\nMedia Use", x: 10, y: 200, w: 130, h: 48, color: "#3A3F63" },
  lon: { label: "Loneliness", x: 240, y: 200, w: 120, h: 48, color: "#6C63FF" },
  trust: { label: "AI Trust", x: 480, y: 50, w: 135, h: 48, color: "#3A3F63" },
  emo: { label: "Emotional\nConnection", x: 480, y: 200, w: 135, h: 48, color: "#3A3F63" },
  cog: { label: "Cognitive\nAutonomy", x: 700, y: 200, w: 110, h: 48, color: "#8A2E2E" },
};
type NodeId = keyof typeof layout;
const node = (id: NodeId, label?: string) => ({ id, ...layout[id], ...(label ? { label } : {}) });

// Results model shared by the four findings slides. Each path carries the
// slide ("stage") where it is revealed; the sem viz lights that stage and
// dims earlier ones, so the model builds up one piece at a time.
const resultNodes = (["isel", "sm", "lon", "trust", "emo", "cog"] as NodeId[]).map((id) => node(id));

const resultPaths = [
  { from: "sm", to: "lon", sig: false, coef: "ns", stage: 1 },
  { from: "lon", to: "trust", sig: true, coef: "β=.17*", stage: 1 },
  { from: "lon", to: "emo", sig: true, coef: "β=.27***", stage: 1 },
  { from: "trust", to: "cog", sig: true, coef: "β=−.21**", stage: 2 },
  { from: "emo", to: "cog", sig: false, coef: "ns", stage: 2 },
  { from: "sm", to: "cog", sig: true, coef: "β=.15* (direct)", stage: 3, fromSide: "bottom" as const, toSide: "bottom" as const },
  { from: "isel", to: "lon", sig: true, coef: "β=−.78***", stage: 4, toSide: "top" as const },
];

const resultLegend = { sigLabel: "Significant (p<.05)", insigLabel: "Not significant" };

const resultStep = (stage: number) => ({
  nodes: resultNodes,
  paths: resultPaths.map((p) => ({ ...p })),
  legend: resultLegend,
  stage,
});

export const config = {
  metadata: {
    title: "Social Media, Loneliness, and AI: Implications for Cognitive Autonomy Through a Structural Equation Modeling Lens",
    description:
      "A scrollytelling walkthrough of an original SEM study (N=254) testing whether social media use erodes cognitive autonomy through loneliness and AI engagement.",
    brand: "Cognitive Autonomy in the Age of AI",
    homeNavUrl: "/",
  },
  theme: {
    // bingata dye pair: indigo leads, persimmon highlights findings
    accent: "#1D3E5C",
    secondary: "#C1543C",
  },
  hero: {
    label: "Original Research",
    titleHtml: 'Independent Thinking in a Digital World',
    subtitleHtml:
      "Digital Media and AI Effects on Cognitive Autonomy for Lonely Individuals",
    authorsHtml: "Emina Garcia",
    courseHtml: "EDUC 326 Advanced Regression Analysis &middot; Stanford Graduate School of Education",
    teaserHtml:
      "Social media has been widely discussed as a contributor to modern-day loneliness. With AI now in the picture, concerns are rising about how it affects our independent thinking. So, how do social media, loneliness, and AI influence the ability to think for yourself?",
    ctaHref: "#section-hook",
    stats: [
      { target: 254, label: "Survey Respondents" },
      { target: 193, label: "Survey Items Analyzed" },
      { target: 8, label: "Hypotheses Tested" },
      { target: 3, label: "Hypotheses Supported" },
    ],
  },
  sections: [
    {
      id: "hook",
      navLabel: "The Epidemic",
      mobileLabel: "Epidemic",
      viz: {
        key: "uncertaintybar",
        title: "% of People Experiencing Loneliness by WHO (World Health Organization) Region, 2014–2023",
        mount: "svg",
        legend: true,
        captionHtml:
          "With 95% uncertainty intervals.",
        props: {
          unit: "%",
          categories: ["All", "Adolescent\n(13–17)", "Young adult\n(18–29)", "Adult\n(30–59)", "Older adult\n(≥ 60)"],
          series: [
            { key: "afr", label: "Africa", color: "#7B5AA6" },
            { key: "amr", label: "Americas", color: "#E8934A" },
            { key: "sear", label: "South-East Asia", color: "#B8D8EC" },
            { key: "eur", label: "Europe", color: "#1F7BC4" },
            { key: "emr", label: "Eastern Mediterranean", color: "#9C2B5E" },
            { key: "wpr", label: "Western Pacific", color: "#F0A8A0" },
          ],
          data: {
            All: {
              afr: { value: 24.3, ciLow: 20.4, ciHigh: 29.0 },
              amr: { value: 13.6, ciLow: 10.2, ciHigh: 18.6 },
              sear: { value: 18.3, ciLow: 11.2, ciHigh: 29.3 },
              eur: { value: 10.1, ciLow: 8.2, ciHigh: 12.5 },
              emr: { value: 21.0, ciLow: 15.9, ciHigh: 27.1 },
              wpr: { value: 11.0, ciLow: 6.1, ciHigh: 21.7 },
            },
            "Adolescent\n(13–17)": {
              afr: { value: 26.5, ciLow: 20.4, ciHigh: 34 },
              amr: { value: 17.5, ciLow: 12, ciHigh: 26 },
              sear: { value: 20.5, ciLow: 10, ciHigh: 37.5 },
              eur: { value: 15, ciLow: 7, ciHigh: 20.5 },
              emr: { value: 24.75, ciLow: 15.5, ciHigh: 35.5 },
              wpr: { value: 15.5, ciLow: 5.5, ciHigh: 32.5 },
            },
            "Young adult\n(18–29)": {
              afr: { value: 24.74, ciLow: 19.5, ciHigh: 31 },
              amr: { value: 15.5, ciLow: 10.5, ciHigh: 23 },
              sear: { value: 18, ciLow: 8, ciHigh: 34.5 },
              eur: { value: 11, ciLow: 8, ciHigh: 15.5 },
              emr: { value: 21.5, ciLow: 15, ciHigh: 31 },
              wpr: { value: 11, ciLow: 5, ciHigh: 25.5 },
            },
            "Adult\n(30–59)": {
              afr: { value: 23.5, ciLow: 17.5, ciHigh: 29.5 },
              amr: { value: 13.5, ciLow: 9, ciHigh: 22 },
              sear: { value: 17, ciLow: 8, ciHigh: 13 },
              eur: { value: 10, ciLow: 6.5, ciHigh: 13.5 },
              emr: { value: 20, ciLow: 13, ciHigh: 28.5 },
              wpr: { value: 9.5, ciLow: 4.75, ciHigh: 25.25 },
            },
            "Older adult\n(≥ 60)": {
              afr: { value: 23, ciLow: 18, ciHigh: 29.5 },
              amr: { value: 8, ciLow: 5.25, ciHigh: 14 },
              sear: { value: 16, ciLow: 7, ciHigh: 33 },
              eur: { value: 7, ciLow: 5.5, ciHigh: 10.5 },
              emr: { value: 16, ciLow: 10.5, ciHigh: 25.5 },
              wpr: { value: 9, ciLow: 4, ciHigh: 25 },
            },
          },
        },
      },
    },
    {
      id: "model",
      navLabel: "The Question",
      mobileLabel: "Hypotheses",
      viz: {
        key: "sem",
        title: "The Hypothesized Pathway",
        mount: "svg",
        captionHtml:
          " ",
        props: {
          nodes: [node("isel"), node("sm"), node("lon"), node("trust"), node("emo", "Emotional\nConnection to AI"), node("cog")],
          paths: [
            { from: "isel", to: "lon", sig: false, coef: "", toSide: "top" as const, dotted: true },
            { from: "sm", to: "lon", sig: false, coef: "H1" },
            { from: "lon", to: "trust", sig: false, coef: "H2" },
            { from: "lon", to: "emo", sig: false, coef: "H3" },
            { from: "trust", to: "cog", sig: false, coef: "H4" },
            { from: "emo", to: "cog", sig: false, coef: "H4" },
          ],
          legend: {
            items: [
              { label: "Hypothesized path (untested)", color: "var(--ink-muted)", dashed: true },
              { label: "Added to the model (not hypothesized)", color: "var(--ink-muted)", dotted: true },
            ],
          },
        },
      },
    },
    {
      id: "finding-pathway",
      navLabel: "Finding 1",
      mobileLabel: "Real Driver",
      viz: {
        key: "sem",
        title: "Loneliness to AI Engagement",
        mount: "svg",
        captionHtml:
          "Social media use → loneliness (not significant); loneliness → AI trust (β = .17) and emotional connection to AI (β = .27).",
        props: resultStep(1),
      },
    },
    {
      id: "finding-autonomy",
      navLabel: "Finding 2",
      mobileLabel: "Trust vs. Bond",
      viz: {
        key: "sem",
        title: "AI Engagement to Cognitive Autonomy",
        mount: "svg",
        captionHtml:
          "AI trust → cognitive autonomy (β = −.21); emotional connection to AI → cognitive autonomy (not significant).",
        props: resultStep(2),
      },
    },
    {
      id: "finding-direct",
      navLabel: "Finding 3",
      mobileLabel: "Social Media",
      viz: {
        key: "sem",
        title: "Social Media’s Direct Path to Autonomy",
        mount: "svg",
        captionHtml: "Social media use → cognitive autonomy, direct effect (β = .15).",
        props: resultStep(3),
      },
    },
    {
      id: "support",
      navLabel: "Finding 4",
      mobileLabel: "Social Support",
      viz: {
        key: "sem",
        title: "Perceived Social Support to Loneliness",
        mount: "svg",
        captionHtml: "Perceived social support → loneliness (β = −.78), the strongest path in the model.",
        props: resultStep(4),
      },
    },
    {
      id: "conclusion",
      navLabel: "Conclusion",
      mobileLabel: "Verdict",
      viz: {
        key: "bubbles",
        title: "Five Factors Converging on Cognitive Autonomy",
        mount: "svg",
        captionHtml:
          "Two of these forces came from the original hypotheses. Three emerged from the data, and one reversed the expected direction entirely.",
        props: {
          centers: [{ id: "cog", label: "Cognitive\nAutonomy", dx: 0, dy: 10, r: 62, color: "#8A2E2E" }],
          vars: [
            { label: "Loneliness\n(−.36)", cat: "harm", angle: -90, dist: 168, r: 50, color: "#E8604F" },
            { label: "AI Trust\n(−.21)", cat: "harm", angle: -18, dist: 165, r: 44, color: "#E8604F" },
            { label: "Social Media\n(+.15,\nsurprising)", cat: "help", angle: 54, dist: 160, r: 40, color: "#FFD166" },
            { label: "Emotional\nConnection\n(n.s.)", cat: "neutral", angle: 126, dist: 160, r: 28, color: "#7E8AB8" },
            { label: "Social Support\n(+.22)", cat: "help", angle: 198, dist: 165, r: 44, color: "#2EE59D" },
          ],
          fitText: true,
          cornerLabels: {
            media: "HARMFUL",
            socioEcon: "PROTECTIVE",
          },
        },
      },
    },
  ],
  footerHtml: `
    <div class="footer-inner">
      <div class="footer-thesis">
        <div class="footer-label">Full Report</div>
        <p><em>Social Media, Loneliness, and AI Trust: Implications for Cognitive Autonomy Through a Structural Equation Modeling Lens</em></p>
      </div>
      <div class="footer-meta">
        <p><strong>Research by:</strong> Emina Garcia</p>
        <p><strong>Course:</strong> EDUC 326, Advanced Regression Analysis, Stanford Graduate School of Education</p>
      </div>
      <div class="footer-bottom">
        <p>Key sources: Office of the Surgeon General (2023) · WHO Commission on Social Connection (2025) · Cheng et al., <em>Science</em> (2026) · Gerlich, <em>Societies</em> (2025) · Zhang et al. (2025) · Cohen et al. (1985)</p>
      </div>
    </div>
  `,
};
