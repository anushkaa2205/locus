---
version: 1
slug: "src-pages-landing-jsx"
primary_target: "src/pages/Landing.jsx"
related_targets: ["src/pages/Explore.jsx"]
---

# LOCUS site: landing (/) and explore app (/explore)

Scope: landing page (Persuade) and the explore screen (Operate, expressive). One world shared by both.
Audience: Mumbai locals and travellers who know how they want to feel, not where to go. Portfolio project; all venues invented and labelled as such once, in the footer.
Primary action: Open the map in a chosen mood (landing) / find, save and walk places (explore).
Constraints from the user: not a template, not dark/neon, not calm or plain, animation must never get in the way of picking a mood and a place. Stylised custom map, no tiles or API keys. Content set in Mumbai with real neighbourhoods and invented venues.
Craft rules adopted from design-taste-frontend house rules: one section per screen, equal content edges, no captions under visuals, hover micro-motion on every control, hero enters once, no violet, real photographs where they fit (Wikimedia Commons neighbourhood photographs, credited in one footer line).

## Direction contract

THESIS: Mumbai redrawn as a survey relief where height is how well a place fits your mood. Refuses the category default of a dark tile map with glowing pins, a phone mockup and three feature cards.

OWN-WORLD: Drenched hypsometric colour: the whole page is the active mood's band ramp (six moods, each a deep-to-pale ramp of one hue: lagoon teal, vermilion, cobalt, saffron, rose, leaf), never cream, never black. Ink-dark contour lines, every tenth line heavier. Surveyor's lettering: a variable-width display grotesque whose width follows the mood, condensed map labels in caps, tabular spot heights with codes like BND·07. Controls are legend keys, faders and spot-height markers. Layout follows contour curves, not boxed cards.

STORY: A visitor picks a feeling, watches the city rise to meet it, understands that noise, crowd, light, pace and openness are what is being measured, sees hidden gems that popularity misses, sees trails and moodboards, and opens the map.

FIRST VIEWPORT: Full-bleed live 3D contour terrain of the Mumbai peninsula filling the screen. The h1 at left, set large, with the mood legend (six keys) under it as the main control and an "Open the map" button. Choosing a key re-tints the page, raises peaks under the matching places, and the highest peak labels itself with name, district and match.

FORM: Mood Relief, position 7 on the ordered list, seed key 3708e75b. Raised by: a contour-curve layout (Curved-Crease), trails as a staged walk (Bosquets), stable spot-height codes (Teletext), attribute keys lighting their bands (Character Sheet), a real legend and contour interval (Oscilloscope), a strict state grammar (One-Bit). Signature interaction: the mood change, where terrain, palette and type width shift together in one GSAP timeline. Motion grammar: slow, earthy, expo ease-out; peaks rise, nothing bounces.

FINISH: unreviewed and undocumented is unfinished; this build ends with the finish review, the verdict, DESIGN.md, and every shipping raster carrying its provenance
