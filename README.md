# The Cardinal Reserve

Marketing site for The Cardinal Reserve — twelve boutique short-term suites at
700 Frederica Street, Owensboro, Kentucky.

## Running locally

The site is plain static HTML. A small Node server is included:

```bash
node .claude/serve.js
```

Then open <http://localhost:8766>. The server resolves extensionless routes,
so `/listings` and `/listings.html` both work.

In Claude Code, `.claude/launch.json` starts the same server as a named
preview configuration (`cardinal-reserve`).

## Pages

| File | Route | Contents |
|---|---|---|
| `index.html` | `/` | Hero, featured suites, gallery, downtown preview |
| `listings.html` | `/listings` | All twelve suites, filterable by floor |
| `explore.html` | `/explore` | Restaurants, bars, mornings, attractions |
| `faq.html` | `/faq` | Guest FAQ |
| `contact.html` | `/contact` | Inquiry form and host contact |

Plus `sitemap.xml` and `robots.txt` at the root.

## Editing

Each page is ordinary HTML — open it and edit the markup directly.

Two card lists are **pre-rendered into the HTML** so they exist without
JavaScript (crawlers need to see them):

- `listings.html` — the twelve suite cards, inside each
  `.listings-grid[data-floor]`
- `explore.html` — the nineteen place cards, inside `#grid-eat`,
  `#grid-drinks`, `#grid-morn`, `#grid-attr`

Each page also keeps its source data (`LISTINGS`, `PLACES`) and its
`cardHtml` / `placeHtml` template functions in a `<script>` near the bottom.
**Changing the data alone will not change the page** — the render call runs
only when the pre-rendered markup is missing. After editing the data, either
update the matching card markup by hand, or delete the cards from the grid
and reload so the script regenerates them, then paste the result back in.

## Suites and booking

Suite cards are driven by the `LISTINGS` array in `listings.html`. Each entry
carries a Lodgify `rental-id`; the booking widget is configured once in a
`:root` block (cardinal red, `#5e0001`), so pasted Lodgify snippets only need
their rental ID — ignore the yellow default colours those snippets ship with.

## Images

`Assets/` holds the originals plus the web-sized files the pages reference.

- Page imagery is WebP, each file under 200 KB.
- `Assets/HomeHero.jpg` stays JPEG: it is the `og:image`, and Facebook and
  iMessage do not reliably render WebP link previews.
- A few suite photographs stay JPEG because they are already smaller than
  WebP can manage.
- `Assets/Explore/web/` holds the 16:9 crops (1440x810) for the Explore cards.
- Files named with a twelve-character hex stem were extracted from the old
  bundles; the name is a content hash, so replacing one means updating the
  reference too.

## SEO and analytics

- Titles, meta descriptions, headings, address and telephone number are in the
  raw HTML. The site was previously a JavaScript bundle that unpacked itself in
  the browser, which left crawlers with almost nothing; that is no longer true,
  and it should stay that way.
- Each page declares a canonical URL; `sitemap.xml` lists the same five URLs.
- Fathom Analytics (site `VMKNJITP`) is loaded deferred on every page. Fathom
  reports the canonical URL, so local testing shows up as production traffic.
