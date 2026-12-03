---
name: Emina Garcia — Portfolio
description: Bingata Dawn — indigo, persimmon, and ochre dye colors painted onto a light cloth ground, carried as real interface structure.
colors:
  indigo-dye: "#1D3E5C"
  indigo-dye-soft: "#3D5A78"
  indigo-dye-muted: "rgba(29, 62, 92, 0.62)"
  persimmon-dye: "#C1543C"
  persimmon-dye-deep: "#9C4230"
  ochre-dye: "#D9A441"
  ochre-dye-deep: "#A97B28"
  cloth-ground: "#F3EAD8"
  cloth-deep: "#E8DCC0"
  cloth-line: "rgba(29, 62, 92, 0.16)"
typography:
  display:
    fontFamily: "Fraunces, Georgia, serif"
    fontSize: "clamp(2.2rem, 6vw, 3rem)"
    fontWeight: 600
    lineHeight: 1.15
    letterSpacing: "-0.01em"
  displayLarge:
    fontFamily: "Fraunces, Georgia, serif"
    fontSize: "clamp(3.5rem, 10vw, 5rem)"
    fontWeight: 600
    lineHeight: 1.0
    letterSpacing: "-0.02em"
  body:
    fontFamily: "Inter, system-ui, sans-serif"
    fontSize: "19px"
    fontWeight: 400
    lineHeight: 1.65
  bodySerif:
    fontFamily: "Fraunces, Georgia, serif"
    fontSize: "1.025rem"
    fontWeight: 400
    lineHeight: 1.8
  label:
    fontFamily: "Inter, system-ui, sans-serif"
    fontSize: "0.8rem"
    fontWeight: 700
    letterSpacing: "0.1em"
rounded:
  none: "0px"
  sm: "3px"
  md: "8px"
  lg: "16px"
  full: "9999px"
spacing:
  xs: "8px"
  sm: "16px"
  md: "24px"
  lg: "40px"
components:
  dye-panel:
    backgroundColor: "{colors.cloth-ground}"
    textColor: "{colors.indigo-dye}"
    rounded: "{rounded.none}"
    padding: "clamp(1.75rem, 4vw, 3.5rem)"
  project-card:
    backgroundColor: "{colors.cloth-ground}"
    textColor: "{colors.indigo-dye}"
    rounded: "{rounded.none}"
    padding: "30px"
  button-cta:
    backgroundColor: "transparent"
    textColor: "{colors.persimmon-dye}"
    rounded: "{rounded.full}"
    size: "52px"
  button-cta-hover:
    backgroundColor: "{colors.persimmon-dye}"
    textColor: "{colors.cloth-ground}"
  nav-dot:
    backgroundColor: "{colors.indigo-dye}"
    rounded: "{rounded.full}"
    width: "8px"
    height: "8px"
  nav-dot-active:
    backgroundColor: "{colors.persimmon-dye}"
---

# Design System: Emina Garcia — Portfolio

## Overview

**Creative North Star: "Bingata Dawn"**

Bingata is Ryukyuan (Okinawan) resist-dyeing: vivid color painted onto a light, undyed cloth ground, never a dark field with color glowing on top of it. This system takes that literally as interface structure, not as surface decoration bolted onto an otherwise generic layout. The page itself is the cloth: a warm, pale ground carries dense indigo ink text, and only two accent dyes, persimmon and ochre, are allowed to interrupt it, and only in specific, repeated places. A recurring two-bar crosshair mark, borrowed from real hand-block print registration marks, stands in for the resist-dyed panel border wherever content needs a frame. Nothing here is a generic "Asian-inspired" pattern substitute; the palette, the panel border, and the corner mark are the direction's real, load-bearing vocabulary, confirmed by Emina directly as her own heritage rather than a decorative theme.

The voice is restrained and confident: color is spent deliberately across the whole system rather than repeated for its own sake, and the two content halves it serves, rigorous research storytelling in "My Work" and playful technical creative-coding, are both treated as equally real craft, never a generic-corporate-portfolio contrast. Typography carries one consistent hierarchy everywhere: Fraunces for every heading, from the smallest `h5` to My Work's full-viewport hero titles, and Inter for everything read at body density, running text, chart labels, and interface chrome alike.

**Key Characteristics:**
- One committed light "cloth ground" world — no dark-mode variant, no light/dark toggle.
- Three dye colors only: indigo (ink), persimmon (primary accent), ochre (secondary accent).
- A crosshair registration mark, not a border-left/border-right accent, is the only accepted corner treatment.
- Sharp, unrounded corners on structural containers; roundness is reserved for circular interactive marks and My Work's chart-panel chrome.
- Flat at rest; neutral, ink-tinted shadow only as a response to hover or scroll.

## Colors

Four roles, deliberately few: one ink, two accents used sparingly, and a warm neutral ground. Nothing outside this set.

### Primary
- **Indigo Dye** (#1D3E5C): the system's only ink color. Every heading, every paragraph of body text, every structural border (dye-panel, project-card, header rule) reads in this one color. There is no separate gray for secondary text; softer emphasis comes from `indigo-dye-soft` (#3D5A78) and `indigo-dye-muted` (rgba(29, 62, 92, 0.62)), both derived from the same hue rather than a neutral gray.

### Secondary
- **Persimmon Dye** (#C1543C): the primary interactive accent. Links, the hero CTA circle, the active nav-dot, the active header-link underline, and the `.hero-accent` emphasis color all read in persimmon. `persimmon-dye-deep` (#9C4230) is its hover/pressed state.

### Tertiary
- **Ochre Dye** (#D9A441): a secondary accent reserved for marks and rotation, never for running text or links. It appears as the second registration-mark color on `.dye-panel`, as one step in the project-card corner-mark rotation, and as the alternate lead color in My Work's per-story dye pairings. `ochre-dye-deep` (#A97B28) is its paired darker step.

### Neutral
- **Cloth Ground** (#F3EAD8): the site's primary surface — a warm, pale, undyed cloth tone, not white and not a dark field. This is the background almost everywhere.
- **Cloth Deep** (#E8DCC0): a slightly deeper step of the same cloth, used for subtle surface separation (inline `code`, My Work's sticky viz panel, hero-stats strip) without introducing a second hue.
- **Cloth Line** (rgba(29, 62, 92, 0.16)): hairline dividers (`hr`, footer rule) — an indigo-tinted line, not neutral gray.

### Named Rules
**The Ochre Reserve Rule.** Ochre never carries running text or a link color; it only ever appears in registration marks, accent pairings, and rotation. Indigo and persimmon are the only two colors a reader actually reads text in.

**The One Ink Rule.** There is exactly one text/heading color (indigo) and exactly one accent color for interactive elements (persimmon) anywhere prose or navigation appears. A new component reaches for `indigo-dye-soft` or `indigo-dye-muted` for de-emphasis, never a new gray.

## Typography

**Display Font:** Fraunces (with Georgia, serif fallback)
**Body Font:** Inter (with system-ui, sans-serif fallback)

**Character:** Fraunces carries the editorial, hand-drawn "brush" voice for every heading on the site, including My Work's full-viewport hero titles and its in-body section headings, while Inter is the scholarly workhorse for running body copy, navigation, chart typography, and uppercase interface labels. One heading face, one body face, no exceptions by section.

### Hierarchy
- **Display** (600, clamp(2.2rem, 6vw, 3rem), 1.15 line-height): site-wide `h1`–`h6`, dye-panel titles, project-card titles, footer report titles.
- **Display Large** (600, clamp(3.5rem, 10vw, 5rem), 1.0 line-height): My Work hero titles — the same Fraunces display face as every other heading, scaled up for a full-viewport hero.
- **Body** (400, 19px / 17px at ≤720px, 1.65 line-height): running paragraph text site-wide.
- **Body Serif** (400, 1.025rem, 1.8 line-height, italic): My Work hero teaser copy and byline text, and blockquote body copy — the editorial voice inside an otherwise sans-driven data page.
- **Label** (700, 0.8rem, 0.1em letter-spacing, uppercase): nav logo, viz-panel titles, hero eyebrow label, chart legends — all-caps interface chrome, always Inter.

### Named Rules
**The No-Kicker Rule.** No small label sits above a heading as a decorative eyebrow. Uppercase labels (Label scale) appear only as real interface chrome — nav, chart titles, legends — never as headline decoration.

**The One Heading Face Rule.** Every heading on the site, `h1`–`h6` and My Work's hero titles alike, sets in Fraunces. No section gets its own display face; a section that needs a different register scales the same Display token up or down rather than swapping families.

## Layout

The marginal-content pages (Home, About, Creative Projects intro, blog-style prose) run a narrow 720px reading column, centered, with 3em vertical / clamp horizontal padding, dropping to 1em padding under 720px. Creative Projects' grid widens to a 1160px container: a 3-column project grid at desktop, collapsing to 2 columns under 900px and 1 column under 600px, with a consistent 28px gap.

My Work breaks from the narrow-column model entirely: a full-bleed, scroll-driven two-column "sidecar" layout inside a 1440px-max wrapper — a 40%-width text column that scroll-snaps section by section, beside a 60%-width visualization column pinned with `position: sticky` at `height: 100vh`. This is the one place layout genuinely diverges from the rest of the site, matching its different job (a read-while-you-scroll data narrative rather than a page you skim).

## Elevation & Depth

The system is flat at rest. No surface carries an ambient shadow simply for sitting on the page. A soft, always neutral, ink-tinted shadow (never a colored or chromatic glow) appears only as a direct response to interaction: a project card lifts and gains a shadow on hover, and the My Work navigation bar gains a shadow only once the page has scrolled past the hero.

### Shadow Vocabulary
- **sm** (`0 2px 8px rgba(29, 41, 51, 0.06)`): nav-dot tooltips, scrolled nav bar.
- **md** (`0 8px 32px rgba(29, 41, 51, 0.10)`): reserved for larger lifted surfaces (currently unused at rest; available for future modal/overlay work).
- **lg** (`0 24px 64px rgba(29, 41, 51, 0.14)`): reserved for the largest lifted surfaces.
- **hover-lift** (`0 10px 28px rgba(29, 41, 51, 0.12)`): project-card hover state.

### Named Rules
**The Flat-By-Default Rule.** Surfaces sit flat at rest with no ambient shadow. A shadow appears only as a response to hover or scroll state, and it is always neutral (ink-tinted black), never a colored glow.

## Shapes

Structural containers keep sharp, unrounded corners: the dye-panel, project cards, and the header all read as cut cloth rather than soft corporate cards. Roundness is spent only on two things: fully circular interactive marks (the 52px hero CTA button, the 8px nav dots) and My Work's chart-panel chrome, which runs a softer 8px/16px radius (`--radius` / `--radius-lg`) to read as distinct "instrument panel" surfaces rather than cloth panels. Inline `code` gets a minimal 3px radius; nothing else does.

The system's one recurring signature shape is the **registration mark**: a two-bar crosshair (13px × 2px and 2px × 13px bars layered via CSS gradients, not a border) sitting at one or two corners of a framed element — `.dye-panel` uses persimmon at the top-left corner and ochre at the bottom-right; `.project-card` uses a single mark in a color rotated from the three-dye set per card index.

### Named Rules
**The Registration Mark Rule.** A framed element's corner treatment is always the two-bar crosshair mark built from layered CSS gradients, never a `border-left`/`border-right` accent bar. The mark is a printing registration cue borrowed from real hand-block dye printing, not a decorative highlight.

**The Cloth-Panel Rule.** Structural containers (dye-panels, project cards, the header) keep sharp corners. Radius is reserved for circular marks and My Work's chart-panel chrome — it never appears on a cloth panel.

## Components

Every interactive element is structural and reserved: the border and the registration mark carry the visual weight, not fills, gradients, or heavy shadow.

### Buttons
- **Shape:** the one primary button-like element is the hero CTA — a 52px circle (`rounded: full`), 1.5px persimmon border, transparent at rest.
- **Primary:** transparent background, persimmon icon/text, 1.5px persimmon border.
- **Hover:** background fills solid persimmon, icon/text flips to cloth ground, 2px upward translate.
- **Ghost (header nav links):** no border or fill at rest; the active state is marked by a short 2.5px persimmon underline mark, not a full border-bottom.

### Cards / Containers
- **Corner Style:** sharp, unrounded (`rounded: none`).
- **Background:** cloth ground.
- **Border:** 1.5px solid indigo.
- **Signature mark:** a single crosshair registration mark at the top-left corner, color rotated from the three-dye set by card index.
- **Shadow Strategy:** flat at rest; `hover-lift` shadow plus a 3px upward translate on hover (interactive cards only).
- **Internal Padding:** 30px.

### The Dye Panel (signature component)
The direction's structural signature, used for the Home hero intro, About's title block, and any other content that needs a "framed" treatment: a 1.5px solid indigo border around a cloth-ground background, with two registration marks (persimmon at top-left, ochre at bottom-right) standing in for a resist-dyed panel edge. Content inside sits as the "undyed reserve" at full legibility — the frame carries the color, not the content.

### Navigation
- **Header:** cloth background, 1.5px indigo bottom border, no shadow. Links run in indigo-soft at rest; the active link is bold indigo with a short persimmon underline mark.
- **My Work nav:** transparent over the hero, gaining a translucent cloth-deep background + blur + `shadow-sm` once scrolled. Section markers are 8px indigo-muted dots that scale and fill persimmon when active, with a cloth-deep tooltip label on hover.
- **Mobile:** the primary nav collapses padding and font size at ≤640px; My Work's mobile tab bar swaps the sticky viz column for a horizontally scrollable tab strip.

## Do's and Don'ts

### Do:
- **Do** keep indigo (#1D3E5C) as the single body-text and heading ink color everywhere; use `indigo-dye-soft` or `indigo-dye-muted` for de-emphasis, never a new gray.
- **Do** build any new "framed" content block as a `.dye-panel`: 1.5px indigo border, cloth-ground background, persimmon + ochre crosshair marks at opposite corners.
- **Do** reserve ochre for accent marks and rotation only — never as running text or a link color.
- **Do** let each My Work story reassign which two of the three dye colors lead (`accent`/`secondary`) — never introduce a fourth hue into a story.
- **Do** keep shadows neutral and ink-tinted (`rgba(29, 41, 51, …)`), appearing only in response to hover or scroll.
- **Do** set every heading, including My Work's hero titles and in-body section headings, in Fraunces — scale the Display token up for a bigger moment rather than switching to Inter.

### Don't:
- **Don't** add gradient text or gradient-clipped headings — resolved once already at `.hero-accent`, which reads in plain persimmon + weight instead.
- **Don't** add a colored `border-left`/`border-right` "side-tab" accent to any card or callout — the crosshair registration mark is the only accepted corner treatment; a detector pass already caught and removed this once.
- **Don't** reintroduce a dark-theme variant or a light/dark toggle — this is one committed light "cloth ground" world; the old toggle was removed from My Work for this reason.
- **Don't** round the corners of structural panels (dye-panel, project-card, header) — sharp corners are the norm; radius is reserved for circular marks and My Work's chart-panel chrome.
- **Don't** place a kicker/eyebrow label above a heading — uppercase labels only appear as real interface chrome (nav, chart titles), never as headline decoration.
