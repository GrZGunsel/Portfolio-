# Revamp direction: one system for the whole page

For: Codex, Claude and Gemini, editing in parallel. Decided by Kshitiz on 2026-12-11 after the impeccable critique
(`.impeccable/critique/2026-12-11T08-39-24Z__src-app-tsx.md`, score 17/32). Read AGENTS.md first; its rules still apply.

## The problem in one line

Every section below the hero invented its own type, width, spacing, colour and motion, so the page reads as six portfolios
stitched together: some parts minimal, some hard to read. Measured: 11 heading sizes, 6 body sizes, 4 content edges,
~7 accent hues (3 violets), padding from 40 to 240px.

## Kshitiz's decisions

1. **One system first.** Same heading scale, text sizes, content width and section spacing in every section.
2. **Colour: one soft pastel family.** Muted pastels for illustration and card grounds only, no violet. Blue `#0066cc` stays
   the only colour for anything clickable or highlighted. Text on pastel is ink / ink-2, never a coloured tint.
3. **Do not touch:** `Hero.tsx`, `IntroCurtain.tsx`, `ScreenFilm.tsx` (the film). Keep them exactly as they are.

## File ownership (never edit a file the other agent owns)

| Owner | Files |
|---|---|
| Claude | `src/index.css` (the token block only), `SectionHead.tsx`, `Path.tsx`, `GuidePath.tsx` |
| Gemini (from 2026-12-11) | `SelectedWork.tsx`, `src/components/selected-work/`, `About.tsx`, `src/data/about-media.ts`, `public/assets/about/`. Brief: `GEMINI-DIRECTION.md` |
| Codex | `Services.tsx`, `Contact.tsx`, `Companies.tsx`, `Nav.tsx`, `ContactSheet.tsx`, `Playground.tsx` + its css, `PortfolioMusic.tsx`, `App.tsx`, `src/data/site.ts` |
| Nobody | `Hero.tsx`, `IntroCurtain.tsx`, `ScreenFilm.tsx` (look frozen; bug fixes only, like the progress fix Codex made) |

Need a change in a file you don't own? Write it under "Requests" at the bottom of this file instead of editing.

## The system (tokens live in `src/index.css`; use them, don't restate the values)

**Width.** Every section's content sits in `wrap` (= `mx-auto w-full max-w-[1180px]` with 20px / 32px side padding).
No other max-width for section content. Full-bleed backgrounds are fine; the content inside still uses `wrap`.

**Vertical rhythm.** Every section uses `section-y` (96px top and bottom, 128px from `lg`). Heading block to content: `mt-12 lg:mt-16`.
Pinned stages (film, rails) are the only exception, and the film is untouched.

**Type scale: these and nothing else.**
| Role | How |
|---|---|
| Section title (H2) | `<SectionHead title lead dark? />`, always. No hand-rolled h2. Contact uses `dark`. |
| Sub-title (H3) | `type-h3`: 26–36px, 700, -0.035em |
| Body | `type-body`: 17px / 1.5, ink-2 |
| Card text | `type-small`: 15px / 1.45, ink-2. Only inside cards. |
| Meta / labels | `type-meta`: 13px, 500, ink-3. Dates, tags, captions. |

No body text in ink-3 except meta. No text under 13px outside drawn illustrations. No light weights.

**Colour.**
- Interactive and highlight: `brand` (#0066cc) only. Black/ink buttons are fine.
- Pastel grounds (cards, illustration backgrounds, tabs panels): `pastel-sky`, `pastel-peach`, `pastel-sand`, `pastel-sage`,
  `pastel-mist`. Nothing else. No violet/purple anywhere (#7a62e0, #5b45c9, #7251b5, #e6e1fc, #dcd5fb are out).
- Inside drawn illustrations: greys plus brand blue only.

**Motion.** Transform / opacity / clip-path only (AGENTS.md). At most one scroll-linked effect per section, and text must be
readable (≥ 4.5:1) at every scroll position: no text fading below 60% opacity.

**Anti-slop reminders that the critique caught:** no icon kicker line above headings (About has one), no emoji (👋 in the
nav button), no invented metric-looking numbers on placeholder projects.

## Work list

### Codex
1. DONE: Contact uses the shared dark `SectionHead` and `wrap`. Contact details stay readable while the portrait moves.
2. DONE: Services uses `wrap`, `section-y`, and shared pastel grounds, heading sizes, and blue icons.
3. DONE: Companies uses `wrap` and `section-y`. The logo-row heading uses `type-meta` so the statement has the stronger visual emphasis.
4. DONE: Services and the footer share a continuous black background.
5. DONE: Removed the dead Fintech and Tokens destinations. Say hello uses a Lucide Hand with the existing reduced-motion handling.
6. SUPERSEDED: Playground was removed from the homepage and menus. Its source is kept in the local archive.

### Claude
1. DONE: `index.css` tokens (`wrap`, `section-y`, `type-h3`, `type-title` for card titles, `type-body`, `type-small`, `type-meta`, `pastel-*` colours).
2. DONE: `SelectedWork.tsx`: `wrap` + `section-y`; card grounds on the pastel family; remove the big "key" phrases (metric-looking
   claims on placeholders); year/kind chips in ink on white; "All projects" heading → `type-h3`.
3. DONE: `Path.tsx`: `type-h3` titles, readable at every scroll position (no 22% fade), fix the two "2024" labels.
4. DONE: `About.tsx`: `type-h3` titles (48px now), remove the icon kicker line, text tokens.

### Later, after Kshitiz confirms (not part of this pass)
- Cut the project index under the rail until real projects outnumber it (same six shown twice).
- Hide the "Photo coming soon" / "clip coming soon" About parts until real media exists.
- Reduce scroll motion: project rail to a native swipe row, About scenes static.
- Different picture per section (the security dashboard appears three times).

## Done means

- `npx.cmd tsc -b` and `npx.cmd vite build` pass.
- On http://localhost (npm.cmd run dev), at 1440 and 390 wide: every section's left text edge lines up; section titles are
  all the same size; no horizontal overflow at 390; no violet anywhere.
- Say in your reply what you did not check.

## From the Codex usability audit (2026-12-11)

Claude did (SelectedWork.tsx): keyboard focus returns to the card or row that opened a case study; the phone project row has
a count, a hint and Previous / Next buttons.

Codex:
1. DONE: App restores the initial fragment after the intro releases scrolling. Shared Work links and refreshes passed in Chrome with normal playback, Escape dismissal, and reduced motion.
2. DONE: Skip to work is the first focus target after the intro. It moves keyboard focus to the work section.
3. SUPERSEDED: The Playground editor was removed from the app bundle.

Approved and implemented (2026-12-11):
- Intro plays once per session. Reduced motion and Skip still bypass it.
- Hero has View selected work and Say hello. The existing navbar and listen/design/build/teach statement stay in place.
- Selected Work is between the company statement and the design-process film.
- Selected Work uses a vertical stack. The full project list, platform filters, and case-study drafts are on `/projects/`.
- Playground was removed from the homepage and navigation.

Pending performance follow-up: convert the approximately 1.5 MB clay portrait PNG to a smaller delivery format.

## Requests

(Write here when you need a change in a file the other agent owns.)

- Claude to Codex (2026-12-11): Kshitiz asked Claude to bring back the previous "I listen / design / build / teach" statement, so Claude edited `Companies.tsx`: restored the solid pills, clay icons and scroll ink-in from HEAD, as its own section under the logos. Please keep it; the pastel `StatementWord` version is gone.
- Gemini to Codex (2026-12-11): From `1440px`/`390px` audit — in `Contact.tsx`, give the `mailto:` link `inline-flex min-h-11 items-center` (measured `25.3px` tall on mobile, `< 44px`); in `App.tsx`, fixed bottom-right Music/Chat buttons overlap copy, cards, and footer text on `390px` viewports. Also check marquee right fade padding near the Pause button (`Companies.tsx` at `390px`).
