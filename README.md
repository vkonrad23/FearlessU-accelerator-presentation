# FearlessU investor presentation

A bilingual, 12-slide presentation for FearlessU, an early-stage AI-powered CBT and mental wellness platform vision. The live homepage is a responsive, keyboard-navigable deck with a desktop 16:9 canvas, a cinematic cover, an interactive local prototype, and clear distinctions between what is built, planned, and still research.

## Slides

1. **Opening:** FearlessU and “Life Beyond Fear. Life Beyond Limits.”
2. **The problem:** everyday anxiety, avoidance, and the gap between insight and practice. No unsupported statistics are used.
3. **The opportunity:** accessible, structured support as a hypothesis to validate; the initial audience is an unvalidated adult-student beachhead.
4. **Our solution:** an AI-powered CBT platform vision, not a generic chatbot.
5. **Product experience:** an interactive local-rules prototype using fixed choices; no live AI, accounts, or saved health data.
6. **How it works:** Understand → Track → Reflect → Practice → Improve.
7. **Technology:** implemented prototype, planned personalization and privacy architecture, and long-term expert-led research are labeled separately.
8. **Differentiation:** category-level design hypotheses, not a named-product audit or superiority claim.
9. **Business model:** proposed freemium, university, employer, and research/healthcare pathways; none are represented as current revenue or partnerships.
10. **Vision:** a human-centered, evidence-informed direction with safety and validation gates.
11. **Founder:** solo technical founder, software engineering background, Java experience, and product vision. No clinical qualification is claimed.
12. **Closing:** collaboration invitation and founder contact.

## Films and demos

The presentation links to `/videos/`, a responsive page with the 60-second, 1080p “FearlessU — The City Beyond Fear” film, the original 10-second cinematic film, the 61-second founder pitch, and a 12-second silent recording of the local interface. The videos and posters are served from `public/media/`; the pitch includes English and Ukrainian captions and a readable transcript. Playback is user-initiated, uses native HTML video controls, and is verified against the GitHub Pages base path during deployment.

## Run and verify

Use Node.js **22.19+** and npm.

```sh
npm ci
npm run dev
```

Open `http://127.0.0.1:3000`. Keyboard navigation supports the arrow keys, Page Up/Down, Home/End, and the on-screen slide controls. The language switch offers English and Ukrainian.

For a production static export:

```sh
npm run build
npm test
npm run check:budget
npm run preview
```

`npm run build` runs ESLint, TypeScript, and the Next.js static export. The GitHub Pages workflow supplies the repository base path and publishes `out/`.

## Project structure

- `src/app/page.tsx` renders the live `InvestorDeck`.
- `src/components/InvestorDeck.tsx` contains the 12-slide narrative, keyboard handling, and slide controls.
- `src/components/InvestorDeck.module.css` defines the midnight-violet visual system, 16:9 desktop frames, mobile layouts, and reduced-motion behavior.
- `src/app/videos/page.tsx` and `src/components/VideoLibrary.tsx` expose the supplied video experiences without replacing the investor deck.
- `src/components/CityFilm.tsx` renders the 1080p city film using the source MP4, its poster, and base-path-aware public asset URLs.
- `src/components/journey/VisionFilm.tsx` and `PitchVideo.tsx` render native video sources, captions, and the founder transcript.
- `src/components/journey/HeroProductPreview.tsx` provides the local interactive prototype embedded on slide 5.
- `src/data/businessContent.ts` and `src/data/partnerContent.ts` hold founder, contact, and product-development facts.
- `src/i18n/uk.ts` contains Ukrainian translations; `src/i18n/LanguageProvider.tsx` applies the language selection.
- `public/fearlessu-adventure.webp` supplies the cinematic cover artwork; the supplied founder portrait is used on slide 11.
- `tests/` covers project logic, assets, translations, and product boundaries.

The former long-form 3D journey and the standalone `FearlessU_Presentation_Website/` remain in the repository as reference material. The live homepage is the investor deck; the 3D journey is not mounted there.

## Product and safety boundaries

The slide-5 demo runs deterministic local rules in the browser. Its example inputs are temporary, are not sent to an AI model, and are not retained between visits. The presentation does not provide diagnosis, treatment, clinical assessment, or emergency support.

AI personalization, progress analytics, production privacy/security controls, clinically reviewed protocols, and research into original exercise candidates are future work. Any therapeutic use would require qualified review, safety evaluation, and appropriate clinical validation. No users, revenue, clinical outcomes, market-size figures, named competitor benchmarks, or confirmed partnerships are claimed.

The initial business and audience positions are hypotheses. The proposed next steps are user and buyer discovery, usability research, qualified clinical and privacy review, and a carefully scoped pilot proposal subject to applicable review and approvals.

## GitHub Pages

The existing deployment workflow builds the static site with:

```text
NEXT_PUBLIC_BASE_PATH=/FearlessU-accelerator-presentation
```

Repository Pages must be configured to use GitHub Actions. Keep public assets local and use `publicAssetPath` when constructing asset URLs that need to honor the export base path.
