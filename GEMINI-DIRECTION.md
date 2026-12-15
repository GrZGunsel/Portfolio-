# Gemini: design direction for the portfolio

For: Gemini, joining Claude and Codex on Kshitiz's portfolio (2026-12-11). Read `AGENTS.md`, then `REVAMP-DIRECTION.md`
(the shared design system and who owns which file), then this file.

## Your job: revamp Selected work and About me

Kshitiz gave you these files (2026-12-11, see the ownership table in `REVAMP-DIRECTION.md`):
`SelectedWork.tsx`, `src/components/selected-work/`, `About.tsx`, `src/data/about-media.ts`, `public/assets/about/`.
Edit only these. For any change outside them (`App.tsx`, `index.css`, nav links, `site.ts`), write a request under
"Requests" in `REVAMP-DIRECTION.md`.

1. Run the site (`npm.cmd run dev`) and look at both sections at **1440px and 390px wide**, as a recruiter or client would
   with about 30 seconds.
2. Before coding, write your plan in `GEMINI-REVIEW.md`: what's wrong now, the **one** idea each section will be built on,
   and what you will remove.
3. Build it. Keep what must survive (listed below).
4. Done means: `npx.cmd tsc -b` and `npx.cmd vite build` pass, there's no horizontal overflow at 390px, reduced motion works,
   and you checked both widths in a browser.

**Must survive in Selected work:**
- The six projects stay labelled as samples or redrawn illustrations (NDA).
- Opening a case study still works, and keyboard focus returns to the card that opened it.
- The full list stays on `/projects/`.
- Don't introduce invented metrics.

**Must survive in About me:**
- `id="photography"`, because the nav's Travel link points at it.
- His own photos in `public/assets/about/` (5 in the gallery, plus the suit portrait).
- Only verified facts.
- The five family and baby photos he sent stay unpublished until he says yes.
- No location captions unless he gives them.
- He rejected a bento of five scenes as "too many content at once". Don't bring back the Figma or VS Code scenes.

Load the design skills listed in `AGENTS.md` (in `C:/Users/Lenevo/.claude/skills/<skill>/SKILL.md`) before you judge or
design: at least `impeccable`, `emil-design-eng` and `web-design-guidelines`.

## What "better" means for Kshitiz

These come from his own feedback, in his words where possible. They outrank general design taste.

- **"Things Apple would give."** Calm, confident and spacious. One idea per block, big type, real photos. Remove before you add.
- **Minimal, but never plain.** He called a quiet two-column card grid boring. Every section needs **one** strong idea, not zero
  and not five.
- **Not loud.** He rejected tilted coloured pills, heavy bold wordmarks, thick borders and full-bleed bold rows.
  The one exception is the listen / design / build / teach statement with solid colour pills. He asked for it back, so keep it.
- **Too much at once fails.** He rejected a bento grid in About because five things on screen at once did not help visitors
  know him. Ask of every block: does this help someone know Kshitiz or trust his work?
- **Honest.** Most of his client work is under NDA. Never invent projects, clients, metrics, dates or quotes. Redrawn
  illustrations must be labelled as redrawn. Unconfirmed facts stay out of the UI.

## The system you must keep (details in REVAMP-DIRECTION.md and src/index.css)

- Content width: `wrap` (1180px). Section spacing: `section-y`. Section titles: always `<SectionHead />`.
- Text: `type-h3`, `type-title`, `type-body`, `type-small`, `type-meta`. No other sizes outside drawn illustrations.
- Colour: blue `#0066cc` **only** for things you can click. Card and illustration grounds use the five `pastel-*` colours.
  No violet or purple.
- Corners: squircles. A global rule applies `corner-shape: squircle` to every `rounded-*` except `rounded-full`.
  Nested corners: inner radius = outer radius − padding.
- Motion: animate only transform, opacity and clip-path. Use native scroll, no scroll-jacking. At most one scroll-linked effect
  per section. Text never fades below 60% opacity. Every effect respects `prefers-reduced-motion`.
- Bans: kicker or eyebrow lines above headings, gradient text, glow blobs, emoji icons, nested cards.

## Page order today

Intro (TV) → Hero → Companies (logos + statement) → Selected work → Film ("How I make a screen better") → About → Experience
("The path so far") → Services ("Ways we can work together.", dark) → Contact (dark).

The homepage hero and design-process film remain outside this brief. The December 15 intro review below covers the intro separately.

## Where we think it can still get better (check these first, then add your own)

1. **Rhythm across the whole page.** Each section is fine on its own, but check the page as one piece. Do light and dark
   grounds alternate with intent? Do several scroll-driven effects in a row tire the visitor? Is there a calm breath between
   loud moments (the statement, the film)?
2. **Repeated visuals.** The same security-dashboard illustration appears in Selected work and in the film. Propose a
   different picture per section, using what Kshitiz has supplied, not invented screens.
3. **Selected work.** These are six *sample* products, honestly labelled. Check that a visitor understands this within
   seconds, and that the cards make you want to open one. The full list lives on `/projects/`.
4. **About + Experience** (just rebuilt by Claude in the calm Apple direction). About: portrait with a first-person story,
   then a "Shot on the road." photo gallery, then a facts row. Experience: a hairline list. Check them for warmth.
   Is anything now too quiet? Does Experience need one strong idea without getting louder?
5. **Services and Contact.** Is the dark ending earned? Is the call to action obvious, and does it say what happens next?
6. **Phone.** Nobody has tested on a real phone yet. Look at touch targets (44px minimum), the horizontal photo gallery,
   sticky elements and `100svh` / `100dvh` use.
7. **Performance.** The clay portrait PNG is about 1.5 MB. Propose a smaller format; no converter is installed, and new
   dependencies need Kshitiz's OK.

## Content still missing (don't fill these in; flag where they would help)

- Real project names and details.
- Gaming clips (Apex Legends, Valorant).
- Whether the 2022–2024 role was at Dry Ice Solution.
- Lecturer and university dates.
- Captions for his travel photos. Never guess a place.

## How to report

End every review or build reply with what you did **not** check. When you propose a change, name the file, its owner and the
one idea it serves.

## December 15 intro direction

Kshitiz asked for a keynote-style introduction that feels more polished. Review `src/components/IntroCurtain.tsx` and
`src/components/IntroScene3D.tsx` with whoever is editing the intro before implementing this pass. The sequence should introduce
Kshitiz, show one specific design decision, then carry the same portrait into the homepage.

### What the current intro does in Chrome

- At 390 × 844, the sequence took about 11 seconds including the handoff. The opener types a generic line, the next card says
  “Meet Kshitiz,” and the full name and verified role only appear on the final portrait.
- The project window was cropped on both sides on mobile. The caption in the bottom-right overlapped Skip. The pipeline
  stacked its two columns vertically while the shader kept its left/right seam through the copy.
- In the dark bracket beat, the phrase had already collapsed by the 8.1-second capture. The final portrait was the clearest
  frame and is the starting point for the next version.
- In a desktop retry, the portrait appeared on the right before the centered hero took over. Give the portrait a dedicated
  centered layer so an exiting act cannot change its horizontal position or the rectangle measured for the handoff.
- The current Vite build emits about 536 kB minified for the lazy 3D scene, about 135 kB gzipped. Chrome's software-rendered
  desktop run stalled while capturing frames. Treat actual hardware frame pacing as a separate check.

### Make three beats on one light studio canvas

1. **0–1.6 seconds · Introduce Kshitiz.** Lead with the existing clay portrait, full name, and “Senior UI/UX Designer &
   Lecturer” above the fold. Let the portrait settle once. Keep the name and role readable from the opening frame.
2. **1.6–4.4 seconds · Demonstrate one decision.** Reuse the illustrative `DesignSample` in
   `git show HEAD:src/components/IntroCurtain.tsx`, which matches `PLAN.md`. Show income evidence and risk checks moving
   into a clear “Ready for review” state. Label it “Illustrative loan review.” Fit the entire specimen in the 390px frame
   and keep it above the controls. One clear change is the proof.
3. **4.4–6 seconds · Hand off to the homepage.** Carry the same clay portrait into `#hero-portrait` and fade the editorial
   layer into the existing hero canvas. Keep the avatar's shared transition if it lands cleanly. The home page should be
   usable by about six seconds.

Remove the generic typed opener, collaborator cursors, orbiting gallery, split pipeline, and bracket collapse from the timed
sequence. Keep the title steady and use transform and opacity on the active visual. Give Skip and sound fixed, safe-area
positions and preserve Escape, reduced-motion bypass, and the current session behavior. Keep sound off by default.
The complete story should render in DOM/CSS with the existing portrait and project asset. Any optional WebGL accent should
stay off the critical path, and the intro should retain readable contrast and finish on time if WebGL is unavailable.

Before handing it back, record fresh playthroughs at 1440 × 900 and 390 × 844. Check that the full name is visible at the
start, that the specimen and captions sit clear of the controls, and that the portrait lands without a flash or jump.
Check Skip during each beat, Escape, reduced motion, and Chrome with WebGL unavailable. Run `npx.cmd tsc -b` and
`npx.cmd vite build`. Use the existing dependencies.
