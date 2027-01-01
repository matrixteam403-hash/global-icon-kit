# Global Icon Kit

[![Live site](https://img.shields.io/badge/Live-site-0f766e?style=flat-square&logo=githubpages&logoColor=white)](https://matrixteam.cv/global-icon-kit/) [![Telegram](https://img.shields.io/badge/Telegram-matrixteam403-26A5E4?style=flat-square&logo=telegram&logoColor=white)](https://t.me/matrixteam403) [![License: MIT](https://img.shields.io/badge/License-MIT-yellow?style=flat-square)](LICENSE)

A free, open-source icon gallery with **1,671 icons** in two complete packs,
**Regular** and **Solid**. Every icon is a scalable **SVG** with a transparent
**PNG** export. The site is bilingual (**Persian / English**), works offline and
needs no build step.

Icons come from [Iconoir](https://github.com/iconoir-icons/iconoir) (MIT).

**Live:** https://matrixteam.cv/global-icon-kit/

## Features

- **Bilingual UI, Persian first.** FA/EN switch that also updates `lang`/`dir`,
  the page title, meta description and Open Graph tags. Persian (RTL) is the
  default; English is LTR.
- **Search that understands Persian.** Matches icon names, tags, categories
  (FA or EN) and about 190 Persian synonyms, so «فلش» finds arrows and
  «وای فای» finds wifi. Every word in a multi-word query must match: each
  word keeps its own synonyms, so «فلش خانه» only finds an icon that is both
  an arrow and a home (none, so the empty state shows) instead of mixing
  unrelated results. Arabic ي/ك, diacritics, ZWNJ and Persian digits are
  normalized, and English typos still match by consonant skeleton or one
  wrong letter (ranked below exact matches). Typing filters the gallery
  live (debounced); Enter jumps to it. Each suggestion is an ARIA option
  with `aria-selected`, so screen readers follow the arrow keys.
- **Search suggestions.** As you type, the header shows up to 7 matching
  icons with the matched part of the name highlighted, plus a "show all"
  row. Suggestions follow the pack you selected (Regular, Solid or All) and,
  on the gallery, the active category: the "show all" count is the number
  you get after Enter. If the category has no match but the pack has matches
  in other categories, the only row is "Search all categories: N results"
  and Enter goes there, so the count and the result never disagree.
  With no match it shows a "Did you mean" word and example queries as
  chips that fill the box. After the list closes, ArrowDown or ArrowUp opens
  it again; the active row is only set while the list is open.
- **Filters with shareable URLs.** Category, pack and sort live in the address
  (`#/?q=…&cat=…&v=…&sort=…`). Broken filter links are cleaned up, an
  unknown `#/…` route goes back to the gallery and repairs the address, and
  a malformed `%`-escape in an icon link shows the 404 page instead of
  throwing an error. "Back" returns to the same gallery position.
- **Two packs.** Regular (1,383) and Solid (288) plus an "All" view.
- **Gallery.** 46 categories with counters, sort A–Z, Z–A and Newest, quick SVG/PNG
  download on every card, "show more" in pages of 60 (hidden when everything
  is already shown). On screens up to 720 px the category row shows the first
  six chips; when a category link opens one of the hidden categories, the row
  opens and scrolls the active chip into view. Category counters always count the current search and
  active pack, not the category you selected, so switching categories shows
  the real number for each one.
- **Helpful empty state.** When the selected category has no results but the
  same search has matches in other categories, the empty state says how many
  matches exist elsewhere and offers a single button to search all categories
  (`Search all categories (N)`). When a typo has no match in the current pack
  and category, the empty state offers the nearest real word
  (`Did you mean “trash”?`) and one click searches it.
- **In-page links.** Section links (`#guide`, `#logos`, `#download`) and menu
  or drawer links scroll with the real header height as offset, also on small
  screens where the header is taller than the CSS scroll padding.
- **Icon page.** Cover, downloads, spec table (file sizes, other-pack twin),
  breadcrumbs that keep the pack you came from,
  in-browser conversion to PNG/WebP/JPG from 256 to 4096 px, a one-click ZIP of
  the icon's SVG and PNG, preview on four backgrounds and at 16–128 px,
  HTML/Symbol/React/Vue/Markdown/CSS snippets with copy buttons,
  related icons (the tab count shows the full related total, not just the
  12 previewed), previous/next with ← → keys.
- **Tile backgrounds.** Auto, dark (icons inverted to white) or light.
-   **Accessibility.** Keyboard support (`/` search, ← → icons, arrow keys plus
  Home/End in the tab list, `Esc` closes menus and the drawer and returns focus
  to the menu button, `Tab` stays inside the open drawer), ARIA roles and
  labels, visible focus rings, scroll snapping on the
  icon tabs, a skip link that comes
  first in the Tab order and jumps past the header, and
  `prefers-reduced-motion` turns every animation off. Tiles fade in on load,
  each page gets a short entrance animation, and the mobile drawer slides in and
  out with a short stagger on its sections. Opening the drawer moves focus to
  its first link and the burger label changes to "Close menu".
- **Responsive.** 320 px to 2560 px with no horizontal overflow, in both
  RTL and LTR, and at 200% zoom. On phones the category row shows 6 chips with
  an "All categories" toggle, and the sort select shrinks to fit the row.
- **PWA.** Installable via `manifest.webmanifest`; `sw.js` caches the shell for
  offline use and removes old caches on activate.
- **Bilingual without losing your place.** The FA/EN switch keeps the scroll
  position on the home page and on an icon page, so you stay where you were.
  On an icon page, previous/next arrows and the ← → keys follow the
  reading direction: in Persian (RTL) right means previous, left means next.
- **Sticky header and sidebar.** The header stays on top while you scroll. On a
  tall icon page the download column stays in view too. The page clips
  sideways overflow without breaking either one, and the Newest sort keeps a
  position map, so its compares stay fast.
- **Your preview choice sticks.** The icon-page preview background
  (dark, light, checker or red) is saved and reused on the next icon,
  like the tile background. The last conversion format and size are
  remembered too, and every category link on an icon page keeps that
  icon's pack (Regular or Solid), so a saved pack never swaps it.
  The last icon-page tab (preview, code or related) is remembered too. The last pack you picked
  (Regular, Solid or All) is remembered for a plain address too, and so is
  the last sort order. A pack or sort named in the address itself is saved
  as the last pick, so a shared link does not get lost on the next visit.
  The number of icons shown with "show more" is remembered too, and
  re-clicking the active category or pack no longer collapses the list.
  A failed
  file fetch no longer gets zipped or converted as if it were the icon, and
  pressing Escape in the search box a second time clears the query. Previous/next fall back to
  the whole pack when a category has only one icon in that pack, so the
  arrows never point at the icon itself. The "Copy SVG code"   button shows a check mark until the copy lands. Closing an already-closed
  mobile drawer no longer makes it flash for a moment on every navigation.
- **Clear states while loading.** The page starts with a skeleton and
  `aria-busy` on the main region until the data arrives. An empty result
  shows an icon, a short message and a clear button, announced to screen
  readers. If the data fails to load, the error page offers a retry button
  and follows the FA/EN switch. Converting and ZIP buttons are disabled and
  read "Converting…" / "Building ZIP…" while they work, and the "show more"
  progress bar animates. Empty and 404 panels rise in gently, and reduced
  motion turns that off.
- **Fresh assets, every round.** The stylesheet and script carry a `?v=`
  version, and `sw.js` bumps its `CACHE` name, so updates reach visitors
  even when a browser or proxy holds the old files. Icon-page tab panels
  replay their entrance animation on every switch, and the hero numbers
  count up only once per session.

## Structure

| Path | What it is |
| --- | --- |
| `index.html` | Page shell, header, footer, inline SVG icon sprite |
| `styles.css` | All styles (dark charcoal theme with a red accent) |
| `app.js` | Application logic, i18n, search, router (vanilla JS) |
| `sw.js` | Service worker: offline cache |
| `manifest.webmanifest` | PWA manifest |
| `data/icons.json` | Gallery index: `id`, `name`, `slug`, `category`, `categoryEn`, `variant`, `svg`, `png`, `tags`, `svgSize`, `pngSize` |
| `icons/svg/`, `icons/png/` | Icon files, under `regular/` and `solid/` |
| `download/global-icon-kit-all-formats.zip` | Full package: SVG + PNG 512 px + `list.csv` + LICENSE |
| `fonts/` | Vazirmatn variable font and its license (SIL OFL 1.1) |
| `tools/build_icons.py` | Build script that regenerates everything from an Iconoir checkout |
| `og-image.png` | Social share image |
| `.nojekyll` | Disables Jekyll on GitHub Pages |

## Commands

There is no build step. Everything is static.

```bash
# run locally
python3 -m http.server 3000        # then open http://localhost:3000

# syntax check
node --check app.js
node --check sw.js

# run focused regression tests
node --test tests/*.test.js

# list the icon files and their sizes (read only)
find icons -name '*.svg' | wc -l

# check the ZIP contents
unzip -l download/global-icon-kit-all-formats.zip | tail -1

# rebuild icons, data and ZIP from an Iconoir checkout
pip install cairosvg
python3 tools/build_icons.py --source /path/to/iconoir
```

## Publish (GitHub Pages)

1. Push the repository to GitHub.
2. Settings → Pages → Deploy from branch `main`, folder `/` (root).
3. The custom domain `matrixteam.cv` is set in the Pages settings; the site
  lives at `/global-icon-kit/`.

## Troubleshooting

- **Icons do not show.** Open the page through a web server (see Commands).
  `icons.json` is loaded with `fetch`, which some browsers block on `file://`.
- **Old version after an update.** The service worker serves cached files
  first for pages. Reload once, or clear site data. Bump `CACHE` in `sw.js`
  to force a full refresh for every visitor.
- **Persian search finds nothing.** Try the English word or a shorter
  prefix. A synonym must exist in `SYNONYMS` in `app.js`.
- **The page is in the wrong language.** Add `?lang=fa` or `?lang=en` to the
  URL, or use the FA/EN switch. The choice is saved in `localStorage`.
- **The ZIP download is slow.** It is about 16 MB.
- **A download link 404s.** Check that `icons/` and `download/` were pushed
  with the repository (not ignored by `.gitignore`).

## More open-source icon sets

The footer also links to other well-maintained, free icon sets (official
sites; license in brackets). Their icons are **not** bundled here.

- [Lucide](https://lucide.dev/) (ISC)
- [Tabler Icons](https://tabler.io/icons) (MIT)
- [Heroicons](https://heroicons.com/) (MIT)
- [Phosphor Icons](https://phosphoricons.com/) (MIT)
- [Bootstrap Icons](https://icons.getbootstrap.com/) (MIT)
- [Material Symbols](https://fonts.google.com/icons) (Apache 2.0)

## License

Site code: MIT. Icons: Iconoir project, MIT License —
https://github.com/iconoir-icons/iconoir/blob/main/LICENSE
