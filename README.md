# Kilombo Studios — Website

Community photography and creative space at 1282 Dundas St. W, Little Portugal, Toronto.
Live at **kilombostudios.ca** (GitHub Pages, deployed from the `main` branch).

## Pages

| File | What's on it |
|---|---|
| `index.html` | Home: hero, what's on and past workshops, the four rooms, rates |
| `workshops.html` | Next event (`#coming-up`), past workshops (`#past`), host a workshop form (`#host`) |
| `about.html` | Story, values, address and hours (`#find-us`) |
| `pricing.html` | Headshot packages (`#sessions`, `#more`), add-ons and policies (`#extras`) |
| `actor-headshots.html`, `linkedin-headshots.html` | Headshots sub-pages, linked from the row under the menu |
| `french-conversation-circle.html` | Weekly French circle, tickets on Eventbrite |
| `book-a-shoot.html` | How booking works (`#how`), photo session request form (`#request`) |
| `booking-confirmed.html` | Confirmation page shown after a photo session request (not indexed) |
| `book.html` | Rates and memberships (`#rates`), booking request form (`#request`) |
| `prints.html` | Print orders: customers upload up to 5 photos, sent with an order number to a Google Apps Script web app (address in `ENDPOINT`, `js/prints.js`), which saves them to Drive and a Sheet and emails studios@kilombostudios.ca. 4x6 price, minimum and HST rate are at the top of `js/prints.js` and in the page text |
| `prints-confirmed.html` | Confirmation page after a print order, shows the order number (not indexed) |
| `events.html` | Redirects old links to `workshops.html#past` |
| `Joyce/index.html` | Joyce Silva's film photography portfolio for hotel and tourism clients, live at kilombostudios.ca/Joyce/ (photos in `Joyce/images/`) |
| `Photobooth/index.html` | Kilombo Photo Booth: makes print-ready 4x6 photo strips, live at kilombostudios.ca/Photobooth/ (self-contained, not in the menu) |
| `photobooth.html` | Sends the lowercase address /photobooth to `Photobooth/` |

Shared files: `css/site.css` (all styles), `js/site.js` (forms and the hero animation),
`fonts/` (self-hosted Galindo, Space Mono, Space Grotesk), `images/`.

## Look and feel

Taken from the $5 Headshot Day poster.

| Name | Hex | Use |
|---|---|---|
| Paper | `#F0EFEA` | Page background |
| Ink | `#1D1C19` | Text |
| Black | `#000000` | Photo frames, buttons, inverted sections |
| Violet | `#7B4DFF` | Only for "happening now": the current event's frame, focus rings, the current page in the menu |
| Cow hide | `images/hide.jpg` | Large backgrounds only (hero, page bands, footer) |

Type: **Galindo** for the wordmark and page titles, **Space Mono** for headings and details,
**Space Grotesk** for body text.

Every photo sits in a thick black frame (`<figure class="frame">`). Add `frame--now` to give
the current event its violet ring.

## Common updates

**Change the upcoming event** — edit the black "Coming up" box in `workshops.html` and the "What's on" section in `index.html`.

Also update the black "next up" box in the `index.html` hero and the date in the top strip.

**Add a past workshop** — in `workshops.html` under `id="past"`, copy an `<article class="feature">` block
(alternate `feature--reverse` for a zig-zag layout), and add a teaser on `index.html`. Put posters in `images/`.

**Forms** — all forms send to kilombophotostudios@gmail.com through FormSubmit (set in `js/site.js`).
Links can pre-select the booking form topic with `book.html?interest=Book%20a%20Tour#request`;
the text must match an option in the "I'd like to book" list on `book.html`.
