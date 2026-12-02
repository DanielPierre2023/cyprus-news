# FOCUS online rebuild

A static rebuild of the focus.de front page, its article pages and rubric pages, made from what a visitor sees
(clean room). Name, logo, headlines and photos are used on the owner's statement of permission.

## Build and view

```
npm install
npm run build
npx serve dist
```

`npm run build` writes the site to `dist/`. Serve that folder with any static web server; opening the files
straight from the disk may not work.

## What is where

- `src/data/` – the stories, menus and the list of photos
- `src/templates/` – the page building blocks
- `src/styles.css` – look and layout (the measured colours and sizes are variables at the top)
- `src/app.js` – menus, carousels, privacy window, video, comments, calculators
- `src/img/` – photos cut out of screenshots of the original

## Imitated, not real

Nothing is sent to a server. Privacy choices, sign-in, FOCUS+ subscription, Contentpass, newsletter, contact
form, comments, live scores, video playback, calculators, comparisons, weather and partner links are
demonstrations that run only in the visitor's browser. There are no adverts and no tracking.

Only one article text was captured; the other article pages show the headline, the teaser and sample text.
Pictures that were never visible during the capture are drawn as coloured placeholders.
