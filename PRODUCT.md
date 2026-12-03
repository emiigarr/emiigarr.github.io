# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

Primary audience: academic gatekeepers — PhD admissions committees, professors/PIs considering Emina for research positions, and fellowship reviewers. Situation: reviewing many candidates, likely skimming quickly, deciding whether to invest more attention in a given applicant.

## Product Purpose

A personal academic portfolio that supports Emina's PhD application process by demonstrating real, evidence-grounded research communication and technical/creative range — while remaining, in her own words, "a personal practice and creative outlet. It has to feel like me." Not a sanitized, generic professional portfolio; authenticity is a functional requirement, not a stylistic preference.

## Positioning

Combines two things rarely paired in one portfolio: rigorous, real-data-grounded research storytelling (interactive data-journalism/"scrollytelling" pieces built from her own graduate coursework — an SEM study, a COVID-era household survey analysis, a spatial-audio learning experiment, an ML early-warning classifier) and playful, technically demanding creative-coding work (webcam/hand-tracking interactive experiments grounded in real physics, chemistry, and music theory, not superficial demos). The unifying thread is a personal, values-driven voice — not generic corporate-portfolio tone — across both halves.

## Operating Context

Static site (Astro), deployed to GitHub Pages at emiigarr.github.io. Primarily visited during PhD application review windows — an admissions committee member browsing between many candidates' materials, likely with limited time per site.

## Capabilities and Constraints

- Sections: Home (short bio), "My Work" (four data-journalism scrollytelling pieces, each sourced from one of Emina's real graduate research papers), "Creative Projects" (webcam/hand-tracking interactive experiments), About (personal narrative — see Brand Commitments).
- Every fact/statistic in a "My Work" piece must trace to the real source paper — nothing fabricated or estimated without being explicitly labeled as an estimate. This has been a hard constraint throughout the site's construction and must stay one.
- The four "My Work" papers are Emina's own graduate coursework, not peer-reviewed publications — future copy must not imply they are published/peer-reviewed.
- Third-party creative assets (3D models, textures, etc.) used in Creative Projects must be properly licensed, with the license terms actually checked (not assumed) and credit given per those terms.
- No backend/server — static site only.
- Creative Projects are camera/webcam-dependent by design (hand-tracking is the core interaction); there is currently no non-camera fallback, a known accessibility limitation of that section.

## Brand Commitments

- Name: Emina Garcia.
- Existing site tagline: "Research, data stories, and creative projects by Emina Garcia."
- Voice: warm, personal, values-driven, direct — never generic/corporate. Rooted in the Okinawan proverb まくとぅそーけーなんくるないさー ("Makutu sōkē nankuru naisa" — "If you earnestly strive and persevere towards your endeavors, everything will work out") and a worldview centered on community, resilience through connection, and being "a bridge" rather than needing to fit one category.
- The About page's personal narrative (Okinawan/Korean/Mexican heritage, family history, Mr. Palmer, "I was a bridge," the closing commitment to education reform) is **fixed content** — confirmed by Emina as preserve-verbatim. Future work may restyle its presentation but must never rewrite, summarize, condense, or alter its wording without her explicitly asking for that.
- Visual identity: the site is explicitly Okinawan-themed, confirmed by Emina directly ("I want my website to be Okinawan theme"), building on Ryukyuan bingata resist-dyeing conventions — indigo, persimmon-red, ochre on a natural cloth ground; flowing, asymmetric nature motifs rather than generic repeat-tile "ethnic pattern" decoration; resist-dyed panel borders carrying real structural weight. Recorded as the direction contract for `home` (`.impeccable/surfaces/home.md`, seed key `76f008aa`). This is her own heritage and her own explicit call, not a decorative theme imposed from outside — future work should research and use authentic bingata visual conventions rather than generic "Asian-inspired" pattern substitutes.

## Evidence on Hand

- Four real research papers from Emina's own graduate coursework (Stanford/UW), each the basis of one "My Work" scrollytelling piece. Course-project papers, not peer-reviewed publications — see constraint above.
- Four Creative Projects (webcam hand-tracking demos): a chemical-bonding simulation grounded in real Lennard-Jones physics, a Pythagoras'-monochord/musical-scale demo grounded in real just-intonation ratios, a Fruit Ninja clone using properly-licensed 3D fruit/bomb models, and an AI-text-tone project currently shown as video-only pending a credential-handling fix.
- No external testimonials, press mentions, case studies, or third-party endorsements exist yet — future work must not invent any.

## Product Principles

1. Real data only. Every research claim in "My Work" traces to an actual source; nothing is fabricated, and estimates are always labeled as estimates.
2. Rigor and play are both genuine. The scholarly seriousness of "My Work" and the playfulness of "Creative Projects" are not a contrast for effect — both halves are equally real craft.
3. Personal voice over generic polish. "It has to feel like me" overrides sanitized-professional-portfolio convention whenever the two conflict.
4. Third-party creative assets are properly licensed and credited — license terms are checked, not assumed.
5. The About page's personal narrative is preserved verbatim; it is evidence and voice, not copy to be optimized.

## Accessibility & Inclusion

No formal accessibility standard has been established for this project yet. Known limitation: Creative Projects require camera/webcam access with no current non-camera alternative (see Capabilities and Constraints).
