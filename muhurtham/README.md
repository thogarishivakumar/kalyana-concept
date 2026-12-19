# Muhurtham Morning — Sri Laxmi Kalyana Mandapam

A design concept for Sri Laxmi Kalyana Mandapam, Armoor Road, Kanteshwar, Nizamabad 503002.
It is **not** the venue's live site, and it is not affiliated with or endorsed by the venue.
`noindex, nofollow` is set on every page.

Live path: <https://thogarishivakumar.github.io/kalyana-concept/muhurtham/>

---

## What is in this folder

```
muhurtham/
  index.html          the whole page, semantic HTML, works with JavaScript off
  css/base.css        tokens, fonts, reset, typography, focus, motion rules
  css/site.css        layout and components for the flat page
  js/main.js          progressive enhancement: mobile nav, motion toggle, WhatsApp message
  img/                the six venue photographs, responsive WebP, plus og.jpg
  fonts/              Cormorant Garamond and Noto Serif Telugu, self-hosted woff2
```

No CDNs, no build step, no framework. Open `index.html` through a local server
(`python3 -m http.server`) rather than `file://`, so the fonts and the
`srcset` sets resolve the way they do in production.

All asset paths are relative, so the folder works from any subpath.

## Stage one: the flat page

This is the complete, static, accessible page. There is no 3D in this stage.
The 3D acts (arrival depth portal, red-carpet aisle, mandap orbit, keepsake
gallery, dissolve to the booking form) come next, as an enhancement layer that
loads after first paint and leaves this page intact underneath.

## What was fixed from the live page

| Defect | What this build does |
| --- | --- |
| `.facts .note` was dark text on dark maroon | Facts sit on paper with ink and `#6b5344` secondary text (6.1:1). |
| "Three of these muhurthams begin before 6:45" was wrong | Now reads "Two begin before 6:45, and a third at 6:50." (times are 7:49, 6:50, 6:45, 6:43) |
| Visible `<placeholder>` text | All removed: handover and clear-out times, music stop time, cooking on site, functions a day, extra hours. The sentences were rewritten or dropped, not filled with guesses. |
| "One function a day" asserted, and contradicted elsewhere | Deleted. Nothing on the page claims how many functions run in a day. |
| Owner section with empty photo, name and quote | Removed entirely. There is no owner block on the page until the owner's own words exist. |
| No mobile navigation below 900px | Menu button with `aria-expanded`, focus moved into the panel, Escape closes it and returns focus, click outside closes it. Links stack at 48px tall. |
| Gallery cropping, empty last cell, blurry upscaled photos | Six photographs in a 12-column asymmetric grid, natural aspect ratios, no `object-fit` cropping, every display width capped to the intrinsic file width, and no empty cell (5+7, 7+5, 6+6). |
| Full-bleed hall image needed a wider source | The hall photograph (1400×644) is no longer full-bleed; it is capped at 553px wide in the grid. |
| Gold ritual labels at 2.6:1 | Ritual labels use `#6f5620` on paper and tint (5.3:1 or better). Brass `#a8873f` is now used only for rules and ornament, never for text. |
| Gallery captions and placeholder labels too light | Captions use `#6b5344` (6.1:1 on paper, 5.4:1 on tint). |
| "no screen" beside a photo that shows a screen | The caption no longer makes that claim, and the alt text names the screen that is in the frame. |
| Missing lang attributes, social tags, alt text | `lang="te"` on every Telugu span; Open Graph and Twitter tags with absolute URLs and a 900×750 hero image; alt text describes each photograph. |

The sample muhurtham dates are kept, and they stay labelled as sample panchang
dates for Hyderabad, with the caveat that each family's purohit sets the final
muhurtham.

## Facts and their source

Venue facts, rooms, parking, dining seats, rate and house rules come from the
venue's Mandap.com listing, read on 19 December 2026. The six photographs are of
this hall, taken from its public Google listing. Nothing on the page is invented:
where the listing is silent, the page stays silent.

Photograph files and their intrinsic sizes (nothing is ever upscaled):

| File stem | Intrinsic | What it shows |
| --- | --- | --- |
| `hero-gate` | 900×750 | the golden entrance arch and lawn |
| `front` | 900×506 | the building and parking from Armoor Road |
| `aisle` | 1200×917 | the red carpet aisle to the stage |
| `seats` | 1200×912 | seating between the pillars, balcony above |
| `floral` | 640×748 | the dressed mandap |
| `floor` | 1400×644 | the hall from the back row |

Each is served at up to three widths (WebP, quality 82) with `width` and
`height` attributes, so the layout never shifts and no file is stretched past
its own pixels.

## One open question for the venue

Under **Sumuhurtham**, the Telugu label reads **జీలకర్ర బెల్లం**, the
jeelakarra-bellam rite. That is how the live page had it, so it was carried over
rather than silently "corrected" to సుముహూర్తం. Worth confirming with the owner
before this goes anywhere near him.

## Accessibility

- WCAG 2.2 AA colour: body and secondary text at 4.5:1 or better on every
  background it sits on; brass is decoration only.
- Real heading order: `h1` once, `h2` per section, `h3` per moment, `h4` for the
  Telugu name of each moment, so both languages carry real headings.
- Skip link, visible `:focus-visible` outlines, 44px minimum tap targets.
- The mobile menu is a disclosure with `aria-expanded`/`aria-controls`, closes on
  Escape and returns focus to the button.
- Motion: the page respects `prefers-reduced-motion` on first visit and has an
  always-visible motion toggle that persists the choice. The gentle rise on
  scroll is a CSS `view()` timeline, so content is never hidden if the browser
  or the reader's setting does not run it.
- Without JavaScript the page is complete: all six photographs, all copy, a real
  WhatsApp link already carrying the honest default message, and the call link.

## The WhatsApp message

The button is a real anchor, so it works with JavaScript off. It opens
`wa.me/919440752808` with one of exactly two messages:

- both fields valid: `Namaste, I would like to enquire about a muhurtham on {date} for about {guests} guests.`
- anything else: `Namaste, I would like to check availability at Sri Laxmi Kalyana Mandapam.`

Bracketed placeholders are never sent. The message that will be sent is printed
under the button as you type. The Call/WhatsApp bar hides itself while the form
is on screen, so it never covers the form.

## SEO and social

Title and description in English, `theme-color` paper, canonical URL, Open Graph
and Twitter `summary_large_image` with absolute URLs and `og.jpg` (900×750), so
WhatsApp renders a rich preview. `robots: noindex, nofollow` stays on.

## Credits

Cormorant Garamond and Noto Serif Telugu are served from this folder as woff2
files under the SIL Open Font License. No third-party requests are made at
runtime.
