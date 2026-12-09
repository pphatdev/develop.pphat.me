# develop.pphat.me Design

The visual design of develop.pphat.me as it is built today. The landing page at `/` defines the design language. Its styles live in the `STYLES` string in [`src/features/home/components/home.view.ts`](src/features/home/components/home.view.ts). The language follows the pphat.me registry design system ([github.com/pphatdev/registry.pphat.me](https://github.com/pphatdev/registry.pphat.me), `design.md`).

The sample docs page at `/docs` does not use this language yet; see [The `/docs` page](#11-the-docs-page).

---

## 1. Principles

- **Technical, like a schematic.** Square hairline frames, corner brackets, rulers and numbered labels make the page read like a drawing of the system it documents.
- **Monospace for the machine, sans-serif for people.** Paths, methods, labels, numbers and code are set in JetBrains Mono. Headings and body copy are set in Plus Jakarta Sans.
- **Colour carries meaning.** Most of the page is neutral. Green marks the brand and things that succeeded or are live. Sky blue marks anything in flight: requests, links and the base URL. Amber and red are kept for warnings, auth and destructive methods.
- **No scripts.** The landing page is HTML, CSS and declarative SVG (SMIL) only. Its Content Security Policy is `script-src 'none'`, so every interaction and animation must work without JavaScript.
- **Motion is optional.** Every animation stops under `prefers-reduced-motion: reduce`, and the page still reads correctly when it does.

---

## 2. Colour

Colours are CSS custom properties written in `hsl()`. The light set sits on `:root`. The dark set applies under `prefers-color-scheme: dark`, or on any element with the `.dark` class.

### Core tokens

| Token | Light | Dark | Used for |
| :--- | :--- | :--- | :--- |
| `--background` | `hsl(150 10% 93%)` | `hsl(212 22% 6%)` | Page background |
| `--foreground` | `hsl(200 20% 10%)` | `hsl(210 20% 96%)` | Body text, solid buttons |
| `--card` | `hsl(150 12% 96.5%)` | `hsl(212 20% 9%)` | Panels, fact cells, explorer |
| `--muted` | `hsl(160 10% 89.5%)` | `hsl(212 16% 13%)` | Hover and selected rows, chips, wordmark |
| `--muted-foreground` | `hsl(200 8% 38%)` | `hsl(212 10% 66%)` | Secondary text, labels, corner brackets |
| `--border` | `hsl(160 8% 82%)` | `hsl(212 14% 18%)` | Every hairline and grid gap |
| `--primary` | `hsl(162 88% 26%)` | `hsl(158 64% 52%)` | Brand green: `//` in kickers, selected markers, status light |
| `--ring` | `hsl(162 80% 32%)` | `hsl(158 64% 52%)` | Focus outline |
| `--accent` | `hsl(156 40% 89%)` | `hsl(160 40% 13%)` | Reserved; not used by any rule yet |
| `--success` | `hsl(152 60% 36%)` | `hsl(152 60% 50%)` | Reserved; not used by any rule yet |
| `--warning` | `hsl(38 85% 42%)` | `hsl(38 92% 60%)` | `auth` badges, `PUT` / `PATCH`, cache `MISS` |
| `--danger` | `hsl(0 70% 45%)` | `hsl(0 80% 66%)` | `admin` badges, `DELETE` |
| `--sky` | `#38bdf8` | `#38bdf8` | In flight: request packets, links, base URL, scan line |

### Code surfaces

Terminals, the trace panel and the explorer's example column are always dark in both schemes.

| Token | Value | Used for |
| :--- | :--- | :--- |
| `--code` | `hsl(212 24% 7%)` | Terminal background |
| `--code-header` | `hsl(212 20% 10%)` | Terminal and trace title bars |
| `--code-border` | `hsl(212 14% 18%)` | Lines inside code surfaces |
| `--code-foreground` | `hsl(210 20% 90%)` | Code text |
| `--code-muted` | `hsl(212 10% 56%)` | Comments, line numbers, notes |

Syntax colours:

| Class | Colour | Meaning |
| :--- | :--- | :--- |
| `.c` | `--code-muted` | Shell comment |
| `.k` | `hsl(158 64% 52%)` | Command (`curl`) |
| `.s` | `--sky` | String / URL |
| `.f` | `hsl(38 92% 65%)` | Flag (`-H`) |
| `.jk` | `--code-foreground` | JSON key |
| `.js` | `--sky` | JSON string |
| `.jn` | `hsl(38 92% 65%)` | JSON number |
| `.jl` | `hsl(158 64% 52%)` | JSON literal (`true`, `null`) |

### Meaning colours

| What | Colour |
| :--- | :--- |
| `GET` | `--get`: brand green (`hsl(162 88% 26%)` light, `hsl(158 64% 52%)` dark) |
| `POST` | `--post`: `hsl(199 89% 40%)` light, `#38bdf8` dark |
| `PUT`, `PATCH` | `--warning` |
| `DELETE` | `--danger` |
| Access `auth` | `--warning`, outlined badge |
| Access `admin` | `--danger`, outlined badge |
| Access `optional` | `--muted-foreground`, outlined badge (`opt`) |
| Access `public` | No badge |
| Response / success in the hero | `hsl(158 64% 52%)` |
| Request in flight | `--sky` |

### Always-dark parts

- The hero carries `class="hero dark"`, so it uses the dark set in both schemes.
- The floating nav uses fixed dark values, not tokens: `hsl(212 20% 9% / .95)` background, `hsl(212 14% 18%)` border, `hsl(212 10% 66%)` text.
- The sections below the hero follow the visitor's colour scheme.

---

## 3. Typography

| Role | Family | Weight | Size |
| :--- | :--- | :--- | :--- |
| Body | Plus Jakarta Sans (`--sans`) | 400 | `15px / 1.6` |
| Section heading `h2` | `--sans` | 700 | `clamp(28px, 4vw, 40px)`, line-height 1.1, letter-spacing `-.03em` |
| Panel heading `h3` | `--sans` | 600 | 15px (facts), 22px (explorer) |
| Intro paragraph `.intro` | `--sans` | 400 | 16px, `--muted-foreground`, max 560px wide |
| Kicker `.kicker` | JetBrains Mono (`--mono`) | 500 | 12px, letter-spacing `.04em` |
| Uppercase micro-label | `--mono` | 500–600 | 9.5–11px, letter-spacing `.08em–.16em`, uppercase |
| Code, paths, readouts | `--mono` | 400–500 | 11–13px |
| HTTP method `.m` | `--mono` | 700 | 10.5px, letter-spacing `.06em` |
| Wordmark | `--mono` | 800 | `clamp(2.5rem, 12.4vw, 14rem) / .8`, letter-spacing `-.06em` |

- Both families load from Google Fonts: JetBrains Mono 400–800 and Plus Jakarta Sans 400–700.
- The fallback stacks are `ui-sans-serif, system-ui, …` and `ui-monospace, SFMono-Regular, Menlo, Consolas, monospace`.
- Headings are sentence case and usually end with a full stop: "One request away.", "What you can ask for.", "Readable by machines."
- Labels are lowercase in the markup and set uppercase by CSS where needed.

---

## 4. Layout and Shape

- **Container:** `.container` is centred, `max-width: 72rem` (1152px), with `24px` side padding. The endpoint explorer breaks out into `.wide`, with 24px padding, 48px from 1312px wide and 16px below 900px.
- **Section rhythm:** `section.block` has `96px` vertical padding and a hairline bottom border. The footer starts with `88px` top padding.
- **Square corners.** Nothing has a border radius except the circular parts of the hero (edge hub, orbits, packets).
- **Hairlines:** every border is `1px solid var(--border)`. Dividers *inside* a panel are `1px dashed`, and leader lines are `1px dotted`.
- **Hairline grids:** grouped cells are drawn as a grid with `gap: 1px` and `background: var(--border)` over cells with their own background. The grid gaps become the dividing lines. Used by `.qs`, `.facts`, `.explorer` and `.fgrid`.
- **Shadows** appear only on floating or glowing parts: the nav, the CTA's hover glow, the edge hub and the lit stage cards.

---

## 5. Motifs

These recur across the page and are what make it recognisable.

| Motif | How it is built | Where |
| :--- | :--- | :--- |
| **Corner brackets** | `BRACKETS`: four `<i class="br …">` corners, 10×10px, 1px `--muted-foreground` at 55% opacity, on any `position: relative` frame | Nav, CTA, readout, cells, quickstart, links, footer grid, avatar, stage cards |
| **`//` kicker** | `<div class="kicker"><b>//</b> label</div>`, with the `//` in `--primary` | Above every section heading |
| **Numbered labels** | Two-digit numbers set in `--mono`, muted: `01 Home`, `01 JSON in, JSON out`, `[01] api` | Nav, facts, links, footer columns, explorer list, trace lines |
| **Rulers** | Repeating linear gradients: a major tick every 96px and a minor tick every 24px, in `hsl(212 10% 66% / .3)` | Hero edges (`.ruler`), and the sides of `section.block.ruled` |
| **Cells / readouts** | A bordered strip of `label · value` pairs, with the label as an uppercase micro-label | `.cells` in section heads, `.readout` under the hero |
| **Status light** | A 7×7px square in `--primary` | Footer status line, CTA dot |
| **Wordmark** | Huge monospace text in `--muted`, cropped by the footer's bottom edge, `aria-hidden` | Footer (`DEVELOPMENT`) |
| **Logo** | `</>`-style chevrons and slash (`LOGO_PATH`), drawn in brand green | Nav, edge hub, favicon |

---

## 6. Components

### Navigation (`.nav`)
- Fixed, centred, 16px from the top, 48px tall, always dark, with a blurred backdrop and corner brackets. It slides in from the left on load.
- Each link is an uppercase 11.5px mono label with a muted number. A 2px underline grows from the centre on hover.
- The current link (`aria-current`) gets a `--muted` background and a full-width brand-green underline.
- Icon links (GitHub, pphat.me) sit after a 1px divider.

### Hero
- Always dark, with rulers on the left, right and top edges. Minimum height is `max(760px, min(100svh, 920px))`.
- **Flow board (`.fboard`):** five stages connected by animated wires: `01 user device`, `02 blog post`, `03 hono · edge`, `04 api` and `05 db`.
  - Each stage is a dark, translucent card with corner brackets, a square status dot and a line icon.
  - The edge stage is a round hub, with the logo, two slowly spinning orbits, a pulsing glow and the serving Cloudflare data centre (`colo`).
- **Trace panel (`.trace`):** a dark terminal-style panel. It shows the request (→, sky) and response (←, green) line by line for the scenario that's playing. Tabs list the three scenarios.
- **CTA (`.cta-btn`):** a light, solid, square button with brackets offset 6px outside it. It has three parts: a status dot, a label and the URL. On hover it turns transparent with a green glow, and the URL turns sky.
- **Readout (`.readout`):** `base · rev · format · license`, with `/v1/api` in sky.

### Section head (`.sec-head`)
A kicker, `h2` and intro on the left, with a `.cells` readout aligned to the bottom right.

### Terminal (`.term`)
- A title bar (`.term-bar`) shows the shell and file name on the left and a count on the right.
- The body is a `pre` at 13px with line-height 1.85, using the syntax classes above.

### Facts (`.facts` / `.fact`)
- Three stacked cells next to the terminal, in a hairline grid.
- Each has a numbered `h3` and a muted paragraph.
- Inline `code` uses `--muted` with a hairline border. The `.chip` class has the same style but is not used yet.

### Endpoint explorer (`.explorer`)
- A sidebar of features with a panel for the selected one, about one viewport tall (620–1100px).
- **Selection without scripts:** each feature has a visually hidden radio input (`.ex-radio.sr-only`) next to a `label`. Generated `:checked ~` rules show the matching panel and mark its label with a 2px `--primary` bar. Keyboard focus on the radio outlines the label.
- **Sidebar rows:** number, title, a dotted leader and a count.
- **Request list (`.ex-list`):**
  - Each row shows the method, the path with the `/v1/api` prefix dimmed, the request name and an access badge.
  - The featured request gets a 2px sky bar.
- **Example column (`.ex-demo`):** a dark code surface with a sticky title bar, a `curl` example, the query parameters, and an example JSON response when one is allowed.

### Link list (`.links`)
Bordered rows of number, path and note, in mono. On hover the row background turns `--muted`.

### Buttons (`.btn`)
- 44px tall and square, with a 13px mono label and a 1px `--foreground` border.
- `.solid` is filled with `--foreground` and fades to 85% opacity on hover.
- `.ghost` is outlined and gets a `--muted` background on hover.

### Footer
- **End block (`.eof`):** a kicker, `h2`, a dark `$ curl …` command line and the two buttons.
- **Footer grid (`.fgrid`):** three columns: `[01] api`, `[02] source` and `[03] created by`.
- **Author card:** the avatar is greyscale at 80% opacity and turns to full colour on hover or focus.
- **Status line:** status light, `api.pphat.me · rev v… · license MIT`, and the copyright.
- **Wordmark:** last, cropped by the bottom edge.

---

## 7. Motion

| Animation | Detail |
| :--- | :--- |
| Hero replay | Three scenarios ("Read an article", "Send a message", "Repeat visit") of 9.5s each, a 28.5s loop. A packet takes 0.55s per hop and pauses 0.45s at each stage. |
| Packets | SVG `<animateMotion>` along the request and response lanes. Requests are sky, responses green, each with a soft halo. |
| Wires | Dotted strokes (`stroke-dasharray: 1.5 9`) flowing at `1.2s` per cycle. |
| Stage lighting | The registered custom properties `--lit` and `--scan` are animated by generated keyframes. While a packet is on a stage, its border, dot and icon fade toward sky and a scan band sweeps across it: left to right on the way out, right to left on the way back. Stages the request never reaches show `skipped`. |
| Trace | Lines appear one by one in step with the packet. |
| Edge hub | Orbits rotate every 28s and 46s (the second one in reverse). The glow pulses every 3s. |
| Nav entrance | Slides in 160px from the left, `.8s cubic-bezier(.2,.8,.2,1)`, after a `.15s` delay. |
| Hover | Colour and background transitions of `.15s–.25s`. The avatar changes over `.5s`. |

Under `prefers-reduced-motion: reduce`:
- All animations and transitions are turned off, and smooth scrolling is disabled.
- Packets are hidden.
- The first scenario's trace and tab are shown statically.

All the timing is generated from the scenario data (`SCENE`, `HOP`, `DWELL`, `timing()`, `flowKeyframes()`), so changing a scenario re-times the whole replay.

---

## 8. Responsive Behaviour

| Width | Changes |
| :--- | :--- |
| ≥ 1600px | The explorer body gives the request list slightly more room (`1.1fr : 1fr`). |
| ≥ 1312px | `.wide` padding grows to 48px. |
| ≤ 900px | Nav numbers and ruler numbers hide. The flow board becomes a vertical stack with dashed connectors and no wires. The trace goes to one column. The quickstart, llms and footer grids go to one column. The explorer stacks: its sidebar becomes a horizontal scrolling tab row with the selection bar on the bottom edge. |
| ≤ 640px | The nav shows only the current link and the icons. The readout and cells wrap into two columns, and the CTA tightens. |

---

## 9. Accessibility

- **Focus:** a `2px solid var(--ring)` outline, offset 2px, on `:focus-visible` everywhere. Explorer labels show it inset when their radio has focus.
- **Screen readers:**
  - The hero's visual board is `aria-hidden`.
  - The real `h1` and summary are in `.sr-only` text.
  - The wordmark is `aria-hidden`.
  - Icon links have `aria-label`s.
- **Explorer:** radio inputs give it native keyboard support (arrow keys move between features), and each input points to its panel with `aria-controls`.
- **Contrast:** secondary text uses `--muted-foreground`, not lowered opacity, except for the dimmed `/v1/api` prefix, which repeats information already in the base URL.

---

## 10. Constraints

- **No JavaScript on `/`.** The route returns the HTML string from `renderHome()` with `script-src 'none'`. Anything interactive has to use CSS states (`:checked`, `:hover`, `:focus-visible`) or SMIL.
- **External resources** allowed by the policy: styles from `fonts.googleapis.com`, fonts from `fonts.gstatic.com`, and images from `https:` or `data:`. Styles are inline (`style-src 'unsafe-inline'`), and the favicon is an inline SVG data URI.
- **Escape all dynamic text.** Values such as `version` and `colo` go through `escapeHtml()` before they reach the page.
- **Content comes from data.** Endpoints come from `collection.generated.ts` (regenerate it with `pnpm docs:home`), and the hero scenarios come from `SCENARIOS`. Change the data, not the markup.

---

## 11. The `/docs` Page

[`src/features/docs/components/DocsPage.tsx`](src/features/docs/components/DocsPage.tsx) is a sample page rendered through React and the root shell. It uses Tailwind and the starter styles in [`src/styles.css`](src/styles.css), not the system above:

| | Landing page (`/`) | Docs page (`/docs`) |
| :--- | :--- | :--- |
| Rendering | Server HTML string, no scripts | React, hydrated |
| Fonts | Plus Jakarta Sans, JetBrains Mono | Manrope (`--font-sans`), Fraunces (`.display-title`) |
| Palette | Neutral with green, sky, amber and red | Starter "sea / lagoon / palm" palette (`--sea-ink`, `--lagoon`, `--palm`, …) |
| Shape | Square hairlines, corner brackets | Rounded, soft-shadow panels (`.island-shell`, `rounded-2xl`) |

To bring `/docs` in line, move the tokens in §2–§4 into `src/styles.css` (as Tailwind `@theme` values) and rebuild the page from the components in §6. The starter palette and fonts can then be removed.
