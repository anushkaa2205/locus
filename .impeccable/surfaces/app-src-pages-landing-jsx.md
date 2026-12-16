---
version: 1
slug: "app-src-pages-landing-jsx"
primary_target: "app/src/pages/Landing.jsx"
related_targets: ["app/src/pages/Explore.jsx","app/src/pages/Discover.jsx","app/src/pages/PlaceDetail.jsx"]
---

# LOCUS: public site, Explore and workspace (dark-first redesign)

Scope: landing (Persuade), discover, explore (Operate, expressive), place, trails, collections, community, profile; workspace and admin inherit the system in a quieter register (Operate).
Audience: Mumbai locals and travellers who know how they want to feel, not where to go. Portfolio project; venues, people and numbers are sample content and labelled so.
Primary action: start from a mood (landing → discover/explore); on Explore, find, compare, save and walk places.
Pinned by the user's UI/UX handoff (supersedes the earlier light lavender brief): dark-first. Obsidian #111318, elevated #1D222B, warm ivory #F1EEE6, muted #A8A8AD, atmospheric violet #A99AEF as the only interactive accent, sage #829A8B for nature/positive. Playfair Display (headings) + Inter (interface), tracked uppercase labels. Photography first (Wikimedia Commons, credited). Landing leads with a full-bleed photo; the 3D relief is the second scene and the Explore signature view; real street map (OSM + Leaflet) for place, trail and near-me. UI accent stays violet; mood hue appears only in relief, match scores and atmosphere data.

## Direction contract

THESIS: LOCUS is a night field atlas of Mumbai: every place a numbered plate with its grid code, every mood a sheet, every trail a surveyed traverse. Refuses the category default of a travel-magazine homepage with a hero, three feature cards and a newsletter band.

OWN-WORLD: Obsidian sheets with hairline ivory keylines at 10-12% and sheet margins carrying coordinates and codes (BND·59, 19.05°N). Playfair headings with italic subtitles; Inter body; tracked uppercase plate labels with tabular codes. Full-bleed photographs as plates, cropped hard, with a bottom-up obsidian gradient and a plate caption strip. Violet marks only what you can act on (selected key, primary button, focus, active nav, route). Contour relief glows in the mood hue on black.

STORY: The visitor feels the city first (photo), learns that a mood becomes six readings, watches the relief rise to the chosen sheet, browses numbered plates of places and hidden gems, follows a traverse, and opens the atlas (Explore).

FIRST VIEWPORT: Full-bleed dark Mumbai photograph (sea front at dusk), obsidian gradient from below and left. Top: hairline nav. Left third, low: kicker "SHEET 00 · MUMBAI AFTER DARK", Playfair headline "Not every journey needs a destination." with "destination." in italic, one line of description, the ask bar and the violet "Start exploring" button, then the seven mood sheets as a numbered key row. Right margin: a vertical coordinate scale and plate caption with photo credit.

FORM: Night survey atlas, position 3 on the ordered grounded list, seed key 8c63716d. Raised by: Luxury fashion flagship (declined as a whole, kept its total commitment to full-bleed photography, slow crossfades and a hairline nav). Signature interaction: choosing a mood sheet, where the relief rises and the plate index re-ranks in one GSAP timeline; between routes, a place plate expands into the place page through a view transition. Motion grammar: slow expo-out, crossfades, nothing bounces; reduced motion cuts.

FINISH: unreviewed and undocumented is unfinished; this build ends with the finish review, the verdict, DESIGN.md, and every shipping raster carrying its provenance
