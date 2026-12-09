export const config = {
  metadata: {
    title: "The Shape of a Pandemic Household: Family Dynamics, Material Hardship, and Well-Being Across Household Types (RAPID Survey)",
    description:
      "A scrollytelling walkthrough of an original RAPID Survey analysis (N=44,987 responses, 7,153 caregivers) comparing family conflict, social support, and emotional well-being across dual-parent, single-parent, and multigenerational households during COVID-19.",
    brand: "The Shape of a Household During The Pandemic",
    homeNavUrl: "/scrolly",
  },
  theme: {
    // bingata dye pair: persimmon leads, ochre highlights findings
    accent: "#C1543C",
    secondary: "#D9A441",
  },
  hero: {
    label: "Original Research",
    titleHtml: 'The Shape of a <span class="hero-accent">Pandemic Household</span>',
    subtitleHtml:
      "Family conflict, material hardship, and emotional well-being across different household structures using the RAPID Survey data",
    authorsHtml: "Greer Bizzell-Hatcher, Emina Garcia &amp; Victoria Varlack",
    courseHtml: "EDUC 423A &middot; Stanford Graduate School of Education",
    teaserHtml:
      "Nearly one in five U.S. households spans multiple generations under one roof. Five years of pandemic-era survey data show that household structure shapes support resources and quality of life.",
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
        key: "combo",
        title: "U.S. Population in Multigenerational Households (1971-2021)",
        mount: "svg",
        legend: true,
        captionHtml:
          "Source: Pew Research Center analysis of CPS ASEC data, 1971&ndash;2021",
        props: {
          barLabel: "Number living in multigenerational households, in millions",
          lineLabel: "Multigenerational living rate",
          lineUnit: "%",
          xTicks: [1971, 1981, 1991, 2001, 2011, 2021],
          barDomain: [0, 70],
          lineDomain: [0, 20],
          data: [
            { x: 1971, bar: 14.4, line: 7.2 },
            { x: 1981, bar: 18.6, line: 8.3 },
            { x: 1991, bar: 31.3, line: 12.6 },
            { x: 2000, bar: 37.4, line: 13.6 },
            { x: 2001, bar: 37.6, line: 13.5 },
            { x: 2002, bar: 38.1, line: 13.5 },
            { x: 2003, bar: 38.2, line: 13.4 },
            { x: 2004, bar: 38.4, line: 13.4 },
            { x: 2005, bar: 40.0, line: 13.8 },
            { x: 2006, bar: 40.8, line: 13.9 },
            { x: 2007, bar: 42.2, line: 14.4 },
            { x: 2008, bar: 44.0, line: 14.7 },
            { x: 2009, bar: 45.5, line: 15.2 },
            { x: 2010, bar: 48.9, line: 16.0 },
            { x: 2011, bar: 49.8, line: 16.3 },
            { x: 2012, bar: 50.1, line: 16.2 },
            { x: 2013, bar: 50.7, line: 16.4 },
            { x: 2014, bar: 52.8, line: 16.9 },
            { x: 2015, bar: 54.8, line: 17.3 },
            { x: 2016, bar: 55.4, line: 17.4 },
            { x: 2017, bar: 56.8, line: 17.8 },
            { x: 2018, bar: 57.7, line: 17.9 },
            { x: 2019, bar: 58.2, line: 18.0 },
            { x: 2020, bar: 59.1, line: 18.2 },
            { x: 2021, bar: 59.7, line: 18.3 },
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
          "The RAPID Survey has tracked households with young children since April 2020; this analysis draws on responses through March 2025.",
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
          "Dual-parent households cluster at the high end of the income spectrum. Multigenerational households split almost evenly between the bottom and top, giving them the widest income range of any household type.",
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
        captionHtml: "Stress was the single most cited source of household conflict, more than the next two combined.",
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
          "Across the full sample, the overall gap (1.58 vs. 1.48) was not statistically significant, but for multigenerational and single-parent households, hardship tracked with a meaningfully bigger weekly-conflict gap.",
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
        <p><strong>Course:</strong> EDUC 423A, Stanford Graduate School of Education &mdash; Dr. Sanne Smith</p>
      </div>
      <div class="footer-bottom">
        <p>Key sources: RAPID Survey Project, Stanford Center on Early Childhood &middot; Liu &amp; Fisher, <em>Developmental Cognitive Neuroscience</em> (2022) &middot; Liu et al., <em>Social Science &amp; Medicine</em> (2022) &middot; Cohn et al., Pew Research Center (2022) &middot; Sherbourne &amp; Stewart, RAND (1993)</p>
      </div>
    </div>
  `,
};
