export const config = {
  metadata: {
    title: "Clinical Mind AI: Can Early Interaction Traces Predict Struggling Medical Students?",
    description:
      "A scrollytelling walkthrough of an original learning-analytics study (N=246 medical students) testing whether early interaction traces in an AI clinical-simulation platform can flag students at risk of low performance before the final case.",
    brand: "Clinical Mind AI",
    homeNavUrl: "/scrolly",
  },
  theme: {
    // bingata dye pair: indigo leads, ochre highlights findings
    accent: "#1D3E5C",
    secondary: "#D9A441",
  },
  hero: {
    label: "Original Research",
    titleHtml: 'Early-Warning Classifier for Actionable Instructor-Facing Insights',
    authorsHtml: "Marcos Rojas &amp; Emina Garcia",
    courseHtml: "EDUC 423B: Introduction to Education Data Science: Data Analysis &middot; Stanford Graduate School of Education",
    subtitleHtml:
      "Predicting low performance on a final clinical case from early interaction traces in an AI-simulated patient platform",
    teaserHtml:
      "Instructors in clinical education are stretched thin, and struggling students often surface only after it's too late to help. This study asks how early a simple classifier could have raised the flag and which signals provide the strongest predictive value.",
    ctaHref: "#section-hook",
    stats: [
      { target: 246, label: "Enrolled Students" },
      { target: 8, label: "Sequential Clinical Cases" },
      { target: 4, label: "Early-Warning Windows Tested" },
      { target: 21, unit: "%", label: "Classified as Low Performers" },
    ],
  },
  sections: [
    {
      id: "hook",
      navLabel: "The Problem",
      mobileLabel: "The Problem",
      viz: {
        key: "bubbles",
        title: "The Instructional Bottleneck",
        mount: "svg",
        captionHtml:
          "Instructors are asked to make timely judgments about learners in settings that make sustained observation difficult, and most learning dashboards only describe the past; they don't flag what's coming.",
        props: {
          centers: [{ id: "support", label: "Instructor\nDecision Support", dx: 0, dy: 10, r: 60, color: "#2F6F9F" }],
          vars: [
            { label: "Limited\nInstructor Time", cat: "constraint", angle: -90, dist: 165, r: 46, color: "#C2472D" },
            { label: "Descriptive-Only\nDashboards", cat: "constraint", angle: 18, dist: 160, r: 46, color: "#C2472D" },
            { label: "Rich Interaction\nTrace Data", cat: "opportunity", angle: 126, dist: 160, r: 46, color: "#2F6F9F" },
            { label: "Need for\nInterpretability", cat: "opportunity", angle: 198, dist: 158, r: 44, color: "#2F6F9F" },
          ],
          cornerLabels: { media: "THE GAP", socioEcon: "Bojic et al. 2023 · Herodotou et al. 2021" },
        },
      },
    },
    {
      id: "platform",
      navLabel: "The Platform",
      mobileLabel: "The Data",
      viz: {
        key: "gauge",
        title: "Defining \"At Risk\"",
        mount: "svg",
        captionHtml:
          "Of 231 students with an observed final-case score, those in the bottom 20% (n=49) were classified as low performers, the outcome the model was built to predict.",
        props: {
          count: 49,
          total: 231,
          subLabel: "of 231 students scored in the bottom 20%",
          color: "#C2472D",
          leftNote: { value: "49", label: "Low Performers", color: "#C2472D" },
          rightNote: { value: "182", label: "Not Low Performers", color: "#2F6F9F" },
        },
      },
    },
    {
      id: "models",
      navLabel: "The Models",
      mobileLabel: "Model Race",
      viz: {
        key: "timeline",
        title: "Balanced Accuracy Across Early-Warning Windows",
        mount: "svg",
        legend: true,
        captionHtml:
          "Logistic regression peaked highest after Case 4, but Naive Bayes climbed more steadily across every window, the more trustworthy trajectory for a model instructors would actually rely on over a semester.",
        props: {
          xKey: "window",
          unit: "",
          yDomain: [0.35, 0.75],
          xTickPrefix: "After Case ",
          series: [
            { key: "logistic", label: "Logistic Regression", shortLabel: "Logistic", color: "#C2472D" },
            { key: "naiveBayes", label: "Naive Bayes", shortLabel: "Naive B.", color: "#2F6F9F" },
            { key: "tree", label: "Decision Tree", shortLabel: "Tree", color: "#7E8AB8" },
          ],
          data: [
            { window: 1, logistic: 0.556, naiveBayes: 0.5, tree: 0.5 },
            { window: 2, logistic: 0.639, naiveBayes: 0.569, tree: 0.5 },
            { window: 3, logistic: 0.403, naiveBayes: 0.611, tree: 0.514 },
            { window: 4, logistic: 0.694, naiveBayes: 0.639, tree: 0.5 },
          ],
        },
      },
    },
    {
      id: "preferred-model",
      navLabel: "The Chosen Model",
      mobileLabel: "Best Model",
      viz: {
        key: "radar",
        title: "The Preferred Model: Naive Bayes After Case 4",
        mount: "svg",
        captionHtml:
          "A precision of 0.30 means this model is useful for narrowing instructor attention, but not precise enough to justify high-stakes action on its own.",
        props: {
          domain: [0, 0.8],
          color: "#2F6F9F",
          highlightKey: "precision",
          highlightColor: "#C2472D",
          axes: [
            { key: "balancedAccuracy", label: "Balanced\nAccuracy" },
            { key: "accuracy", label: "Accuracy" },
            { key: "sensitivity", label: "Sensitivity" },
            { key: "specificity", label: "Specificity" },
            { key: "precision", label: "Precision" },
          ],
          data: {
            balancedAccuracy: 0.639,
            accuracy: 0.622,
            sensitivity: 0.667,
            specificity: 0.611,
            precision: 0.3,
          },
        },
      },
    },
    {
      id: "predictors",
      navLabel: "The Signals",
      mobileLabel: "Top Signals",
      viz: {
        key: "lollipop",
        title: "Which Signals Mattered Most?",
        mount: "svg",
        captionHtml:
          "Three of the five most important predictors were conversational engagement measures, not scores: how students talked to the simulated patient mattered as much as how well they scored.",
        props: {
          unit: "",
          xDomain: [0, 0.07],
          data: [
            { label: "Mean\nmessages", value: 0.0592, displayValue: ".059", color: "#2F6F9F" },
            { label: "Total\nmessages", value: 0.0531, displayValue: ".053", color: "#2F6F9F" },
            { label: "Mean\nscore", value: 0.0487, displayValue: ".049", color: "#C2472D" },
            { label: "Total conversation\nseconds", value: 0.0337, displayValue: ".034", color: "#2F6F9F" },
            { label: "Mean conversation\nseconds", value: 0.0291, displayValue: ".029", color: "#2F6F9F" },
          ],
        },
      },
    },
    {
      id: "clusters",
      navLabel: "The Behavior Patterns",
      mobileLabel: "Who Skips",
      viz: {
        key: "pictogram",
        title: "Case-Skipping Was the Strongest Warning Sign",
        mount: "svg",
        captionHtml:
          "Students who completed Cases 1 and 2 but then skipped Case 3 were more than twice as likely to end up at risk as students who consistently attempted every case.",
        props: {
          iconsPerGroup: 20,
          cols: 5,
          groups: [
            { label: "Skipped Case 3\n(after finishing 1 & 2)", percent: 24.6, color: "#C2472D" },
            { label: "Consistent Performers\n(attempted every case)", percent: 11.4, color: "#2F6F9F" },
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
        title: "Screening Tool, Not Autopilot",
        mount: "svg",
        captionHtml:
          "The model's real value is in triage: pointing instructors toward the roughly 1 in 5 students worth a closer look, early enough to still matter.",
        props: {
          centers: [{ id: "verdict", label: "Decision Support,\nNot Automation", dx: 0, dy: 10, r: 62, color: "#2F6F9F" }],
          vars: [
            { label: "Case 3 =\nEfficient Checkpoint", cat: "finding", angle: -90, dist: 165, r: 46, color: "#2F6F9F" },
            { label: "44% Flagged,\nOnly 30% Precision", cat: "caveat", angle: 18, dist: 160, r: 46, color: "#C2472D" },
            { label: "Needs External\nValidation", cat: "next", angle: 126, dist: 160, r: 44, color: "#7E8AB8" },
            { label: "Screen, Don't\nReplace Judgment", cat: "finding", angle: 198, dist: 158, r: 44, color: "#2F6F9F" },
          ],
          cornerLabels: { media: "THE VERDICT", socioEcon: "Herodotou et al. 2020, 2021" },
        },
      },
    },
  ],
  footerHtml: `
    <div class="footer-inner">
      <div class="footer-thesis">
        <div class="footer-label">Full Report</div>
        <p><em>Actionable Instructor-Facing Learning Analytics in Clinical Mind AI: Interpretable Insights from Clinical Reasoning Simulations</em></p>
      </div>
      <div class="footer-meta">
        <p><strong>Research by:</strong> Marcos Rojas &amp; Emina Garcia</p>
        <p><strong>Course:</strong> EDUC 423B, Stanford Graduate School of Education</p>
        <p><strong>Code:</strong> github.com/emiigarr/423B_Project</p>
      </div>
      <div class="footer-bottom">
        <p>Key sources: Bojic et al., <em>JMIR</em> (2023) &middot; Herodotou et al., <em>Computers &amp; Education</em> (2021) &middot; Domingos &amp; Pazzani, <em>Machine Learning</em> (1997) &middot; Saqr &amp; López-Pernas, <em>Computers &amp; Education</em> (2021) &middot; Hilliger et al. (2020)</p>
      </div>
    </div>
  `,
};
