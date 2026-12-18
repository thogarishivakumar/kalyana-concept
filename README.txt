Sri Laxmi Kalyana Mandapam - design concept
===========================================

WHAT THIS IS
A private design concept for a Nizamabad wedding venue. It is not a live site,
it is not published anywhere, and it is not affiliated with the venue. The
footer carries a "design concept" marker and the enquiry form is deliberately
not connected to anything.

HOW TO OPEN IT
Open index.html in a browser. No server, no build step, no dependencies.
To preview it the way it will be hosted:

    python3 -m http.server 8080
    then open http://localhost:8080

FILES
index.html        one page, all CSS and JS inline, one embedded font
img/hero-tall     hero for phones (640x840)
img/hero-wide     hero for desktop (1440x810)
img/g1..g4        gallery and section images (640x480)
img/*.jpg         same images as JPEG, fallback for very old browsers
fonts/            the woff2 source of the embedded Marcellus font (not used at runtime)

WEIGHT (bytes as shipped, dist/index.html is minified)
index.html                 57.4 KB  (19.4 KB of that is the embedded font)
phone, first screen        99.5 KB  (HTML + hero)
desktop, first screen     127.5 KB  (HTML + hero)
phone, after full scroll    296 KB  (HTML + hero + four gallery images)
desktop, after full scroll  324 KB
No external requests at all: no Google Fonts, no CDN, no analytics, no map tiles.

BEFORE SHOWING IT TO A REAL CLIENT
1. Replace the four gallery images with the venue's own photographs. They are
   currently CC BY-SA 4.0 placeholders from Wikimedia Commons (by Vis M and
   Kasyap) of other venues. If you keep them, the credit line in the footer
   must stay.
2. Put the real phone number and WhatsApp link in. The concept deliberately
   publishes no number.
3. Add the real tariff if the owner wants it shown. No price is stated here.
4. Wire the form to something real (Web3Forms, Formspree, or a WhatsApp
   click-to-chat link) and delete the "design concept" notice.
5. Point the Maps button at the venue's actual Google Maps listing.
6. Remove the "design concept" footer block and the noindex meta tag.

MOTION
Load: hero image settles from 1.1x, headline lines rise, copy fades in sequence.
Scroll-linked (tied to scroll position, not one-shot):
- thin gold progress rule across the top, scaleX
- hero image drifts against the scroll, hero copy lifts and fades
- parallax on the hall photograph and the map
- the gallery is pinned: the page scroll holds it in place and the four images
  walk sideways as you keep scrolling, with a progress line under them
- the stats strip counts 1,000 / 08 / 1 up when it arrives
One-shot: the garland arch above "The hall" draws itself, sections and the
seating plan ease in, plan switcher, magnetic button on pointer devices.
Every effect is transform or opacity only. Geometry is measured once, not per
frame; one passive scroll listener coalesced into requestAnimationFrame.
prefers-reduced-motion turns all of it off, unwraps the gallery into a static
grid, and shows every section immediately.
