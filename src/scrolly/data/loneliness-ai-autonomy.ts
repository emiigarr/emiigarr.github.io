export const config = {
  metadata: {
    title: "Social Media, Loneliness, and AI: Implications for Cognitive Autonomy Through A Structural Equation Modeling Lens",
    description:
      "A scrollytelling walkthrough of an original SEM study (N=254) testing whether social media use erodes cognitive autonomy through loneliness and AI engagement.",
    brand: "Trusting the Machine",
    homeNavUrl: "/",
  },
  theme: {
    // bingata dye pair: indigo leads, persimmon highlights findings
    accent: "#1D3E5C",
    secondary: "#C1543C",
  },
  hero: {
    label: "Original Research",
    titleHtml: 'Loneliness in a Digital World',
    subtitleHtml:
      "Digital Media and AI inventions effects on Cognitive Autonomy for Lonely Individuals",
    authorsHtml: "Emina Garcia",
    courseHtml: "EDUC 326 Advanced Regression Analysis &middot; Spring 2026",
    teaserHtml:
      "Social media used to be credited for the loneliness pandemic. However, the expansion of AI afffordances has introduced a new variable and question to the equation: How do these elements affect our cognitive autonomy?",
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
        title: "Global prevalence of Loneliness by WHO region: 2014–2023",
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
          nodes: [
            { id: "sm", label: "Social\nMedia Use", x: 20, y: 180, w: 110, h: 40, color: "#3A3F63" },
            { id: "lon", label: "Loneliness", x: 205, y: 178, w: 110, h: 44, color: "#6C63FF" },
            { id: "trust", label: "AI Trust", x: 390, y: 90, w: 100, h: 40, color: "#3A3F63" },
            { id: "emo", label: "Emotional\nConnection to AI", x: 385, y: 268, w: 130, h: 40, color: "#3A3F63" },
            { id: "cog", label: "Cognitive\nAutonomy", x: 500, y: 178, w: 90, h: 50, color: "#8A2E2E" },
          ],
          paths: [
            { from: "sm", to: "lon", sig: false, coef: "H1" },
            { from: "lon", to: "trust", sig: false, coef: "H2" },
            { from: "lon", to: "emo", sig: false, coef: "H3" },
            { from: "trust", to: "cog", sig: false, coef: "H4" },
            { from: "emo", to: "cog", sig: false, coef: "H4" },
          ],
          legend: {
            items: [{ label: "Hypothesized path (untested)", color: "var(--ink-muted)", dashed: true }],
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
        title: "SEM Path Model",
        mount: "svg",
        captionHtml:
          "The paths show inferred causal direction between variables.",
        props: {
          nodes: [
            { id: "isel", label: "Perceived\nSocial Support", x: 1, y: 20, w: 120, h: 42, color: "#3A3F63" },
            { id: "sm", label: "Social\nMedia Use", x: 1, y: 290, w: 120, h: 42, color: "#3A3F63" },
            { id: "lon", label: "Loneliness", x: 160, y: 150, w: 100, h: 46, color: "#6C63FF" },
            { id: "trust", label: "AI Trust", x: 330, y: 20, w: 95, h: 40, color: "#3A3F63" },
            { id: "emo", label: "Emotional\nConnection", x: 330, y: 150, w: 105, h: 42, color: "#3A3F63" },
            { id: "cog", label: "Cognitive\nAutonomy", x: 505, y: 200, w: 95, h: 50, color: "#8A2E2E" },
          ],
          paths: [
            { from: "isel", to: "lon", sig: true, coef: "β=−.78***" },
            { from: "sm", to: "lon", sig: false, coef: "ns" },
            { from: "lon", to: "trust", sig: true, coef: "β=.17*" },
            { from: "lon", to: "emo", sig: true, coef: "β=.27***" },
            { from: "trust", to: "cog", sig: true, coef: "β=−.21**" },
            { from: "emo", to: "cog", sig: false, coef: "ns" },
            { from: "sm", to: "cog", sig: true, coef: "β=.15* (direct)" },
          ],
          legend: {
            sigLabel: "Significant (p<.05)",
            insigLabel: "Not significant",
          },
        },
      },
    },
    {
      id: "finding-autonomy",
      navLabel: "Finding 2",
      mobileLabel: "Trust vs. Bond",
      viz: {
        key: "bars",
        title: "Trust Erodes Autonomy. Emotional Bonds Don’t.",
        mount: "svg",
        captionHtml:
          "Trusting AI’s answers over your own judgment predicted lower cognitive autonomy. Feeling emotionally attached to an AI did not.",
        props: {
          zeroLine: true,
          yDomain: [-0.32, 0.32],
          data: [
            { label: "AI Trust →\nCognitive Autonomy", value: -0.21, sig: true, displayValue: "β = −.21**" },
            { label: "Emotional Connection →\nCognitive Autonomy", value: 0.08, sig: false, displayValue: "β = .08 (n.s.)" },
          ],
        },
      },
    },
    {
      id: "support",
      navLabel: "Finding 3",
      mobileLabel: "Social Support",
      viz: {
        key: "matrix",
        title: "What Actually Predicts Loneliness",
        mount: "svg",
        captionHtml:
          "Perceived social support correlates with loneliness more than twice as strongly as loneliness correlates with cognitive autonomy itself.",
        props: {
          parties: ["Loneliness", "Social Support", "Cognitive Autonomy"],
          media: ["Loneliness", "Social Support", "Cognitive Autonomy"],
          sigData: {
            Loneliness: {"Social Support": "−.77***", "Cognitive Autonomy": "−.36***" },
            "Social Support": { Loneliness: "−.77***", "Cognitive Autonomy": ".22*" },
            "Cognitive Autonomy": { Loneliness: "−.36***", "Social Support": ".22*" },
          },
        },
      },
    },
    {
      id: "conclusion",
      navLabel: "Conclusion",
      mobileLabel: "Verdict",
      viz: {
        key: "bubbles",
        title: "Five Forces Converging on Cognitive Autonomy",
        mount: "svg",
        captionHtml:
          "Two of these forces came from the original hypotheses. Three emerged from the data, and one reversed the expected direction entirely.",
        props: {
          centers: [{ id: "cog", label: "Cognitive\nAutonomy", dx: 0, dy: 10, r: 62, color: "#8A2E2E" }],
          vars: [
            { label: "Loneliness\n(−.36)", cat: "harm", angle: -90, dist: 168, r: 50, color: "#E8604F" },
            { label: "AI Trust\n(−.21)", cat: "harm", angle: -18, dist: 165, r: 44, color: "#E8604F" },
            { label: "Social Media\n(+.15, surprising)", cat: "help", angle: 54, dist: 160, r: 40, color: "#FFD166" },
            { label: "Emotional Connection\n(n.s.)", cat: "neutral", angle: 126, dist: 160, r: 28, color: "#7E8AB8" },
            { label: "Social Support\n(+.22)", cat: "help", angle: 198, dist: 165, r: 44, color: "#2EE59D" },
          ],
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
        <p><em>Social Media, Loneliness, and AI Trust: Implications for Cognitive Autonomy Through A Structural Equation Modeling Lens</em></p>
      </div>
      <div class="footer-meta">
        <p><strong>Research by:</strong> Emina Garcia</p>
        <p><strong>Course:</strong> EDUC 326, Advanced Regression Analysis, Stanford University, Spring 2026</p>
      </div>
      <div class="footer-bottom">
        <p>Key sources: Office of the Surgeon General (2023) · WHO Commission on Social Connection (2025) · Cheng et al., <em>Science</em> (2026) · Gerlich, <em>Societies</em> (2025) · Zhang et al. (2025) · Cohen et al. (1985)</p>
      </div>
    </div>
  `,
};
