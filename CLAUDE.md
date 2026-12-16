# CLAUDE.md — Black Amethyst · EMMA 2026 Portfolio

## Project

Web portfolio for **Black Amethyst**, a Honda Odyssey car-audio build in a **two-face** style, competing in **EMMA (European Mobile Media Association) 2026**. The site has two faces of its own:

1. **Public site (UI)**: for spectators and EMMA judges. Read-only, fast, mobile-friendly; reached by a QR code at the car.
2. **Editor (CMS)**: for the owner and team, behind login. Everything on the public site is edited here.

The approved prototype (design canvas) is the visual reference:
https://claude.ai/artifact/QPLWhofacbUMACm7aXsG7m

### Hosting
- Site: **https://blackamethyst.concerto.id**, static export on **GitHub Pages** (public repo `concertomediasby-arch/blackamatis`, same setup as the `hub` and `dealer` subdomains). Deployed by `.github/workflows/deploy.yml` on push to `main`.
- The Hostinger plan for `concerto.id` is Website Builder (no file hosting); Hostinger is used **only for DNS**: one record `CNAME blackamethyst → concertomediasby-arch.github.io` (the old record `blackamatis` may stay; the site moved from blackamatis.concerto.id). Never change other DNS records or the nameservers.
- Data, auth and storage on **Supabase** project `black-amatis` (ref `ddxcjzykcrozxqwubexr`, region Singapore).
- Static export: `output: 'export'`, `trailingSlash: true`, `images.unoptimized`. No Route Handlers, Server Actions, middleware or `revalidatePath`.
- Public pages fetch published content in the browser (anon key + RLS) with loading skeletons and an error state. Editor is client-only (Supabase Auth). Evidence-pack PDF is built in the browser (`@react-pdf/renderer`).
- Public build values in `.env.production` (committed, public by design). Never commit a service-role / secret key; the repo is public.
- `NEXT_PUBLIC_SITE_URL` = `https://blackamethyst.concerto.id`; the print QR is generated from it at build time.
- Deploy guide (Indonesian): `docs/DEPLOY.md`.

### Open decision
The car is lime green + black with gold, purple and white line art; the site palette is Prussian / amber / lemon. Do not change the design tokens until the user decides whether to switch to the car's colours.

### Working rules
- Talk to the user in **Indonesian**. All site copy is in **English**.
- **Never invent product specs, scores, dates or names.** Unknown values stay as visible placeholders like `[BRAND / MODEL]`, `[__ mm²]`, `[OWNER NAME]` until the editor fills them.
- EMMA rule numbers in this file come from the *EMMA Install Judge Book 2026* and *EMMA Rulebook 2026*. Do not change them without a newer rulebook.
- No "Face 01 / Face 02" labels anywhere in the UI; the two faces are shown through colour only.
- No logo mark: the brand is the wordmark **BLACK AMETHYST** alone.
- Small, reviewable commits. Run lint, typecheck and tests before each commit.

## Stack

- **Next.js 15** (App Router) + **TypeScript** (strict)
- **Tailwind CSS v4** for styling, with design tokens below as CSS variables
- **Supabase**: Postgres (content), Auth (editor login), Storage (photos, PDFs)
- **Zod** for form/data validation, **React Hook Form** in the editor
- `next/font/local` with self-hosted @fontsource variable fonts (no Google Fonts fetch at build), `next/image` for all photos
- `qrcode` package to generate the QR for the print display
- Hosting on **GitHub Pages** (static export) + **Supabase** (data, auth, storage); DNS at Hostinger. No Vercel.

```bash
npm install
npm run dev        # http://localhost:3000
npm run lint
npm run typecheck  # tsc --noEmit
npm run test       # vitest
npm run build
```

Env vars (`.env.local`, never commit):
```
NEXT_PUBLIC_SUPABASE_URL=
NEXT_PUBLIC_SUPABASE_ANON_KEY=
NEXT_PUBLIC_SITE_URL=        # used for the QR code
```

## Folder structure

```
app/
  (public)/
    page.tsx                 # Home
    history/page.tsx
    theme/page.tsx
    installation/page.tsx
    bonus/page.tsx
    judge/page.tsx           # Judge Mode
    layout.tsx               # glass header + footer + background orbs
  editor/
    login/page.tsx
    layout.tsx               # sidebar shell, auth guard
    page.tsx                 # Overview
    vehicle/page.tsx         # Vehicle & Story
    components/page.tsx
    photos/page.tsx          # Photo Log
    bonus/page.tsx
  print/qr/page.tsx          # A4 QR display, print-ready
components/
  ui/                        # GlassPanel, Pill, SegmentedTabs, Placeholder, ...
  public/                    # Hero, SystemDiagram, WiringDiagram, SpecPopover, BeforeAfter, ...
  editor/                    # Field, UploadZone, ComponentList, ...
lib/
  emma/                      # matrix.ts, criteria.ts, fuses.ts, bonus.ts, bonus-locations.ts (rule data + helpers)
  supabase/                  # client.ts, server.ts, queries.ts
  types.ts
supabase/migrations/
```

## Design tokens

### Colours (two palettes = two faces)
| Token | Hex | Use |
|---|---|---|
| `--prussian` | `#000231` | Dark face background, primary buttons in editor |
| `--prussian-2` | `#011435` | Dark panels |
| `--navy` | `#00006A` | Accent on light surfaces, background glow |
| `--amber` | `#E5A90A` | Accent on dark (eyebrows, arrows, links, CTA) |
| `--black` | `#000000` | Light-face text, light-face CTA |
| `--lemon` | `#FEF112` | Light face background, light glass |
| `--pale-amber` | `#E6DF63` | Secondary light accent |
| `--text` | `#F2F0E6` | Body text on dark |
| `--text-muted` | `#C9C6CF` / `#BFBDC8` | Secondary text on dark |
| `--text-dark-muted` | `#2E2E34` | Secondary text on lemon |

Contrast: body text ≥ 4.5:1 on every glass panel. Muted grey on dark must stay at `#BFBDC8` or lighter.

### Type
- Display: **Big Shoulders Display** 700/800/900 (headings, big numbers, wordmark)
- Body: **Inter** 400/500/600/700
- Labels / eyebrows / data: **JetBrains Mono** 400/500, uppercase, letter-spacing 0.12–0.16em

### Glassmorphism
```css
.glass-dark  { background: rgba(1,20,53,.62); backdrop-filter: blur(24px) saturate(140%);
               border: 1px solid rgba(255,255,255,.14);
               box-shadow: 0 20px 60px rgba(0,0,0,.35), inset 0 1px 0 rgba(255,255,255,.1); }
.glass-light { background: rgba(254,241,18,.84); backdrop-filter: blur(24px) saturate(140%);
               border: 1px solid rgba(255,255,255,.6);
               box-shadow: 0 20px 60px rgba(0,0,0,.25), inset 0 1px 0 rgba(255,255,255,.8); color: #000; }
```
- Page background: `--prussian` with large blurred orbs (amber ~0.3 opacity, navy ~0.9, lemon ~0.16, `filter: blur(120–150px)`).
- Radii: panels 32–36px, cards 24–28px, header/footer pill 32px, buttons 999px.
- Alternate dark glass and lemon glass between sections, so the two faces read down the page.
- Provide a `@supports not (backdrop-filter: blur(1px))` fallback with more opaque panels.
- Respect `prefers-reduced-motion`.

### Editor look
Calm and functional, not glass: surface `#F4F2EC`, cards white with `#D9D6CC` borders, sidebar `--prussian`, active item lemon with prussian text, primary button prussian with lemon text.

## Public pages

**Page layouts** (editor › Vehicle & Story › Page layouts, tabs Home · History · Theme · Installation · Bonus Point · Judge Mode). Every tab has the same **Headline** block for the page's big headline: size (50–160 %), line spacing (70–140 %), letter spacing (−0.06–0.30 em) and the space around it (0–64 px), via `headlineCss` in `lib/page-layout.ts`; defaults keep each page's designed look. The Home tab sets the hero headline's style and, on phones, the space between the car and the headline (0–120 px, default 16; the phone hero no longer stretches its rows, so the headline follows the car) (`vehicle.page_layouts.home`; the text is in the Landing page card). History, Installation, Bonus Point and Judge Mode share one `PageHeader` (eyebrow, two-line headline, intro text) whose placement the team sets per page: text beside / under the headline, block left / centre / spread, top / bottom line-up, gap, text width and page margin, with a live preview at 1440 px and Reset to the page default. Phones always stack. History is stored in `vehicle.history_layout`, the others in `vehicle.page_layouts` (`{installation, bonus, judge}`). Defaults: History left; the others spread (headline left, text right), as before. A **Theme** tab sets the two-face cards instead: the Headline block, space inside the cards (16–96 px), page margin, space between the cards, photo height (large 16:10 / medium 16:9 / short 21:9) and each side photo's position & size, stored in `vehicle.page_layouts.theme` (default: as before). Home (landing hero) has its own layout.

Shared: floating glass header (wordmark, nav: History · Theme · Installation · Bonus Point · Judge Mode · News, `EMMA 2026 · [CATEGORY]` pill (hidden at lg–xl so the nav fits), a **Settings** gear), glass footer with prev/next links. On phones (below 640 px) the header shows only the wordmark on one line, the gear and an icon-only Menu button; the hero's Contact button moves into the menu. The Settings gear opens a small panel with the **News notifications** switch (web push; see *News* below). Fluid layout, max-width ~1280–1360px, works at 360px wide.

### Home `/`
- **Hero** (landing page, one screen tall): the word **AMETHYST** large and faint behind everything; the cut-out car photo (transparent PNG; silhouette until uploaded) on the right, swipeable when there are more (`vehicle.hero_photos` after `car_photo_path`, same position & size; dots under the car, and the ← → buttons beside the car on wide screens, under it beside the dots on phones); bottom left the label `EMMA 2026 · <class>`, headline "One car. Two faces.", short copy and the CTA "Explore the build" (to the ways in); bottom right a card "For judges · Check the install" (system diagram thumbnail, to Judge Mode); section dots and a vertical "Scroll to explore" on the right edge. The hero keeps both palettes in code but shows the dark face (no face or category switch on the page).
- **Highlight video**, right under the hero when the team uploaded one (`vehicle.home.highlight_video`, optional heading `home.highlight_title`; editor › Vehicle & Story › Highlight video): 16:9, rounded, plays muted on a loop while on screen and pauses when scrolled away (`components/public/HighlightVideo.tsx`); with reduced motion it does not autoplay and shows the player controls; a file the browser cannot play leaves the section out. No video = no section.
- **Ways in**, right under the hero (and the highlight video): "For visitors · See the build" (lemon: Theme, Bonus Point, History) and "For judges · Check the install" (dark: Judge Mode, Power & fuses, Photo log).
- The hero text is editable in **editor › Vehicle & Story › Landing page** (`vehicle.home` jsonb: eyebrow, headline with one line per line break, short copy, button text; empty = default, eyebrow default `EMMA 2026 · <class>`), which also turns **Winner styling** on or off (`home.champion`: the eyebrow becomes a gold badge with a trophy, split at " · " into the event (small) and the result (bold), and the headline's last line turns amber), turns the vehicle data strip on or off and sets the **label** at the top right of every page and on the print QR (`home.label`; empty = `EMMA 2026 · <category>`).
- Vehicle data strip (Car, Year, EMMA category, Owner, Installer; empty fields are hidden, a category that only repeats the class name shows once), project statement, **Team & partners**: one **Built by** card for the workshop (name = `vehicle.installer`, logo and one line in `vehicle.home.workshop_logo` / `workshop_line`, Instagram link; editor › Vehicle & Story › Workshop card) and the partner logos; no individual team cards (removed on purpose; the `team` table is kept but unused), footer with `id="contact"`.

### History `/history`
- No before/after slider (removed on purpose; the `before_after` table is kept but unused).
- The headline and story are placed by **Page layouts › History** (see *Page layouts* below; stored in `vehicle.history_layout`). The headline, the story (`vehicle.story`, one paragraph per line) and a swipeable slider under it (`vehicle.history_photos` jsonb; each slide a photo or a video: uploaded file or YouTube link, each with crop focus and an optional caption; swipe, drag, ← → buttons, dots (plain dots, the current one amber; no 01 / 03 counter on any slider) and arrow keys; placeholder until uploaded). Optional text on the left of the slider (`vehicle.history_side_text`, one paragraph per line; above the slider on phones; empty = the slider fills the row as before). Photos show whole (contain, 16:9 frame, 4:3 on phones); the slider's maximum height (40–90 % of the screen, default 78), the space between the story and the slider (0–160 px, default 64) and an optional thin frame line (default off) are set in Page layouts › History (`vehicle.page_layouts.history_slider`); each has **Position & size** (sliders with live preview, stored as `layout` on the photo item). Under the slider, a **gallery of square tiles** (`vehicle.history_gallery` jsonb, photos or videos with optional caption) filling the row edge to edge (2 per row on phones, 3 on tablets, 6 on wide screens), the caption under the tile (not over the photo); a tile opens a lightbox (swipe or mouse drag, previous / next, dots, Esc; no number counter). Every photo on the public site opens large in one shared lightbox when clicked (a glass-dark window over the blurred page, sized to the photo) (`components/public/Lightbox.tsx`: `LightboxProvider` in the public layout, `ZoomablePhoto`; History slider and gallery, zone cards, theme side photos, bonus Process / Result, photo log, close-ups, news; the motif photos through a ⤢ button because a click there places / picks numbers; not the diagrams, which have Open full size, nor the hero cut-out); a zoom icon shows on hover. Every place with more than one photo can be swiped (`useSwipe` in `lib/use-swipe.ts`: touch, pen and mouse drag, in every slider, the motif photos and the lightbox), also with two fingers on a laptop touchpad (`useWheelSwipe`: a sideways wheel gesture moves one photo and never triggers the browser's "back a page"; the lightbox listens on the whole window and sets `overscroll-behavior-x: none` while open), and changes photo with a **crossfade**: the photo in view fades out while the next fades in, in the same place, with no sideways movement (`Carousel` stacks its slides, `.slide-fade`; slides that switch, the motif photos and the lightbox, fade in with `.fade-in-slide`; CSS in `app/globals.css`, instant under reduced motion). The two theme side photos open as one group in the lightbox. No build timeline and no competition history (both removed on purpose; the `milestones` and `competitions` tables are kept but unused).

### Theme `/theme`
- Two-face split hero (dark glass + lemon glass cards): per side the name, description, up to 5 short points (`vehicle.dark_side_points` / `light_side_points`) and a photo (`dark_side_photo_path` / `light_side_photo_path`).
- **Motifs & meaning**: one or more car photos (`vehicle.motif_photos` jsonb, e.g. both sides; the first is also `motif_photo_path`) with numbered points (`vehicle.motifs` jsonb: title, meaning, x/y in %, `photo` = index of the photo it sits on); numbers run across all photos; swipe (or mouse drag), dots and arrows switch photos; a point or its list row opens the motif's meaning and shows its photo. Text comes from the team only. The section is hidden until at least one motif has a name or a meaning.
- "The theme in every zone": one card per zone, Exterior / Interior / Trunk to start, and the team can add, rename, reorder and remove zones (editor › Theme, "+ Add zone"; added zones get key `zone-…` and no criterion). Each card has its photos and videos as a slider (`theme_zones.media` jsonb; swipe, arrows, dots, caption; videos start muted; `photo_path` follows the first photo). The first three are mapped in data to the judge criteria *Overall design*, *Design of interior* and *Design of trunk*; the card shows a zone number ("Zone 01 / 04"), not the criterion: no judging labels for visitors. The intro under the heading tells the result of the theme, not the judging rule.
- No sketches & moodboard grid (removed on purpose; the `moodboard_items` table is kept but unused).
- No palette/material section (removed on purpose).

### Installation `/installation`
In this order:
1. **System diagram — Signal flow**: if the team uploaded their own diagram image (editor › Components › *System diagram image*, `vehicle.system_diagram_path` + `system_diagram_alt`), it is shown alone with *Open full size* (no *Specs per product* tab: removed on purpose; the generated interactive diagram shows only while no image is uploaded). Devices on the image are clickable: in the editor, pick a component and drag a box over it (several boxes per component allowed; stored in `components.hotspots` as % of the image); a click opens that component's spec popover (beside the device on wide screens, below the image on phones). The interactive diagram: Head Unit → DSP → Amplifier A / Amplifier B → Tweeter, Midrange, Midbass (from Amp A) and Subwoofer (from Amp B). Default front stage is 3-way; it must be data-driven.
2. **Wiring diagram — Power & fuses**: Main Battery → Main Fuse (≤ 40 cm from + post) → Distribution → Amp A, Amp B, DSP, Head Unit; dashed line to Chassis Ground. Cable size labels on links, `[__ mm²] · [__ A]` on each output.
   - If the team uploaded their own cable diagram (`vehicle.wiring_diagram_path`), it is shown first. Its clickable areas belong to **circuits** (table `circuits`, editor › Components › *Cable diagram circuits*): a *main run* (Battery + → main fuse → ultracap → VSS → fuse → distribution; Battery − → … → ground block) and one *circuit* per device that continues from a main run. A click opens the circuit card: power (+) and ground (−) runs with cable name, AWG, length and fuses, signal (RCA) and speaker cables, and a VW75212 check of every fused cable against the nearest fuse before it (by AWG; cables before the first fuse against the 40 cm rule). On the public site a passing check shows ✓; a failing one is shown neutrally (fuse and cable only, no ⚠ and no ✓, card status "Fuse and cable per run listed below"): the team's decision. The editor keeps the warnings. Each circuit also has **parts** (`circuits.parts` jsonb: label, run `power|ground|both`, box in %): for a main run Battery +, main fuse, ultracap, VSS, fuse, distribution block, ground block; for a device circuit its fuse holder and its ground-block terminal. A click lights up the whole path (parts of the + main run, parts of the − main run, own parts, the device) and dims the rest; parts are clickable too (a fuse holder opens its circuit). A click on a part of the + run (e.g. a fuse or the distribution block) lights only the + run of that path, a part of the − run only the − run (`onlyRun`); parts on both runs and the device show the whole path; there is no circuit list (removed on purpose): nothing shows beside the diagram until a device is clicked, like the system diagram; the legend reads "+ POWER PATH OF …" / "− GROUND PATH OF …". Name tags show from 640 px wide; on phones the path shows first with a small bar and **Details** opens the card. No *Cable sizes & fuses* tab (removed on purpose): with the team's cable diagram uploaded it is shown alone; the generated diagram shows only while no image is uploaded.
3. **Photo log — "Behind the panels"** (lemon glass): area tabs Engine Bay, Doors, Dashboard, Trunk, Under Floor; each photo has a code (`EB-01`), caption and a "✓ proves: <criterion>" pill.
4. **Craftsmanship close-up**: tabs Wiring, Head Unit, Amplifiers, Speakers, Other Components; 3 close-ups + "What to look at" checklist; note "M: 2 pts · X: 10 pts per category".

Diagrams: render as SVG (lines/arrows) with HTML buttons for products positioned over it; horizontal scroll inside a rounded container on small screens.

**Spec popover** (not a modal): clicking a product opens a small glass panel **next to that card** inside the diagram (right side if it fits, else left), with photo thumb, role, title, brand/model, spec rows, an EMMA note and "Download spec sheet (PDF)". Active card gets an amber ring. Close via the same card, the × button, Esc, or clicking another product. Focus moves into the popover and back on close; `aria-expanded` on the card.

Spec fields by type:
- Head unit: Type, Outputs, Digital output, Screen/control, Power fuse, Mounting location
- DSP: Inputs, Outputs, Sample rate, Control, Power fuse, Mounting location
- Amplifier: Channels, RMS @ 4Ω, RMS @ 2Ω, Class, Power cable, Fuse, Mounting location
- Speaker/sub: Size, Impedance, RMS power, Sensitivity, Frequency response, Mounting location, Driven by
- Battery: Type, Capacity (Ah), CCA, Location, Positive cable
- Main fuse: Fuse type, Rating, Distance to + post, Cable size, Cover
- Distribution: Inputs, Outputs, Fuse ratings, Cable sizes, Location
- Capacitor / power bank: Type, Capacity, Voltage, Fuse, Mounting location
- Other (music storage, streamer, relay, LED, …): no fixed fields; the editor adds its own rows (label + value, reorder, remove)
- Every type can add extra rows after its standard fields (stored in `components.specs` after the standard keys; rows without a label are not shown)
- In the **System diagram** (signal flow, generated or the team's image) the popover leaves out the *Power fuse*, *Fuse*, *Power cable* and *Mounting location* rows, also the editor's own rows with those labels (team decision; `SYSTEM_DIAGRAM_HIDDEN_SPECS` in `lib/specs.ts`). The cable diagram and the editor still show them.

### Bonus Point `/bonus`
- Hero copy: "Our bonus requests cover the whole car: glass, lights, rims, body, cabin and trunk. Each request is worth up to 3 points: 1 for the idea, plus 1 for average or 2 for good execution."
- Four eligible elements: A Highlight components, B Attract spectators (no noise), C Normal everyday use, D Creative presentation.
- **Request list** inside a lemon glass panel, a read-only showcase (no scores, Submit ticks or estimate on the public page; those stay in the editor):
  - Filter pills with counts: All · Glass · Lights · Rims & Wheels · Body · Interior · Trunk & Audio · (New, shown when it has rows).
  - Row: photo thumb · group · element A–D · name; the whole row is a button. The code (auto: group prefix + number, e.g. `L05`; new ones `N62…`) is editor-only and not shown on the public page.
  - Clicking a row opens a panel under it with tabs **Idea · Process · Result** (Idea first): **Idea** = text (`description`); **Process** = numbered photos/videos, each with a caption (`process` jsonb); **Result** = photos/videos with captions (`result` jsonb). Videos: uploaded file or link (YouTube plays inline, other links open in a new tab); bonus videos start muted (uploaded files `muted`, YouTube `mute=1`), visitors can turn the sound on.
- Process and Result each hold at most **3 photos and 1 video** (`BONUS_MEDIA_LIMITS` in `lib/bonus-media.ts`, `limits` on `MediaListEditor`): the editor shows "PHOTOS n / 3 · VIDEO n / 1", hides + Add photo / + Add video at the limit, and warns when an older request holds more (nothing is removed automatically). Bonus Point only; other media lists have no limit.
- Video uploads anywhere in the editor refuse HEVC / H.265 files (iPhone "High Efficiency"; black box in Chrome on most Windows PCs and in Firefox) with a message to export as MP4 H.264 (`videoCodecOf` in `lib/video-codec.ts`, checked in `uploadFile`).
- Editor › Bonus Requests keeps the class limits: Limited ≤ 20 requests / 15 pts, Unlimited ≤ 50 requests / 100 pts, with "Submitted n / max".
- `strength` is editor-only and never reaches a public page (column not readable by `anon`; stripped in queries).
- Group codes: Glass `G`, Lights `L`, Rims & Wheels `R`, Body `B`, Interior `I`, Trunk & Audio `T`, New `N`. New requests are numbered after the 61-spot location catalogue (`lib/emma/bonus-locations.ts`).

### Judge Mode `/judge`
- Category selector E / S / M / X / X Unl → max points and judged criteria from the matrix.
- "Evidence ready" progress bar (points with ticked evidence ÷ max). Ticks are stored per editor in the DB; on the public page they are read-only.
- Key-rule cards: 40 cm main fuse, 7 min explanation (15 min X Unl), 3 min to show all fuses, 3 pts max per bonus request.
- Criteria grouped (Presentation & Documentation, Electrical & Safety, Mounting & Function, Design & Craftsmanship); each row: tick, name, what judges check, evidence + link ("View in Installation · Photo log"), and a **MAX PTS** label above the number. Group header shows "NN PTS MAX".
- Button "Download evidence pack (PDF)": generated in the browser from the published data.

### News `/news` and notifications
- News posts by the team (table `news`: title, body, optional photo and link, `published_at`), newest first; each post has the anchor `#news-<id>`. Edited in **editor › News**, with a live preview.
- Visitors turn notifications on in the header's Settings panel (switch). The browser registers `public/sw.js`, subscribes with the site's VAPID public key and stores the subscription through `push_subscribe` (security-definer RPC; `push_subscriptions` is not readable through the API). Turning off calls `push_unsubscribe`. iPhone / iPad: only after Add to Home Screen (the panel says so); blocked permission and unsupported browsers get a short explanation. `public/manifest.webmanifest` + icons make the site installable.
- Only the owner sends: editor › News › **Send notification** calls the Edge Function `send-news-push` (`supabase/functions/send-news-push`, `verify_jwt` off, checks the user's token and the owner role itself). It pushes the post's title and the first 180 characters to every subscription, removes gone ones (404/410), sets `news.notified_at` and reports sent / failed / removed. The editor shows the subscriber count (`push_subscriber_count`, editors only).
- VAPID keys: generated by the Edge Function on first use and kept in `private.push_config` (service role only via `push_vapid_keys` / `push_vapid_init`); the public key is read with `push_vapid_public`. Never put the private key in the repo.

### Print QR display `/print/qr`
A4 portrait (210×297 mm), lemon background, "SCAN TO SEE WHAT'S INSIDE.", large real QR to `NEXT_PUBLIC_SITE_URL`, a list of what's on the site, "Questions about the build? Ask us — the team is right here.", prussian footer band with URL, Instagram, installer. Use `@page { size: A4; margin: 0 }` and print colours. Text is sized so it stays readable when the sheet is printed at A5 (smallest text 15pt on A4, about 10.6pt on A5).

## EMMA rule data (`lib/emma/`)

Installation matrix (max points per class; `—` = not judged):

| Criterion | E | S | M | X | X Unl |
|---|---|---|---|---|---|
| Presentation to the public | 10 | 10 | 10 | 10 | 10 |
| Bonus presentation to the public | — | — | 5 | 5 | 5 |
| Cleanliness | 6 | 6 | 6 | 6 | 6 |
| System / wiring diagram | 4 | 4 | — | — | — |
| System documentation | — | — | 10 | 10 | 10 |
| Explanation of system to the judges | — | — | 5 | 10 | 10 |
| Main fuse(s) present | 10 | 10 | 10 | 10 | 10 |
| All wires to components fused | — | 15 | 15 | 15 | 15 |
| Fuse value appropriate | — | 20 | 20 | 20 | 20 |
| Interior wires invisible | — | 5 | 5 | 5 | 5 |
| Wires properly terminated | — | — | 5 | 5 | 5 |
| Wire terminations protected | — | — | 10 | 10 | 10 |
| Wires protected from damage | — | — | 5 | 5 | 5 |
| All components securely mounted | 24 | 24 | 24 | 24 | 24 |
| Protection of speakers | 5 | 5 | 5 | 5 | — |
| Normal use of the vehicle | — | 6 | 6 | 6 | — |
| First optic impression | 10 | 10 | 10 | 10 | 10 |
| Craftsmanship | — | — | 10 | 50 | 50 |
| Design of interior | — | — | — | 5 | 10 |
| Design of trunk | — | — | — | 5 | 10 |
| Overall design of vehicle | — | — | — | — | 10 |
| Bonus points | — | — | — | 15 | 100 |
| **Total** | **69** | **115** | **161** | **231** | **325** |

Classes: E = Entry, S = Skilled, M = Master, X = Expert, X Unl = Expert Unlimited. **Write a unit test that the column sums equal the totals.**

Fuse table (VW75212, rating by smallest cable in the circuit):
0.5 mm²/20 AWG → 10 A · 1.0/17 → 15 A · 1.5/15 → 20 A · 2.5/13 → 20 A · 4.0/11 → 30 A · 6.0/9 → 50 A · 10/7 → 60 A · 16/5 → 100 A · 25/4 → 125 A · 35/2 → 175 A · 50/0 → 250 A · 70/2-0 → 300 A.

Other rules used in the UI: main fuse ≤ 40 cm from each positive battery post; all component fuses shown within 3 minutes total; explanation max 7 min (15 min X Unl), no videos, −1 pt per 30 s over; bonus max 3 pts per request (1 idea, +1 average or +2 good execution), Limited max 20 requests / 15 pts, Unlimited max 50 requests / 100 pts; sound improvements are not bonus.

## Data model (Supabase)

```
vehicle(id, name, model, year, category, class, event, dark_side_name, light_side_name, car_photo_path, car_photo_layout jsonb,
        history_photos jsonb, history_side_text, history_gallery jsonb, history_layout jsonb, page_layouts jsonb, home jsonb, hero_photos jsonb, dark_side_photo_path, light_side_photo_path, dark_side_points jsonb,
        light_side_points jsonb, motif_photo_path, motif_photos jsonb, motifs jsonb,
        statement, owner, installer, designer, tuner, instagram, website, updated_at)
milestones(id, when_label, title, body, photo_path, sort)
competitions(id, event, city, category, install_points, result, date)
components(id, key, title, role, type, brand, model, specs jsonb, photo_path, pdf_path, hotspots jsonb,
           in_system boolean, in_wiring boolean, sort)
wiring_links(id, from_key, to_key, cable_mm2, fuse_a)
tuning(id, driver, hpf_hz, lpf_hz, slope_db, time_align_ms, eq_bands, sort)
photos(id, area, code, caption, proves_criterion, path, sort)
craft_photos(id, category, caption, path, sort)
bonus_requests(id, no, code, "group", title, element, description, photo_path, submit boolean,
               idea boolean, execution int, strength ('strong'|'medium'|'weak'|'unlikely'), process jsonb, result jsonb, sort)
judge_evidence(criterion_key, ready boolean, note, updated_by, updated_at)
team(id, role, name, line, photo_path, sort)
moodboard_items(id, caption, path, sort)
partners(id, name, logo_path, url, logo_layout jsonb, sort)
before_after(id, view, before_path, after_path)
theme_zones(id, key, name, criterion, photo_path, media jsonb, elements jsonb, sort)
news(id, title, body, photo_path, url, published_at, notified_at, sort)
push_subscriptions(endpoint, p256dh, auth, created_at)   -- not readable through the API
page_views(id, path, visitor uuid, created_at)            -- not readable through the API
circuits(id, name, kind ('trunk'|'channel'), component_key, power_from, ground_from,
         power jsonb, ground jsonb, cables jsonb, wiring_hotspots jsonb, parts jsonb, sort)
```
- RLS: public `select` on all content tables; `insert/update/delete` only for authenticated editors (table `editors(user_id, role)` with `owner | editor`). Only `owner` can publish.
- Storage buckets: `photos` (public read), `pdfs` (public read). Resize uploads to max 2400 px, WebP.
- Saving is live (decided with the team): the owner's saves, including autosave, write `status = 'published'`, so the site shows them at once (fetched live in the browser, no rebuild). There is one copy of the content, so a draft status would take that part off the public site. Saves by a non-owner editor stay `draft` until the owner clicks **Publish editor changes** (RLS: only owners may publish). Public pages read only `published`.

## Editor (CMS) `/editor`

Login: passwordless one-time code by email (Supabase email OTP, `shouldCreateUser: false`; the Magic Link email template shows `{{ .Token }}` and a sign-in link). Sidebar: Overview · Vehicle & Story · Theme · Components · Photo Log · Bonus Requests · News · Traffic. Top bar: status ("Saved · live on the site"), **View public site**, **Save** (autosave every 10 s), and **Publish editor changes** only when a non-owner editor's saves are waiting.
- **Overview**: a card per public page (status, last edited by/when, Edit, Preview) + pre-event checklist + link to Judge Mode.
- **Vehicle & Story**: vehicle fields, category/class selects, dark/light side names, statement (≤ 80 words, counter), team & links (no timeline and no team cards: removed on purpose), Workshop card (Built by).
- **Components**: list on the left (select, add, reorder), form on the right: brand, model, type-specific spec fields, photo upload (transparent PNG), PDF upload, "Show in System / Wiring diagram" checkboxes; wiring link editor for cable size and fuse per link with an inline warning when the fuse exceeds the VW75212 table for that cable.
- No History section in the editor: the History page shows only the story, edited in Vehicle & Story.
- **Theme**: two sides (photo + up to 5 points each); motifs (one or more photos with + Add motif photo, motifs with meaning, pick the photo then click it to place each number); theme zones (add / reorder / remove; name, photos and videos, up to 8 theme elements each). No moodboard (removed on purpose).
- No tuning section (removed on purpose from the Installation page and the editor; the `tuning` table and `vehicle.tuning_*` columns are kept but unused).
- **Photo Log**: area tabs, slots with upload, caption, "Proves" select (criteria list), add slot, drag to reorder; craftsmanship close-ups (3 per category).
- **Vehicle & Story** also edits partner logos (name, logo, optional link, and the logo's position & size in its box: sliders with a live preview, stored in `partners.logo_layout`).
- Photo positioning: every uploaded photo has **Crop & position** (`components/editor/FocusPicker.tsx`): pick a shape (Original / Square / Portrait 3:4 / 4:3 / Wide 16:9), drag the crop frame over the photo, zoom 100–300 % to crop tighter, sliders, previews of each shape. Stored on the photo path as `#fp=x,y&z=150&a=16x9` (`a=orig` = the photo's own shape; `withCrop`, `cropStyle`, `photoShape`, `photoAspect` in `lib/photo.ts`: `object-position` plus `scale` around that point); the file stays whole. The 4:3 tab is shown when no shape is saved yet, and every change (drag, zoom, sliders, tab) saves the shape in view. The large view (lightbox) shows the photo cut to the chosen shape and zoom (whole when it has neither), centred in a photo area of fixed height so the window keeps its size while sliding; cards on the page keep their own shape around the same point. Photos shown whole (workshop logo, product photos) get zoom + point only (`cropMode="whole"`, `Placeholder cropWhole`). Diagram images stay uncropped (their clickable areas map to the whole image); the hero car, partner logos, theme side photos and History slider photos also have **Position & size**. The hero car photo has its own **position & size** per screen (desktop / phone; drag or sliders with a live preview), stored in `vehicle.car_photo_layout`.
- Public pages show a pencil on each editable section for signed-in editors (Edit mode bar can hide them); a pencil deep-links to the editor field.
- **Traffic** (all editors): visitors (distinct browsers) and page views per day for the last 30 days as a column chart (hover or arrow keys for a day, *Show as table*, **Download image (PNG)**: a 1080 × 1350 share image drawn in the browser on a canvas, `components/editor/trafficImage.ts`: wordmark, date range, the three totals, the 30-day chart and the site URL; no CSV), plus totals for today / 7 days / 30 days; days on Jakarta time (WIB). Counted by the site itself: `PageViewTracker` in the public layout calls `track_view(path, visitor)` (security-definer RPC, anon allowed; same visitor + page within 10 s is ignored) once per page opened, with a random id kept in localStorage (`ba-visitor`); no IP, no user agent, no cookies. Signed-in editors, automated browsers, `/editor` and `/print` are not counted. The editor reads `traffic_stats(p_days)` (editors only). Helpers and tests in `lib/traffic.ts`.
- **Bonus Requests**: table (code, name, group, element A–D, strength badge, photo, Submit, Edit) + drawer. "New request" offers a location picker (61-spot catalogue) or free text, element, strength, description, photo. Counter "Submitted n / max" with a warning above the class limit.
- **Live previews** (`components/editor/ScaledPreview.tsx`: the real public component drawn at screen width and scaled into the card, updating as the team types): Landing page text, Workshop card, Project statement, History gallery, Page layouts tabs, Theme two side cards / motifs / zones, the spec sheet of the component being edited, Photo log (follows the area tab), Craftsmanship close-ups (follows the category), and in the Bonus request drawer the request's row with Idea / Process / Result (clickable). Public pieces are shared components so preview and site never drift: `HomeSections` (StatementSection, WorkshopCard), `HeroHeadline`, `ThemeSides`, `ZoneCards`, `MotifMap`, `SpecPopover`, `PhotoLog`, `Craftsmanship`, `BonusList` (`preview` mode), `MediaGallery`.
- Every form: labels, inline Zod errors, autosave draft every 10 s, unsaved-changes guard.
- **Saves never undo changes made elsewhere** (`lib/editor/diff.ts`): the editor keeps the content as it loaded / last saved it and writes only the differences. The vehicle is updated field by field (only fields changed here); list tables write only rows edited or added here and delete only rows removed here, never rows created elsewhere. Every 45 s, on tab focus and before each save, it compares each table's latest `updated_at` with what it knows; tables changed elsewhere show a banner "Changed somewhere else … Reload" (Save and reload when there are unsaved edits).

## Accessibility & quality
- Real `<button>`, `<a>`, `<label>`; tab order follows the page; visible focus ring (amber on dark, prussian on lemon).
- Touch targets ≥ 44 px. `aria-pressed` on toggles, `aria-expanded` on product cards, `role="dialog"` on the spec popover.
- Diagrams also exist as a text list for screen readers.
- Lighthouse ≥ 90 on Performance, Accessibility, Best Practices, SEO for the public pages.
- Open Graph image and metadata per page.

## Build order
1. Scaffold Next.js + Tailwind + tokens + fonts; glass primitives; public layout (header, footer, orbs).
2. `lib/emma` data + tests (matrix sums, fuse lookup, bonus calculator).
3. Public pages with static placeholder data: Home → Installation (diagrams + popover) → Judge → History → Theme → Bonus.
4. Supabase schema, RLS, storage; swap static data for queries.
5. Editor: auth, shell, then Vehicle → Components → Photo Log → Bonus → Overview; draft/publish.
6. Print QR page, evidence-pack PDF, OG images, Lighthouse pass, deploy to GitHub Pages.
