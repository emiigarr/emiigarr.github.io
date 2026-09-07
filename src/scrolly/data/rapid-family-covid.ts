export const config = {
  metadata: {
    title: "The Shape of a Pandemic Household — Family Dynamics, Material Hardship, and Well-Being Across Household Types (RAPID Survey)",
    description:
      "A scrollytelling walkthrough of an original RAPID Survey analysis (N=44,987 responses, 7,153 caregivers) comparing family conflict, social support, and emotional well-being across dual-parent, single-parent, and multigenerational households during COVID-19.",
    brand: "The Shape of a Household",
    homeNavUrl: "/scrolly",
  },
  theme: {
    accent: "#2E8B8B",
    secondary: "#D9822B",
    paper: "#0B120F",
    paperDark: "#060A08",
    ink: "#F2F4F1",
  },
  hero: {
    label: "Original Research · EDUC 423A, Stanford Graduate School of Education",
    titleHtml: 'The Shape of a <span class="hero-accent">Pandemic Household</span>',
    subtitleHtml:
      "Family conflict, material hardship, and emotional well-being across dual-parent, single-parent, and multigenerational homes",
    authorsHtml: "Greer Bizzell-Hatcher, Emina Garcia &amp; Victoria Varlack &middot; Evidence from the RAPID Survey",
    teaserHtml:
      "Nearly one in five U.S. households now spans multiple generations under one roof. Five years of pandemic-era survey data show that household structure quietly shapes who gets support, who absorbs the shocks — and who doesn't.",
    ctaHref: "#section-hook",
    stats: [
      { target: 44987, label: "Survey Responses" },
      { target: 7153, label: "Caregivers" },
      { target: 5, label: "Years Tracked (2020–2025)" },
      { target: 3, label: "Household Types Compared" },
    ],
  },
  sections: [
    {
      id: "hook",
      navLabel: "The Shift",
      mobileLabel: "The Shift",
      viz: {
        key: "pictogram",
        title: "The Rise of the Multigenerational Household",
        mount: "svg",
        captionHtml:
          "The share of the U.S. population living in a multigenerational household more than doubled in fifty years.",
        props: {
          iconsPerGroup: 50,
          cols: 10,
          groups: [
            { label: "1971", percent: 7, color: "#7E8AB8" },
            { label: "2021", percent: 18, color: "#8B5FBF" },
          ],
        },
      },
    },
    {
      id: "questions",
      navLabel: "The Questions",
      mobileLabel: "Questions",
      viz: {
        key: "bubbles",
        title: "Three Questions About Family Life During COVID",
        mount: "svg",
        captionHtml:
          "The RAPID Survey has tracked households with young children since April 2020 — this analysis draws on responses through March 2025.",
        props: {
          centers: [{ id: "study", label: "RAPID\nSurvey", dx: 0, dy: 10, r: 58, color: "#2E8B8B" }],
          vars: [
            { label: "Q1\nFamily dynamics by\nhousehold structure", cat: "q1", angle: -90, dist: 165, r: 48, color: "#2E8B8B" },
            { label: "Q2\nConflict &\nmaterial hardship", cat: "q2", angle: 35, dist: 165, r: 48, color: "#D9822B" },
            { label: "Q3\nCaregiver emotional\nwell-being", cat: "q3", angle: 155, dist: 165, r: 48, color: "#8B5FBF" },
          ],
          cornerLabels: { media: "RAPID SURVEY, 2020–2025", socioEcon: "44,987 responses · 7,153 caregivers" },
        },
      },
    },
    {
      id: "sample",
      navLabel: "The Sample",
      mobileLabel: "Sample",
      viz: {
        key: "donut",
        title: "Household Types in the Sample",
        mount: "svg",
        captionHtml:
          "Among the 4,494 respondents with a known household type. A further 37% of the full sample had missing household-type data but were still included in descriptive analyses.",
        props: {
          centerValue: "4,494",
          centerLabel: "known household type",
          segments: [
            { label: "Dual\nParent", value: 88, color: "#2E8B8B" },
            { label: "Single\nParent", value: 7.2, color: "#D9822B" },
            { label: "Multi-\ngenerational", value: 4.8, color: "#8B5FBF" },
          ],
        },
      },
    },
    {
      id: "composition",
      navLabel: "Who's in the Home",
      mobileLabel: "Income Gap",
      viz: {
        key: "matrix",
        title: "Income Disparities by Household Type",
        mount: "svg",
        captionHtml:
          "Dual-parent households cluster at the high end of the income spectrum. Multigenerational households split almost evenly between the bottom and top — the widest income range of any household type.",
        props: {
          parties: ["Dual Parent", "Multigenerational", "Single Parent"],
          media: ["≤200% FPL", "≥400% FPL"],
          sigData: {
            "Dual Parent": { "≤200% FPL": null, "≥400% FPL": "79%" },
            Multigenerational: { "≤200% FPL": "41.5%", "≥400% FPL": "40.1%" },
            "Single Parent": { "≤200% FPL": "~33%", "≥400% FPL": "46.7%" },
          },
        },
      },
    },
    {
      id: "conflict",
      navLabel: "Conflict",
      mobileLabel: "Conflict",
      viz: {
        key: "lollipop",
        title: "What's Actually Causing Household Conflict",
        mount: "svg",
        captionHtml: "Stress was the single most cited source of household conflict — more than the next two combined.",
        props: {
          unit: "%",
          xDomain: [0, 40],
          data: [
            { label: "Stress", value: 35, color: "#D9822B" },
            { label: "Unmet Child\nEmotional Needs", value: 19.4, color: "#D9822B" },
            { label: "Social\nIsolation", value: 15, color: "#D9822B" },
          ],
        },
      },
    },
    {
      id: "hardship-conflict",
      navLabel: "Hardship",
      mobileLabel: "Hardship Gap",
      viz: {
        key: "dumbbell",
        title: "Material Hardship Widens the Conflict Gap",
        mount: "svg",
        captionHtml:
          "Across the full sample, the overall gap (1.58 vs. 1.48) was not statistically significant — but for multigenerational and single-parent households, hardship tracked with a meaningfully bigger weekly-conflict gap.",
        props: {
          domain: [0, 2.1],
          fromLabel: "Without hardship",
          toLabel: "With hardship",
          pairs: [
            { label: "Multigenerational", from: 1.39, to: 1.77, color: "#8B5FBF" },
            { label: "Single Parent", from: 1.23, to: 1.54, color: "#D9822B" },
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
        title: "What This Means for Family Policy",
        mount: "svg",
        captionHtml:
          "Single-parent households reported the least social support. Multigenerational households absorbed the most volatility in material hardship and the highest initial emotional distress. Universal family policy misses both.",
        props: {
          centers: [{ id: "wellbeing", label: "Caregiver &\nChild Well-Being", dx: 0, dy: 10, r: 60, color: "#2E8B8B" }],
          vars: [
            { label: "Material\nHardship", cat: "harm", angle: -90, dist: 165, r: 46, color: "#D9822B" },
            { label: "Household\nStructure", cat: "structure", angle: 18, dist: 160, r: 46, color: "#8B5FBF" },
            { label: "Social\nSupport", cat: "protect", angle: 126, dist: 160, r: 46, color: "#2E8B8B" },
            { label: "Time Since\nPandemic Onset", cat: "time", angle: 198, dist: 155, r: 40, color: "#4A6FA5" },
          ],
          cornerLabels: { media: "NO ONE-SIZE-FITS-ALL POLICY", socioEcon: "RAPID Survey, 2020–2025" },
        },
      },
    },
  ],
  footerHtml: `
    <div class="footer-inner">
      <div class="footer-thesis">
        <div class="footer-label">Full Report</div>
        <p><em>Family Dynamics and Household Structure in the COVID-19 Pandemic: Evidence from the RAPID Survey</em></p>
      </div>
      <div class="footer-meta">
        <p><strong>Research by:</strong> Greer Bizzell-Hatcher, Emina Garcia &amp; Victoria Varlack</p>
        <p><strong>Course:</strong> EDUC 423A, Stanford Graduate School of Education &mdash; Dr. Sanne Smith, December 2025</p>
      </div>
      <div class="footer-bottom">
        <p>Key sources: RAPID Survey Project, Stanford Center on Early Childhood &middot; Liu &amp; Fisher, <em>Developmental Cognitive Neuroscience</em> (2022) &middot; Liu et al., <em>Social Science &amp; Medicine</em> (2022) &middot; Cohn et al., Pew Research Center (2022) &middot; Sherbourne &amp; Stewart, RAND (1993)</p>
      </div>
    </div>
  `,
};
