# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Stack

React + Vite, with Three.js (via @react-three/fiber) for 3D/WebGL and GSAP for motion. The user asked for libraries in this family plus strong animation and visually striking interaction; the exact build tooling was delegated (Vite chosen: fast dev server, no server runtime needed, static deploy).

## Users

Locals and travellers in equal measure. Locals reach for LOCUS when they know how they want to feel but not where to go: somewhere quiet to read, a lively room to shake off the week, a place to be alone without feeling lonely. Travellers reach for it in an unfamiliar city when top-ten lists feel generic and they want places that match their state of mind.

## Product Purpose

LOCUS is mood-based place discovery: people start from how they want to feel instead of where they want to go. It turns emotions and preferences into recommendations by weighing ambience, atmosphere, crowd level, noise and surroundings. Success is someone arriving at a place and finding it feels the way they hoped.

## Positioning

Search and map apps rank places by category, distance and rating. LOCUS ranks by felt qualities: the mood a place produces. Its mechanism is the translation from a feeling to measurable place attributes (noise, crowd, light, openness, pace), shown openly rather than hidden.

## Operating Context

- Interactive maps for exploring matched places.
- Hidden gems: lesser-known places surfaced on felt fit, not popularity.
- Moodboards: users collect places into boards around a feeling.
- Curated trails: sequences of places that carry a mood across an afternoon or evening.
- Personal experiences: users share how a place felt to them.

## Capabilities and Constraints

- This is a student / portfolio project, not a live product. There is no backend or real user base.
- The core flow starts where the person is: say a mood, and LOCUS ranks real places around them, anywhere, from OpenStreetMap. Their mood readings are estimated from the kind of place and must always be labelled as estimates. Limiting the search to one of the four curated cities stays one tap away.
- The curated venues, people, reviews and numbers in the four cities are placeholder content and must read as illustrative, never as real claims.
- A position is rounded to about 100 m, kept for the browser session only and sent only to OpenStreetMap's Overpass service.
- First deliverables: a landing page and a working core app screen sharing one design system.
- Settled: real map tiles for Street view and near mode; the stylised relief for the four curated cities.

## Brand Commitments

Name: LOCUS. No existing logo, palette or typography. The user asked for motion-rich, visually striking UI where the interactions themselves are part of the spectacle.

## Evidence on Hand

None. No testimonials, user counts, press, partners or metrics exist. Do not fabricate any; sample content must be clearly illustrative.

## Product Principles

1. Feeling first: every entry point starts from a mood, not a category or search box.
2. Show the translation: make visible how a mood becomes noise, crowd, light and pace, so recommendations feel earned.
3. Quiet over popular: fit beats fame; hidden gems are a feature, not an afterthought.
4. Places carry moods over time: trails and moodboards treat discovery as a sequence, not a single pin.
5. Motion serves mood: animation should express how a place feels, never just decorate.

## Accessibility & Inclusion

No product-specific requirement established. Heavy motion must respect `prefers-reduced-motion`, and mood selection must work with keyboard and screen readers.
