# LOCUS

**Find places by how they feel.**

LOCUS is a mood-first place finder. You say how you want to feel (quiet, alive, inspired) or type it the way you would say it ("somewhere green and quiet, not too crowded"). LOCUS turns that into six readings, ranks places by how close their atmosphere sits to those readings, and shows its working.

It is a concept and portfolio project. See [About the data](#about-the-data) for what is real and what is sample content.

## What it does

- **Moods, not stars.** Each mood is a target on six readings: noise, crowd, social energy, nature, light and how open the place is. Places carry the same six, so a match is a distance you can see, not a black box.
- **Type it your way.** The Discover page reads a sentence ("a bright place to work near Bandra", "quiet places in Delhi") into a mood, a target and, if you name one, a city.
- **Near me, anywhere.** Pick 1 to 10 km and LOCUS asks OpenStreetMap (Overpass) for the cafés, parks, libraries and more around you. Readings for those places are estimated from their tags and labelled as estimates.
- **Six cities known by heart.** Mumbai, Delhi, Bengaluru, Kolkata, Jalandhar and Jamshedpur have curated places, districts, trails and photographs.
- **The relief map.** Every place is a peak as tall as it fits the mood. Changing the mood redraws the city in 3D (Three.js). A practical street map (Leaflet over OpenStreetMap tiles) sits beside it.
- **Trails, collections and community.** String places into walks, gather them into collections, and write how a place felt rather than how many stars it earned.
- **Private by design.** Your position is rounded to about 100 m before it is sent, and is never stored or put in a URL. Everything else (accounts, saved places, reviews) lives in your browser's localStorage. There is no backend.

## Run it

You need a current Node (20.19+ or 22.12+).

```bash
cd app
npm install
npm run dev      # http://localhost:5173
```

Other scripts, all run from `app/`:

```bash
npm run build    # production build into app/dist
npm run preview  # serve the production build
npm run lint     # oxlint
```

## Tech

React 19, React Router 7, Vite, GSAP (motion and scroll), Three.js (the relief), Leaflet (the street map), plain CSS with custom properties. Fonts are Playfair Display and Inter, self-hosted through Fontsource. No backend and no database: state is a single localStorage key.

## Project layout

```
app/
  src/
    pages/        Landing, Discover, Explore, Trails, Community, Me, Admin, ...
    components/   shared UI: header and footer, mood cards, relief stage, product shots
    data/         moods, curated cities (cities/*.js), seed content, photo credits
    lib/          matching and ranking, near-me (Overpass), theme, motion helpers
    three/        the 3D relief
    state.js      the store, persistence and migrations
  scripts/        photo pipeline (fetch, resize) for Wikimedia Commons images
  public/photos/  the photographs, with credits in src/data/credits.json
```

Adding a city means adding one module to `app/src/data/cities/` and registering it in `cities/index.js`: its outline, lakes and rivers, districts, places with their six readings, and trails.

## About the data

- **Neighbourhoods are real; the venues are not.** Every curated venue, person, reading, review and number is invented sample data, written to show how mood-first discovery could work. The seeded demo accounts and their test passwords live in `app/src/data/seed.js`.
- **Near me results are real places** from OpenStreetMap, © OpenStreetMap contributors. Their readings are estimates, and the interface says so.
- **Photographs** come from Wikimedia Commons. Each is credited, with its author and licence, on the in-app Credits page (`/credits`) and in `app/src/data/credits.json`. Because the venues are invented, each is pictured by a real photograph of the place nearest to it.
- **Browsing needs no account.** You only need one to save places, write a review or build a trail.

## Design

A dark "night survey atlas": obsidian grounds, warm ivory type, and a single violet accent for anything you can act on. Mood colour appears only in data: the relief, match scores and reading bars.
