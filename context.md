# Project Context (`apiroot`)

## Project Overview
- **Purpose**: Interactive npm CLI tool (`npx apiroot <project-name>`) that scaffolds a production-ready Node.js backend in **JavaScript** or **TypeScript** with Express 5, selectable database (`MongoDB` or `PostgreSQL` on `Neon` or `Supabase`), optional JWT authentication + user management, and optional rate limiting (`10`/`20` auth max, `100`/`300`/`500` general max).
- **Tech Stack**:
  - **CLI**: TypeScript (`ES2022` / `NodeNext`), `fs-extra`, `@inquirer/prompts`, `typescript` (`ts.transpileModule` for JS output), compiled to `dist/index.js`.
  - **Template Backend**: Express 5 (`express@^5.1.0`), `mongoose@^8.19.4` (MongoDB) or `pg@^8.13.1` (+ `@supabase/supabase-js` for Supabase), `jsonwebtoken`, `bcryptjs`, `helmet`, `cors`, `express-rate-limit`, `express-slow-down`, `express-mongo-sanitize`, `xss-clean`, `compression`, `morgan`, `dotenv`, plus `nodemon` (JS) or `tsx` + `typescript` (TS).

## Directory Map
- `src/index.ts` — CLI entry point (`#!/usr/bin/env node`), parses CLI args/flags, validates project name (`/^[a-z0-9-]+$/i`) and target dir, resolves interactive options, and runs generator.
- `src/types.ts` — `ScaffoldConfig`, `CliOptions`, `LanguageType`, `DatabaseType`, `PostgresProvider`, `AuthRateLimitMax`, `GlobalRateLimitMax`.
- `src/prompts.ts` — `parseCliArgs()`, `printUsage()`, and `resolveScaffoldConfig()` interactive `@inquirer/prompts` flow (Language JS/TS -> Database -> Neon/Supabase -> Auth -> Rate Limit -> Auth max `10`/`20` & General max `100`/`300`/`500`).
- `src/generator.ts` — `generateProject()` copies base `template/`, writes stack-specific files, prunes unused modules, and transpiles `.ts` -> `.js` via `ts.transpileModule` when `language === 'js'`.
- `src/templates/config.ts` — Renders `package.json`, `Dockerfile` (JS), `.env.example`, `docker-compose.yml`, `src/config/env.ts` (with strict `validateEnv()`), and `src/config/database.ts`.
- `src/templates/middleware.ts` — Renders `src/app.ts`, `src/middlewares/security.ts`, `src/middlewares/error-handler.ts`, `src/routes/index.ts`, `src/types/declarations.d.ts`, `src/types/express.d.ts`.
- `src/templates/postgres-auth.ts` — Renders `src/db/schema.sql`, `src/models/user-model.ts`, `src/services/user-service.ts`, and `src/middlewares/auth.ts` for PostgreSQL + Auth.
- `src/templates/docs-tests.ts` — Renders tailored `README.md` and `test/test-server.ts`.
- `test/cli.test.ts` — Node test suite verifying CLI scaffolding across JS/TS, MongoDB/Neon/Supabase, auth/no-auth, rate-limit/no-rate-limit, and error cases.
- `package.json` / `.npmrc` / `tsconfig.json` — Root CLI package metadata (`@pray45/apiroot` v`1.3.0`, `publishConfig.registry` set to `https://npm.pkg.github.com`, `bin.apiroot -> dist/index.js`), GitHub Packages registry/token config, and TypeScript config.
- `template/` — Base MongoDB + Auth + RateLimit TypeScript backend template (`src/utils/app-error.ts`, `src/config/*`, `src/controllers/*`, `src/models/*`, `src/services/*`, `src/routes/*`, `src/middlewares/*`, `src/utils/*`, `src/constants/*`, `src/types/*`).
- `landing/` — Vite + React 19 + Tailwind CSS v4 landing page (`public/{favicon.svg,favicon-32x32.png,apple-touch-icon.png,icon-192.png,icon-512.png,site.webmanifest,logo.svg,hero-bg.jpg,panel-demo.mp4}`, `src/App.jsx`, `src/page/HomeNew.jsx`, `src/utils/clipboard.js`, `src/Home/{Logo,Navbar,Home,StackStrip,HowItWorks,Testing,FAQ,Footer,ScrollToTop,PaperPlaneCursor}.jsx`).

## Architecture and Data Flow
- Interactive CLI flow in `src/prompts.ts`:
  1. `Select language:` `JavaScript` | `TypeScript`
  2. `Select database:` `MongoDB` | `PostgreSQL`
  3. If `PostgreSQL`: `Select PostgreSQL provider:` `Neon` | `Supabase`
  4. `Include authentication (JWT + user management)?` `Yes` | `No`
  5. If `Auth === Yes`: `Enable rate limiting?` `Yes` | `No`
  6. If `Rate limiting === Yes`: `Max auth requests per 15-minute window:` (`10` | `20`) and `Max general requests per 15-minute window:` (`100` | `300` | `500`)
- Generated backend HTTP pipeline:
  1. Express 5 `req.query` descriptor writability wrapper
  2. `requestId` (`X-Request-ID`)
  3. `configureSecurity` (trust proxy, Helmet, CORS, compression, `express-mongo-sanitize` for MongoDB only, `xss-clean`)
  4. `express.json` & `express.urlencoded`
  5. `configureRateLimiting` (only when `rateLimit === true`)
  6. `configureLogging` -> `env.API_PREFIX` (`/api/v1`) -> `/health` (+ `/users` when `auth === true`) -> `notFound` -> `errorHandler`

## Backend Reference (API Routes under `/api/v1`)
- `GET /health` — Server + database health (`200` connected, `503` disconnected)
- When `auth === true`:
  - `POST /users/register`, `POST /users/login`, `GET /users/profile`, `PUT /users/profile`, `POST /users/logout`, `DELETE /users/account` (transactional in both Mongoose and `pg`).

## Configuration & Commands
- **Root CLI**: `npm run typecheck`, `npm run build`, `npm test`
- **Landing Client (`landing/`)**: `npm run dev`, `npm run lint`, `npm run build`, `npm run preview`
- **Generated TS Projects**: `npm run typecheck`, `npm run build`, `npm run dev`, `npm start`, `npm test`
- **Generated JS Projects**: `npm run dev` (`nodemon src/server.js`), `npm start` (`node src/server.js`), `npm test` (`node test/test-server.js`)

## Recent Changes
- Audited and updated `README.md` against the codebase: documented `@pray45/apiroot` (`v1.3.0`) GitHub Packages / `.npmrc` setup alongside `npx apiroot`, project-name rules, complete generated scripts (`test:security`, `lint`, `format`), full `.env` configuration defaults, Express 5 middleware & validation details, generated file tree (`docs/DATABASE_SCALING.md`, `src/db/schema.sql`, `test/` helpers), and `landing/` local development scripts.
- Upgraded the paper plane cursor into a dynamic heading-tracked overlay (`landing/src/Home/PaperPlaneCursor.jsx`, wired into `HomeNew.jsx` + `.has-custom-cursor` in `index.css`): tracks pointer position around the `(0, 0)` nose tip via `requestAnimationFrame`, computes smoothed travel vector (`atan2(vy, vx)`) with shortest-angle interpolation so the plane points continuously in the direction of mouse movement, and tints cobalt `#1e68eb` on interactive elements (with touch/reduced-motion safety).
- Added a minimal floating bottom-right scroll-to-top button (`landing/src/Home/ScrollToTop.jsx`, rendered in `landing/src/page/HomeNew.jsx`) that appears smoothly after scrolling `> 360px` and scrolls back to top.
- Increased hero top padding in `landing/src/Home/Home.jsx` to `pt-36 sm:pt-40 md:pt-[clamp(9.5rem,16vh,13rem)]` (`mt-[clamp(2.5rem,5.5vh,5rem)]` above showcase panel) for clearer sky breathing room between the fixed header and hero headline.
- Added scroll-scrubbed corner-convergence choreography to `landing/src/Home/Testing.jsx` (`overflow-x-clip` section, `gridRef` driving CSS `--merge` via `requestAnimationFrame` on scroll) so all 6 bento blocks fly in from distinct corners/edges (top-left, top-center, center-bottom, top-right, bottom-left, bottom-right) and lock cleanly into the grid as you scroll (reversing when scrolling back up, respecting `prefers-reduced-motion`).
- Fixed cross-resolution/DPI scaling consistency between laptops (`1280px–1535px`) and `1080p` desktops: lowered handwritten hero annotation visibility from `2xl:flex` to `xl:flex` (`-left-36 2xl:-left-40` / `-right-36 2xl:-right-40`) with responsive showcase width (`xl:max-w-[860px] 2xl:max-w-[1080px]`), switched hero vertical rhythm (`pt-[clamp(6.5rem,11vh,10.5rem)]`, `mt-[clamp(2.75rem,6vh,5.5rem)]`) and sticky accordion height (`h-[clamp(360px,54vh,470px)]`, `lg:min-w-[660px] xl:min-w-[760px]`) to fluid `vh`/`clamp()` sizing.
- Finalized `landing/` for production: generated `favicon.svg`, `favicon-32x32.png`, `apple-touch-icon.png`, `icon-192.png`, `icon-512.png`, and `site.webmanifest` from the `apiroot` mark, added SEO/OG/Twitter tags in `landing/index.html`, wrapped content in `<main>` in `HomeNew.jsx`, extracted shared `copyToClipboard()` (`landing/src/utils/clipboard.js`), removed unused Vite starter files (`icons.svg`, `App.css`, `src/assets/`), and updated `landing/README.md`.
- Added staged hero entry animations in `landing/src/index.css`, `Navbar.jsx`, and `Home.jsx`: header slides down smoothly (`animate-hero-nav`), headline/subtitle/CTAs stagger upward (`animate-hero-rise`), the showcase video panel rises cleanly from the bottom (`animate-hero-panel`), and side annotations fade in last (with `prefers-reduced-motion` support and restored `.animate-flag-pop` / `.animate-cursor-blink` utilities).
- Widened `landing/src/Home/FAQ.jsx` container from `max-w-[840px]` to `max-w-[1080px]` to align cleanly with the navbar, accordion, testing grid, CTA banner, and footer.
- Swapped the order inside `landing/src/Home/HowItWorks.jsx` (and matching `Navbar.jsx` links) so **Build your CLI command** (`#stack-builder`) appears before **Scaffold backends, without the setup** (`#how-it-works`).
- Added smooth CSS Grid accordion height (`grid-rows-[0fr]` ↔ `grid-rows-[1fr]`), fade/slide answer reveal, and rotating `ChevronDown` transitions (`300ms cubic-bezier(0.22, 1, 0.36, 1)`) in `landing/src/Home/FAQ.jsx`.
- Aligned `Navbar.jsx` (scrolled + unscrolled `max-w-[1080px]`) and `Footer.jsx` (CTA card + 3-column grid `max-w-[1080px]` inside `px-6`) cleanly with the rest of the page, and scaled the footer `apiroot` watermark (`text-[27vw]`) and pixel clouds to span full width like the reference.
- Rebuilt `landing/src/Home/Footer.jsx` with the cobalt `#1e68eb` CTA banner (`Start with apiroot.` + translucent pixel clouds + `npx apiroot my-api` copy button), 3-column link footer, sky-blue horizon gradient, and layered pixel clouds overlapping a giant `apiroot` watermark.
- Refined the sticky scroll accordion in `landing/src/Home/HowItWorks.jsx`: expanded the full accordion row back to the normal `max-w-[1080px]` container width while keeping collapsed tabs at `min-w-[92px] lg:min-w-[100px]`, lengthened the scroll track to `h-[280vh]`, and slowed/smoothed card expansion (`850ms` `flex-grow` glide + crossfaded collapsed/expanded layers without layout jitter).
- Replaced the placeholder brand mark with the custom split-chevron `apiroot` SVG logo (`landing/public/logo.svg` adaptive favicon + `landing/src/Home/Logo.jsx`), wired into `landing/index.html`, `Navbar.jsx`, and `Footer.jsx`.
- Replaced the placeholder brand mark with the custom split-chevron `apiroot` SVG logo (`landing/public/logo.svg` adaptive favicon + `landing/src/Home/Logo.jsx`), wired into `landing/index.html`, `Navbar.jsx`, and `Footer.jsx`.
- Converted the 3-panel horizontal expanding accordion in `landing/src/Home/HowItWorks.jsx` into a sticky scroll-driven showcase (`scrollTrackRef` `h-[220vh]` + `sticky top-0 min-h-screen` with `requestAnimationFrame` progress thresholds on desktop and `IntersectionObserver` on mobile) so panels `01 -> 02 -> 03` open one by one while scrolling (and remain clickable to jump smoothly).
- Replaced the 3 static step cards at the top of `landing/src/Home/HowItWorks.jsx` with a 3-panel horizontal expanding accordion (`01 Interactive CLI setup`, `02 Pick your database & auth`, `03 Clean, pruned output`) matching the screen recording reference, with smooth `flex-grow` transitions, rotated vertical collapsed tabs, mobile accordion fallback, and strictly real `apiroot` data.
- Removed the "Focus on creating, we handle the backend" section (`landing/src/Home/Features.jsx`), its render in `landing/src/page/HomeNew.jsx`, and its `#feature` nav link in `landing/src/Home/Navbar.jsx`.
- Added `landing/src/Home/Testing.jsx` (`#testing`, wired into `HomeNew.jsx` and `Navbar.jsx`) matching the 5-card bento reference (`Quick start`, stacked tech/shield mini-cards, tilted `test-server.ts` / `security-tests.sh` terminal preview, `Built-in security`, and `Build -> Verify -> Deploy` pipeline) using strictly verified `apiroot` files and capabilities.
- Audited the entire `landing/` copy and cards to remove synthetic metrics and overpromises: replaced `1.2s avg scaffold` / `vs 4h manual` / fake chart and fake GitHub contribution heatmap in `Features.jsx` with real `validateEnv()` startup checks and real generated directory tree (`src/config/`..`test/`), removed `"in seconds"` timing claims from `Home.jsx`, and removed deep-black `#111112` surfaces.
- Stripped capsules, pulsing green dots, and green status badges (`CLI Configurator`, `Protected`, `Ready`, bright macOS dots, green copy/value tints) from `HowItWorks.jsx`, keeping clean monospace labels and subtle neutral window chrome alongside `gap-8 mb-28 md:mb-36` / `gap-6 mb-7` component spacing.
- Increased inter-section vertical breathing room (`pt-32 pb-28 md:pt-44 md:pb-36` on `StackStrip.jsx`, `py-32 md:py-44` on `HowItWorks.jsx` and `Features.jsx`, `pt-32 pb-36 md:pt-44 md:pb-48` on `FAQ.jsx`, `py-24 md:py-28` on `Footer.jsx`, `-mt-44 h-48` bottom fade on `Home.jsx`) and widened component spacing (`gap-7 md:gap-8` in `Features.jsx`, `max-w-[1380px]` marquee strip) to match the reference screenshot spacing.
- Replaced deep-black (`#111112` / `#18181b`) styling in `HowItWorks.jsx` (`#stack-builder`) with the site's light warm-stone (`#f4f2ee` / `#edeae3`), white (`#ffffff`), and cobalt (`#1e68eb`) dashboard palette, and added `SegmentedSlider` (sliding active pill) and `ToggleSwitch` (sliding switch knob) components for smooth, minimal option selection animations.
- Replaced the static wrapped badge strip in `landing/src/Home/StackStrip.jsx` with a seamless infinite horizontal marquee (`animate-stack-marquee` keyframes in `landing/src/index.css`) featuring custom brand SVG icons, edge-to-edge gradient masking, and hover pause for `Built with production stacks`.
- Scaled up container widths (`max-w-[1080px]`), typography sizes (`50px–80px` hero, `36px–52px` section headings, `21px` card headings, `15px–18px` body text), card paddings (`p-8 sm:p-9`), and line-heights (`1.68–1.75`) across all `landing/src/Home/*` components to match the reference screenshot scale and breathing room.
- Replaced remaining `rtke` repository/brand references (`Pray45/rtke`, `cd rtke`) with `apiroot` (`Pray45/apiroot`, `cd apiroot`) across `README.md`, `landing/src/Home/{Home,Features,Footer}.jsx`, and `context.md`.
- Rebuilt `landing/src/Home/Features.jsx` as a 2-row asymmetric bento grid (`7/5` and `5/7` split) matching the reference screenshots: warm diff/auth preview card, dark `1.2s` scaffold chart card, soft-blue orbit stack card (`NE`, `TS`, `PG`, `JS`, `DB`), and MIT open-source heatmap card (`Pray45/apiroot` / `npm: apiroot`).
- Opened up layout spacing and vertical rhythm across `landing/` (`Navbar`, `Home`, `StackStrip`, `HowItWorks`, `Features`, `FAQ`, `Footer`) with generous section padding (`py-24 md:py-32`), `2-column` uncramped CLI builder cards, and more sky breathing room in the hero.
- Enlarged `Navbar.jsx` (`max-w-6xl` -> `max-w-4xl`, `h-16` -> `h-14`, `16px` brand / `14px` links) and kept a persistent `border-transparent` + explicit CSS property transitions to eliminate the black border flash when toggling between top and scrolled states.
- Installed `geist` (`1.10.0`) in `landing/` and configured `Geist`, `Geist Mono`, and `Geist Pixel Grid` (`GeistPixel-Grid.woff2`) locally in `landing/src/index.css` and `landing/src/Home/Home.jsx`.
- Scaled up hero headline (`md:text-[74px]`), subtitle (`sm:text-[17px]`), CTA text (`14px`), and showcase panel (`max-w-[1040px]`) in `landing/src/Home/Home.jsx`.
- Refined `landing/` to match the reference screenshots: floating pill navbar on scroll (`Navbar.jsx`), light weight-300 `Geist` + `Bitcount Grid Single` hero headline, showcase panel with frosted top bezel and bottom white gradient fade (`Home.jsx`), and `StackStrip.jsx` technology strip below the hero.
- Updated the showcase video panel in `landing/src/Home/Home.jsx` to play in slow motion (`playbackRate = 0.5`), widened it to `max-w-[1060px]`, and wrapped it in a frosted glass bezel frame (`p-2 sm:p-3 rounded-[26px] bg-white/65 backdrop-blur-md border border-black/10`).
- Replaced `landing/public/panel-demo.mp4` with `apiroot_fixed.mp4` (already edge-to-edge cropped) and reverted the CSS zoom/crop wrapper in `landing/src/Home/Home.jsx` to standard full-width `w-full h-auto`.
- Updated `landing/` hero typography in `index.html`, `src/index.css`, and `src/Home/Home.jsx` to use `Geist` (regular 400) + `Bitcount Grid Single` pixel dot-matrix display font matching the reference layout, and updated the hero subtitle to directly introduce `apiroot`.
- Cropped the extra outer beige margin around `public/panel-demo.mp4` in `landing/src/Home/Home.jsx` using an `aspect-[1.85/1]` overflow-hidden container and centered `107.2%` scaled `<video>`.
- Redesigned `landing/` to match the warm pixel-cloud hero screenshot using `landing/public/hero-bg.jpg`, `DotGothic16` pixel display + `Caveat` handwritten margin annotations, blue/white CTAs, and `landing/public/panel-demo.mp4` embedded in the showcase frame, alongside `HowItWorks` (with interactive CLI builder), `Features`, `FAQ`, and `Footer`.
- Fixed and aligned the `landing/` Vite + React 19 client page with `apiroot`: installed `lucide-react`, `tailwindcss`, and `@tailwindcss/vite`, wired `App.jsx` to `HomeNew.jsx`, removed broken external image/package imports (`cwl.png`, `react-scroll`, `react-router-dom`, `TokenInfo.jsx`), and updated all sections for `apiroot`.
- Renamed the package and CLI binary to `apiroot` across `package.json`, `package-lock.json`, `src/prompts.ts`, `README.md`, `template/README.md`, and `test/cli.test.ts`.
- Added JavaScript (`js`) generation parity alongside TypeScript (`ts`) and made `Select language:` (`JavaScript` | `TypeScript`) the first interactive CLI prompt (plus `--lang <js|ts>`, `--js`, `--ts` flags).
- Moved runtime `AppError` into `template/src/utils/app-error.ts` so `src/types/` is pure TypeScript declarations and can be cleanly omitted in JS projects; added `transpileTreeToJs()` using `typescript` (`ts.transpileModule`), JS `package.json` (`nodemon`), and single-stage JS `Dockerfile`.
- Verified JS (`js-mongo-auth`, `js-neon-auth`, `js-supa-noauth`) and TS variants via CLI tests and runtime Express smoke checks.

## Known Issues and Decisions
- Generating JavaScript uses `ts.transpileModule` from the `typescript` runtime dependency so JS and TS share one single source of truth for all DB/Auth/RateLimit logic without template drift.
- Live DB-backed integration tests (`test/test-server.js` / `test/test-server.ts`) require a running database instance (MongoDB replica set or PostgreSQL).
