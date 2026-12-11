# Gemini Design Review & Revamp Plan

**Reviewed at:** `1440×900` (desktop) and `390×844` (mobile) on `http://localhost:5173/`  
**Skills applied:** `impeccable`, `emil-design-eng`, `web-design-guidelines`  
**Gemini-owned files:** `SelectedWork.tsx`, `src/components/selected-work/`, `About.tsx`, `src/data/about-media.ts`, `public/assets/about/`

---

## Audit Snapshot (1440px & 390px)

- **Horizontal overflow:** `html`, `body`, and `main` measured `1440px` at desktop and `390px` on mobile (only horizontal `"Photos by Kshitiz"` slides extend inside their scroll container).
- **Heading consistency:** Every `<SectionHead />` `<h2>` aligned on the shared left rail (`x = 162px` at `1440px`, `x = 20px` at `390px`) and shared the exact `76px` desktop / `40px` mobile scale.
- **Console errors:** `0` across both viewports.
- **Touch targets `< 44px` on `390px`:** `1` (`mailto:kshitizmoktan98@gmail.com` link in `Contact.tsx` measured `25.3px` tall).

---

## Top 5 Changes (Ranked by Recruiter / Client Impact)

1. **Selected Work (`SelectedWork.tsx`, `ProjectMockups.tsx` — Gemini):** Add a 1-click inline `Before / After` preview toggle directly on the two wide anchor features (`Kosh Lending` and `Saathi HR`) and fix `KoshLendingAfter`'s mobile layout + redundant outer inset so every mockup reads with zero clipping at `390px` and clearly labels `Sample · …` up front. A visitor spending 30 seconds sees UX thinking in action without even opening a sheet.
2. **About Me (`About.tsx` — Gemini):** Replace non-clickable blue (`text-brand`) icons with `text-ink-3` (preserving `#0066cc` strictly for interactive targets), eliminate duplicate copy between the 4 craft pillars and the bottom facts row, let the second road photo peek cleanly on `390px` to signal horizontal scroll, and add `env(safe-area-inset-*)` padding in `PhotoLightbox`.
3. **Contact Touch Target & Safe Footer (`Contact.tsx` — Codex):** Expand the `mailto:` link in `Contact.tsx` to `inline-flex min-h-11 items-center` (`25.3px → 44px`) so the primary mobile conversion link meets minimum tap-target ergonomics.
4. **Mobile Floating Action Overlap (`App.tsx` — Codex):** At `390px`, the fixed bottom-right `PortfolioMusic` + `Chat` buttons sit directly over text, portraits, and card mockups across nearly every section. Tucking, compacting, or moving audio controls into `MobileMenu` on `< 640px` gives mobile reading full breathing room.
5. **Companies Marquee & Statement Contrast (`Companies.tsx` — Codex):** Increase right fade padding before the Pause button so company names aren't clipped right beside the control at `390px`, and tighten the scroll threshold on the trailing statement words (`"...to the next designers."`) so the line reaches full contrast before scrolling past center.

---

## Section-by-Section Review & Plan

### IntroCurtain, Hero, ScreenFilm (Frozen — `Nobody`)
No redesigns proposed per `REVAMP-DIRECTION.md` and `GEMINI-DIRECTION.md`.
- *Observed bug-fix notes for owner review only:* at `390px`, floating `"golden hour"` / `"design tokens"` tags in `Hero.tsx` clip against the viewport/hair edges, and the `"Version 1.0 is live"` sticky toast in `ScreenFilm.tsx` clips slightly off the left edge.

### Companies & Statement (`src/components/Companies.tsx` — Owner: Codex)
- **What's wrong:** At `390px` (`step_64_shot_2.png`), marquee company labels clip right against the right-side Pause button; mid-scroll into the statement, trailing words (`"to the next designers."`) stay faded/hidden too late in the scroll window (`start 0.25`).
- **One idea:** Give the marquee clean breathing room (`pr-14`, right mask `82%`) and complete the word reveal slightly earlier in viewport travel so a fast recruiter never reads a half-faded sentence.
- **File & owner:** `src/components/Companies.tsx` (Codex — no Gemini edit).

### Selected Work (`src/components/SelectedWork.tsx`, `src/components/selected-work/ProjectMockups.tsx` — Owner: Gemini)
- **What's wrong:**
  1. `EditorialCard` wraps `<ProjectMockup>` inside `inset-x-[6%] top-[10%] bottom-0`, compounding with `ProjectMockup`'s own `@container` margins (`@md:inset-x-[6.5%]`) and cramping small viewports.
  2. In `KoshLendingAfter` at `390px` (`step_64_shot_3.png`), keeping the 2-column split panel forced `"R. S..."`, `"Income verifi..."`, `"Collateral ch..."`, and the blue `"Review decision"` CTA to truncate/clip.
  3. Top margin uses `mt-10 lg:mt-14` instead of the shared `mt-12 lg:mt-16` token.
  4. Card captions read `Fintech · Web app · 2025` without stating `Sample` up front, and the grid is static until clicked — missing one tactile interaction on the canvas.
  5. Inside `CaseStudy`'s `BeforeAfterStage`, the floating top-left NDA pill overlaps the mockup frame area at `390px`.
  6. `TINTS[5]` repeats `sky` instead of matching `ProjectMockups`' `lumbini-stays: var(--pastel-peach)`.
- **One idea:** An Apple 1-2-1-2 editorial showcase where each sample product leads cleanly with its redesigned solution (`Sample · kind · year`), and every card opens into a calm case-study sheet without extra Before/After switcher chrome *(per Kshitiz's 2026-12-11 feedback: "before after we dont need")*.
- **What we removed:** Redundant outer `inset-x` / `top` wrappers around `<ProjectMockup>`, the cramped narrow right split below `@sm` in `KoshLendingAfter`, and all Before/After toggle chrome (both inline and inside `CaseStudy`).

### About Me (`src/components/About.tsx`, `src/data/about-media.ts` — Owner: Gemini)
- **What's wrong:**
  1. Icons on the 4 non-interactive craft pillars use `text-brand` (`#0066cc`), breaking the strict "`#0066cc` is only for things you can click" system rule.
  2. The 4-column bottom facts `<dl>` repeats `PCPS College · Techspire College` and `@Gunsel · Apex Legends, Valorant` already stated immediately above in the pillars.
  3. At `390px`, `zurich-river.jpg` spans near-full viewport width so the second road photo does not peek from the right edge.
  4. `PhotoLightbox` uses uniform `p-4`, lacking `env(safe-area-inset-top)` and `env(safe-area-inset-bottom)` for notched phones.
- **One idea:** An interactive **Studio Notice Board** (`.canvas-grid`, soft `pastel-*` notes with machined graphite pushpins) flanking Kshitiz's central portrait and first-person story — pairing his verified craft & off-screen notes on the left with testimonial slots (`src/data/about-media.ts`) on the right *(requested by Kshitiz on 2026-12-11, inspired by `buildwithkrithi.in`)* — flowing directly into **"Shot on the road."** and an accessible `100dvh` lightbox.
- **What we'll remove / keep clean:** Static 2×2 text grid replaced with calm tactile pinned notes (hover-straighten, desktop drag + arrow keys + `Reset notes`, mobile crisp vertical cards), zero violet, neutral `ink-2` icons (`#0066cc` reserved strictly for interactive actions), and honest `Sample note` labels until real LinkedIn/student quotes are supplied.

### Experience (`src/components/Path.tsx` — Owner: Claude)
- **What's wrong:** Clean Apple hairline hierarchy and spacing, though every row uses the heavy `type-h3` display scale (`36px`) which can feel uniform across 6 roles (`step_100_shot_3.png`), and the 3 desktop columns keep `md:grid-cols-[3fr_5fr_4fr]` tight when dates and descriptions stack visually.
- **One idea:** Keep the hairline structure and subtle parchment ground, differentiating role titles at `type-title` (`22px`) or highlighting only the active/most recent role so the career progression reads with quiet visual hierarchy.
- **File & owner:** `src/components/Path.tsx` (Claude — no Gemini edit).

### Services (`src/components/Services.tsx` — Owner: Codex)
- **What's wrong:** Strong dark-ground pastel panel transition; however at `390px`, `max-sm:pr-12` leaves a noticeable right-side gutter gap specifically compensating for the fixed bottom-right Music/Chat buttons, and the decorative right-hand illustration panels (`ResearchArt`, `BuildArt`, `DesignArt`) are `hidden md:block`, making mobile purely text.
- **One idea:** Let mobile keep the single compact artwork preview or drop the asymmetric right padding once the fixed mobile buttons are repositioned.
- **File & owner:** `src/components/Services.tsx` (Codex — no Gemini edit).

### Contact (`src/components/Contact.tsx` — Owner: Codex)
- **What's wrong:** `mailto:kshitizmoktan98@gmail.com` measured `25.3px` tall on `390px` (`< 44px` minimum hit target), and at `390px` the fixed bottom-right buttons overlap `"Built with React, Tailwind and Motion."` in the footer bar (`step_106_shot_5.png`).
- **One idea:** Add `inline-flex min-h-11 items-center` to the email `<a>` tag and add mobile bottom clearance (`max-sm:pb-24`) or reposition the fixed shortcuts.
- **File & owner:** `src/components/Contact.tsx` and `src/App.tsx` (Codex — logged under Requests in `REVAMP-DIRECTION.md`).

---

## Code & Polish Checklist (`emil-design-eng`)

| Before | After | Why |
| --- | --- | --- |
| Outer `inset-x-[6%] top-[10%]` wrapper around `ProjectMockup` | `inset-0` stage container (lets `@container` handle padding) | Eliminates double-compounded margins and `390px` truncation |
| Floating `position: absolute` NDA badge inside `BeforeAfterStage` | Inline NDA note in stage status metadata row | Prevents badge from crowding UI mockups on `390px` screens |
| `text-brand` (`#0066cc`) icons on static `About` headings | `text-ink-3` icons on static pillars | Preserves `#0066cc` strictly for interactive actions |
| Duplicated teaching/gaming lines between pillars & `<dl>` | Distinct verified facts (`Foundation`, `Handle`, `Location`, `Since`) | Cuts copy redundancy so visitors learn more in less reading |
| Full-width first gallery photo (`h-[min(56svh,500px)]`) on mobile | `max-w-[calc(100vw-4.5rem)]` mobile cap | Reveals next photo peek at `390px`, signaling horizontal scroll |
| `p-4` uniform padding in `PhotoLightbox` | `pt-[max(1rem,env(safe-area-inset-top))] pb-[max(1rem,env(safe-area-inset-bottom))]` | Protects controls inside notched mobile safe areas |
