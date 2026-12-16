---
name: LOCUS
description: Mood-first place discovery around you, anywhere, or in four cities LOCUS knows by heart (Mumbai, Delhi, Bengaluru, Kolkata), drawn as a night survey atlas.
colors:
  atmos-violet: "#A99AEF"
  atmos-violet-lift: "#BBAFF4"
  violet-wash: "color-mix(in srgb, #A99AEF 16%, transparent)"
  sage: "#829A8B"
  sage-light: "#B7CFC0"
  night-deep: "#0B0C10"
  obsidian: "#111318"
  sheet-low: "#171B22"
  sheet: "#1D222B"
  sheet-mid: "#262B36"
  warm-ivory: "#F1EEE6"
  muted-grey: "#A8A8AD"
  keyline: "color-mix(in srgb, #F1EEE6 12%, transparent)"
  keyline-strong: "color-mix(in srgb, #F1EEE6 22%, transparent)"
  status-amber: "#E8C27A"
  status-coral: "#F0A39A"
typography:
  display:
    fontFamily: "'Playfair Display Variable', 'Iowan Old Style', Georgia, serif"
    fontSize: "clamp(3rem, 6.4vw, 6rem)"
    fontWeight: 560
    lineHeight: 0.98
    letterSpacing: "-0.02em"
  headline:
    fontFamily: "'Playfair Display Variable', 'Iowan Old Style', Georgia, serif"
    fontSize: "clamp(2.6rem, 6vw, 5.2rem)"
    fontWeight: 560
    lineHeight: 1.02
    letterSpacing: "-0.02em"
  section:
    fontFamily: "'Playfair Display Variable', 'Iowan Old Style', Georgia, serif"
    fontSize: "clamp(2.3rem, 4.4vw, 4.1rem)"
    fontWeight: 560
    lineHeight: 0.98
    letterSpacing: "-0.02em"
  title:
    fontFamily: "'Playfair Display Variable', 'Iowan Old Style', Georgia, serif"
    fontSize: "1.45rem"
    fontWeight: 600
    lineHeight: 1.1
    letterSpacing: "-0.01em"
  subtitle-italic:
    fontFamily: "'Playfair Display Variable', 'Iowan Old Style', Georgia, serif"
    fontSize: "1.08rem"
    fontWeight: 420
    lineHeight: 1.4
    letterSpacing: "-0.015em"
  body:
    fontFamily: "'Inter Variable', system-ui, -apple-system, 'Segoe UI', sans-serif"
    fontSize: "16.5px"
    fontWeight: 400
    lineHeight: 1.6
    fontFeature: "'cv11', 'ss01'"
  label:
    fontFamily: "'Inter Variable', system-ui, -apple-system, 'Segoe UI', sans-serif"
    fontSize: "0.74rem"
    fontWeight: 600
    lineHeight: 1.4
    letterSpacing: "0.14em"
  score:
    fontFamily: "'Inter Variable', system-ui, -apple-system, 'Segoe UI', sans-serif"
    fontSize: "1.35rem"
    fontWeight: 650
    lineHeight: 1
    fontFeature: "'tnum'"
rounded:
  check: "6px"
  sm: "10px"
  field: "12px"
  base: "14px"
  md: "16px"
  lg: "22px"
  pill: "999px"
spacing:
  s1: "4px"
  s2: "8px"
  s3: "12px"
  s4: "16px"
  s5: "24px"
  s6: "32px"
  s7: "48px"
  s8: "72px"
  s9: "112px"
  gutter: "clamp(20px, 5vw, 64px)"
components:
  button-primary:
    backgroundColor: "{colors.atmos-violet}"
    textColor: "{colors.obsidian}"
    rounded: "{rounded.pill}"
    padding: "0 26px"
    height: "52px"
  button-primary-hover:
    backgroundColor: "{colors.atmos-violet-lift}"
    textColor: "{colors.obsidian}"
  button-line:
    backgroundColor: "color-mix(in srgb, #1D222B 60%, transparent)"
    textColor: "{colors.warm-ivory}"
    rounded: "{rounded.pill}"
    padding: "0 26px"
    height: "52px"
  button-small:
    rounded: "{rounded.pill}"
    padding: "0 18px"
    height: "42px"
  chip:
    backgroundColor: "color-mix(in srgb, #1D222B 70%, transparent)"
    textColor: "{colors.warm-ivory}"
    rounded: "{rounded.pill}"
    padding: "0 14px"
    height: "40px"
  chip-selected:
    backgroundColor: "{colors.violet-wash}"
    textColor: "{colors.warm-ivory}"
  mood-key:
    backgroundColor: "color-mix(in srgb, #111318 60%, transparent)"
    textColor: "{colors.warm-ivory}"
    rounded: "{rounded.pill}"
    padding: "6px 18px 6px 6px"
    height: "48px"
  mood-key-selected:
    backgroundColor: "{colors.violet-wash}"
  input:
    backgroundColor: "{colors.sheet}"
    textColor: "{colors.warm-ivory}"
    rounded: "{rounded.field}"
    padding: "10px 14px"
    height: "48px"
  ask-bar:
    backgroundColor: "{colors.sheet}"
    rounded: "{rounded.pill}"
    padding: "8px 8px 8px 54px"
  card:
    backgroundColor: "{colors.sheet}"
    textColor: "{colors.warm-ivory}"
    rounded: "{rounded.lg}"
    padding: "{spacing.s5}"
  tile-photo:
    backgroundColor: "{colors.sheet}"
    rounded: "{rounded.md}"
  nav-header:
    backgroundColor: "color-mix(in srgb, #111318 86%, transparent)"
    textColor: "{colors.warm-ivory}"
    height: "68px"
  status-ok:
    backgroundColor: "rgb(130 154 139 / 0.18)"
    textColor: "{colors.sage-light}"
    rounded: "{rounded.pill}"
    padding: "3px 10px"
---

# Design System: LOCUS

## Overview

**Creative North Star: "The Night Survey Atlas"**

LOCUS reads as a field atlas of a city opened after dark, one sheet per city (Mumbai, Delhi, Bengaluru, Kolkata), all drawn on the same map plane. Every surface is an obsidian sheet ruled with hairline ivory keylines; places are numbered plates carrying a grid code (MLB·20, BND·59); moods are sheets; trails are surveyed traverses. Playfair Display carries the headings with an italic voice for the human half of a sentence ("needs a *destination.*"), and Inter carries every number, control and reading. Photographs arrive full-bleed and cropped hard, darkened from below and from the left so ivory type sits on them without a scrim box.

The interface itself is neutral and fixed: obsidian, elevated sheet, ivory, muted grey. Two hues are allowed to speak. Atmospheric violet marks the things you can act on. The mood's own hue lives only in the data: the 3D relief that glows in it, the match scores, the atmosphere bars, the small mood swatches. Choosing a mood repaints the data in 1.2 seconds; it never repaints the chrome.

Motion is slow and expo-out: crossfades, rises, a relief that lifts. Nothing bounces. Under reduced motion every transition and view transition is cut.

**Key Characteristics:**
- Dark-first: obsidian ground, ivory text, keylines at 12 to 24% ivory instead of grey borders.
- One interactive accent (violet); mood hue confined to data.
- Playfair headings with italic subtitles; Inter body; tracked uppercase codes with tabular numerals set below headings, never above.
- Full-bleed photography as plates, with credits off the image and on /credits.
- Pill controls, generously rounded sheets (14 to 22px), hover lift of 2px.

## Colors

A neutral night palette (obsidian through ivory) with one violet for action, one sage for nature and positive state, and a per-mood ramp that only data may wear.

### Primary
- **Atmospheric Violet** (atmos-violet): the only interactive accent. Primary buttons, global focus ring, selected mood keys, active nav underline, selected list rows, view-switch selection, checked switches and checkboxes, the selected map pin and the street-map route, the save dot when on, the walking-trail "you are here" stop. Hover lifts it to Violet Lift (atmos-violet-lift).
- **Violet Wash** (violet-wash): the tinted fill behind a selected key, chip, segment, result row or workspace link, always paired with a 1px violet inset ring.

### Secondary
- **Sage** (sage): nature and positive state. Success text in forms, the "verified" line, published and OK status pills (Sage Light text on an 18% sage wash), hidden-gem badges in Explore.

### Neutral
- **Night Deep** (night-deep): the deepest shade; the cover, the relief scene, the closing band, footer, featured-trail and profile heads, and every photo gradient (rgb 11 12 16 at 20 to 92%).
- **Obsidian** (obsidian): the page ground, app bars, panels; also the text colour on violet.
- **Sheet** (sheet): the elevated surface. Cards, inputs, the ask bar, menus, toasts, tiles before their photo loads.
- **Sheet Low** (sheet-low) and **Sheet Mid** (sheet-mid): quieter admin ground and stop rows; the mid surface for done-stops and contour fills.
- **Warm Ivory** (warm-ivory): all primary text, icon strokes, map route on the relief, rank numerals, the hairline profile plots.
- **Muted Grey** (muted-grey): secondary text, captions and codes, metadata, inactive bottom-nav items.
- **Keyline / Keyline Strong** (keyline, keyline-strong): hairline rules and borders, ivory at 12% and 22% (the pages layer uses the same tiers at 13% and 24%). Borders on sheets, section separators, the cover foot rule.

### Mood data ramp (dynamic)
Each of the seven moods supplies a ramp; the theme maps it to three data steps only: `--r1` (light mood accent: match percentages, score numerals), `--r2` (mood accent: score underlines, chart bars, rhythm fills), `--r3` (data fill: atmosphere bars). The relief's summits glow in the same ramp on an obsidian sea. Grounds `--r4..--r6` and `--ink` stay neutral for every mood. Defaults (Disappear): #D9D1FA, #B4A6F2, #8F7EE0.

### Status
- **Status Amber** (status-amber) on a 14% amber wash: pending. **Status Coral** (status-coral) on a 14% coral wash: hidden or flagged; on its own, the colour of form errors and destructive hovers. Used in pills with a 7px current-colour dot, admin and moderation only.

### Named Rules
**The One Violet Rule.** Violet marks only what can be acted on: primary button, focus, selected and active state, map route, selected pin. Never a heading, an illustration, a section ground or a decorative glow.

**The Data-Only Hue Rule.** The mood's hue appears only in data: the relief, match scores, atmosphere bars and small mood swatches (key chips, mood-card underline, mood chip dots). Chrome, grounds and text never take the mood hue.

**The Keyline Rule.** Separation is drawn with ivory keylines at 12 to 24% opacity, not with grey fills or heavy borders.

## Typography

**Display Font:** Playfair Display Variable (with Iowan Old Style, Georgia, serif)
**Body Font:** Inter Variable (with system-ui, -apple-system, Segoe UI, sans-serif)

**Character:** A high-contrast transitional serif set tight and fairly heavy (560) for the atlas's sheet titles, with its italic carrying the felt, human words; a neutral grotesque with stylistic sets cv11 and ss01 for every number and control, so scores read as instruments.

### Hierarchy
- **Display** (560, clamp(3rem, 6.4vw, 6rem), 0.98): the cover headline and closing line; one italic word per headline in Playfair italic at 380.
- **Headline** (560, clamp(2.6rem, 6vw, 5.2rem), 1.02): page heads, place names, trail and collection titles; max about 16ch, balanced.
- **Section** (560, clamp(2.3rem, 4.4vw, 4.1rem), 0.98): landing section heads.
- **Title** (600, 1.45rem, 1.1): card, tile, trail and collection names (1.2 to 1.8rem by context).
- **Subtitle italic** (Playfair italic 420, about 1.05 to 1.4rem): place notes, trail summaries, mood taglines, quotes, ask examples.
- **Body** (Inter 400, 16.5px, 1.6): running text; ledes at 1.08 to 1.2rem with 46 to 58ch measures.
- **Label / code** (Inter 600 to 700, 0.72 to 0.78rem, 0.08 to 0.16em, uppercase, tabular numerals): page captions, place codes, fact terms, table heads, the cover's sheet line.
- **Score** (Inter 650, 1.35rem in lists, up to 3.6rem on the place page, tabular): match percentages, always Inter, never the serif.

### Named Rules
**The Caption-Below Rule.** No label, kicker or eyebrow above a heading. Codes and captions (the page-head code line, "TEMPLE TANK · MALABAR HILL · MLB·20") sit directly below the heading in muted uppercase.

**The Numbers-Are-Inter Rule.** Scores, ranks in lists, counts and codes use Inter with tabular numerals. The serif is for words; its italic numeral appears only as the plate rank laid on a tile photo.

## Layout

Content sits in a 1360px wrap (1480px for the header row) with a fluid gutter of clamp(20px, 5vw, 64px). The spacing scale runs 4, 8, 12, 16, 24, 32, 48, 72, 112. Landing sections are full-viewport bands (min-height 100svh, padding clamp(72px, 11vh, 128px)) separated by a single keyline; split section heads use a 1.1fr / 1fr grid aligned to the baseline.

The landing opens on a full-bleed photographic cover (before a city is chosen, one plate per city; after, that city's own plates, crossfading every 7s) with copy low in the left third and a foot rule carrying the sheet line and slide ticks; the relief is the second scene. Explore is an app frame: a 330 to 390px results panel against a full-height stage (relief, street map or grid), with a floating place card on the right. The place page is a 1.25fr photo / 1fr head split, then a main column with a 340px sticky side column.

Breakpoints: 1100px collapses split grids and side columns; 960px swaps the header links for a burger menu, adds a 64px bottom nav and turns Explore into a full-bleed map with a bottom-sheet panel (30% / 78%); 860px and 700px collapse card grids to two then one column; 520px makes hero buttons full width. Touch targets are 44px minimum.

## Elevation & Depth

Depth is mostly tonal: obsidian ground, sheet surfaces one step lighter, keylines at the edge. Shadows are deep, soft and black, used to lift sheets that float over imagery or maps (place card, menus, legends, toasts) and to answer hover. No coloured shadows except the violet glow under a hovered primary button and around a selected map pin.

### Shadow Vocabulary
- **Sheet float** (`box-shadow: 0 24px 48px -20px rgb(0 0 0 / 0.7), 0 2px 8px -2px rgb(0 0 0 / 0.5)`): menus, legend, place card, hovered top pick and trail cards.
- **Soft sheet** (`box-shadow: 0 1px 0 rgb(255 255 255 / 0.03) inset, 0 18px 40px -22px rgb(0 0 0 / 0.75)`): cards, ask bar, view switch, map controls at rest.
- **Hover lift** (`transform: translateY(-2px); box-shadow: 0 12px 26px -14px rgb(0 0 0 / 0.8)`): buttons, keys, tiles, cards.
- **Selected ring** (`box-shadow: 0 0 0 2px #111318, 0 0 0 3.5px #A99AEF, 0 24px 44px -20px rgb(0 0 0 / 0.9)`): a selected mood card.

### Named Rules
**The Lift-On-Answer Rule.** Surfaces rest flat or softly shadowed; a 2px lift and a deeper shadow appear only in response to hover, and a press sinks 1px and scales to 0.98.

## Shapes

Controls are pills (999px): buttons, chips, mood keys, the ask bar, status pills, the view switch, segmented controls. Sheets are generously rounded: 22px for cards, mood cards, collections, stories and the floating place card; 16px for place tiles and popovers; 12 to 14px for inputs, tool buttons, thumbnails and admin cards; 10px for list rows and marker labels; 6px for checkboxes. Marker labels and street-map pins use a tear shape with one sharp corner (10px 10px 10px 2px; 50% 50% 50% 4px rotated) pointing at the coordinate. Photographs are clipped hard to their plate with object-fit cover; contour rings (repeating radial gradients at 8 to 16% ivory) mark plates without a photograph and the profile head.

## Components

### Buttons
Confident, pill-shaped, with a small lift.
- **Shape:** full pill (999px), 1.5px border, 52px tall (42px small, 64px large), Inter 640.
- **Primary:** violet fill, obsidian text; the arrow icon nudges 3px right on hover. Used once per view for the main action ("Start exploring", "Save", "Visited").
- **Hover / Focus:** lift 2px with a violet-tinted shadow, fill to Violet Lift; focus is a 2px violet outline offset 3px; press sinks 1px and scales to 0.98 in 80ms.
- **Line:** translucent sheet fill (60%), keyline-strong border, ivory text; border goes ivory on hover. All secondary actions.
- **Toggle actions** (Save, Visited) switch from line to primary when on.

### Chips and mood keys
- **Chip:** translucent sheet pill, 40px (34px small), keyline-strong border; selected is violet wash with a violet border.
- **Mood key:** a 48px pill with a 34px round swatch showing three bands of the mood ramp; hover grows the top band, selected turns the pill to violet wash with a violet inset ring. Keys are radio buttons (aria-checked).
- **Mood chip:** a static 18px three-band dot plus the mood name in a keyline pill.

### Cards / Containers
- **Corner Style:** 22px.
- **Background:** Sheet on obsidian; Sheet at 94% with an 18px blur when floating over a map.
- **Shadow Strategy:** soft sheet at rest, sheet float on hover or when floating (see Elevation & Depth).
- **Border:** 1px keyline.
- **Internal Padding:** 24px (18 to 20px in dense lists).

### Place tiles (signature)
A numbered plate: a 4:3.4 photo at 16px radius, an obsidian gradient over its bottom 40%, the rank as a large Playfair italic numeral in the lower left, an optional "Hidden gem" glass pill top left and a save dot top right. Below: Playfair name, the match score in Inter at the mood's light step with a 3px mood-accent underline whose width is the match, a muted district line and uppercase reason pills. The photo zooms to 1.03 over 0.9s on hover; the whole tile lifts 2px. Plates without a photograph show the place's reading fingerprint on contour rings.

### Inputs / Fields
- **Style:** Sheet fill, 1px keyline-strong border, 12px radius, 48px tall; selects draw their chevron in ivory.
- **Focus:** the ask bar and Explore search take a violet border plus a 3 to 4px violet-wash ring.
- **Error:** a Status Coral border and a short sentence below the field in Status Coral (#F0A39A, about 9:1 on obsidian). No dark reds on the dark ground.

### Navigation
- **Header:** 68px, obsidian at 86% with a 14px blur and a bottom keyline; transparent over the cover. Brand is the contour mark plus "LOCUS" in Playfair tracked 0.14em. Links are Inter 560 with a 2px underline that draws from the left on hover; the active link is bold with a violet underline.
- **Mobile:** at 960px the links fold into a dropdown sheet and a five-item bottom nav (muted, active ivory) appears.
- **Explore app bar:** tabs share the underline treatment; the view switch is a pill group whose selected option is solid violet.

### Scope picker: near me or a city
Where LOCUS looks comes first, and "Near me" is the default. The store holds `scope` (`near` | `city`) and `radiusKm` (1, 2, 5 or 10); `store.setNear` and `store.setCity` switch between them.
- **Combobox** (`CityCombo`): an ARIA combobox inside the landing ask bar, left of the mood text. Its first option is **Near me** (pin, "Real places around you, anywhere"), then the cities, each with its state and a tabular place count; a quiet "More cities soon" row closes the list. A query that matches no city says which four LOCUS knows by heart and points to Near me. Submitting in near mode asks the browser for a position (button reads "Finding you…"); if location is off, a coral hint says so and focuses the combobox. "Near me", "nearby" or "around here" in the text switch to near; a named city ("quiet places in Delhi") switches to that city.
- **Header switcher** (`CitySwitch`): pin plus "Near me · 2 km" (the radius hides at 440px and below; the "LOCUS" wordmark hides at 380px and below), or the city name; opens a popover sheet with the combobox and radius chips.
- **Radius chips** (`RadiusChips`): a radiogroup pill (hairline border, the selected chip solid violet, tabular figures). They sit beside the "Within N km of you" heading on Discover, over the map on Explore, in Surprise and in the Filters sheet ("How far from you").
- **Scope gate** (`NeedScope`): Discover, Explore and Surprise without a position show "Where are you?", a primary "Use my location" button, the privacy line in muted small text, then "Or pick a city" with the combobox and four photo cards (16px radius, obsidian gradient, Playfair name, muted place count). Trails stay curated per city: in near mode inside a city they show that city's walks, elsewhere a "Which city?" gate (`NeedCity`) with a short note.
- **Privacy:** the position is rounded to three decimals (about 100 m) the moment it is read, kept in memory and `sessionStorage` only, and sent only to OpenStreetMap's Overpass service. It never goes to `localStorage` or a URL.

### Places from OpenStreetMap
Near mode fetches named parks, gardens, water, viewpoints, cafés, libraries, bookshops, museums, galleries, theatres, places of worship, historic sites, markets and bars around the position (Overpass, cached per rounded point and radius for 30 minutes, retried with backoff across two servers). Inside the four cities LOCUS's own venues are mixed in.
- **Estimated readings:** an OSM place's six readings come from its kind and a few real tags (`fee`, `indoor`, `outdoor_seating`, `wikidata`), never invented facts. Its plate is the reading fingerprint unless the place carries a Commons photo. Every surface says so: the list carries "Places © OpenStreetMap contributors. Their readings are estimated from the kind of place, not measured." (`.osm-note`, muted small text); the place page carries an `.estimate` disclosure ("Readings estimated from OpenStreetMap: a museum, so likely quiet…") and the badge "Estimated · from OpenStreetMap" in place of "Verified"; prices use a currency-free scale (Free, Low cost, Mid-price, Pricey, Expensive). Code is "OSM·NN".
- **States:** loading shows "Looking around you…" with a slow violet ping (still under reduced motion); empty says "Nothing named within N km." with a "Widen to N km" button; a failure says "OpenStreetMap did not answer just now." with an inline "Try again".
- **Explore:** in near mode Relief is hidden (it needs a city outline); Street is the default, centred on the violet "you" dot with a dashed violet radius ring (`.sm-radius`), and the map is not bounded to a city.
- Saving, visiting or collecting an OSM place keeps a snapshot of it (up to 250, `locus:osm`), so it resolves after a reload; a cold deep link fetches that one element.
Place, trail and collection links set the city from the item, so a deep link never lands in the wrong city. Community adds an "All cities" chip; /credits groups photographs by city.

### Relief and markers (signature)
The 3D relief is the Explore signature view and the landing's second scene: obsidian sea, dark lowlands, summits glowing in the mood ramp. Each city brings its own outline, lakes (ellipses) and rivers (polylines, drawn wider than life as on a printed map); inland water reads as a darker basin than the sea. Markers are 12px ivory pins with an obsidian collar and a mood glow; each label is an obsidian tear-shaped sheet with code, name and score. The top place gets a larger label with a Playfair name, a 2.6rem score and a slow ping ring. Hovered or selected labels turn violet. Choosing a mood raises the relief and re-ranks the plates in one timeline.

### Street map
OpenStreetMap tiles inverted, hue-rotated and desaturated into the night palette, with a 35% obsidian multiply. Minor places are muted dots; numbered pins are sheet-coloured tear pins with an ivory ring; the selected pin and the route are violet.

### Atmosphere readings
A definition list of six readings: muted uppercase term, a plain-word value, and an 8px bar whose fill runs from the mood's `--r3` to `--r2`, growing from the left over 0.9s, with an ivory tick marking the mood's target.

## Do's and Don'ts

### Do:
- **Do** keep violet for action alone: primary button, focus ring, selected or active state, route and selected pin.
- **Do** let the mood colour only data: relief, match scores, atmosphere bars, rhythm and chart fills, small mood swatches.
- **Do** put codes and captions below the heading, in muted uppercase Inter at about 0.74rem with 0.14em tracking and tabular numerals.
- **Do** run photographs full-bleed or edge-to-edge in their plate, darkened with an obsidian gradient (rgb 11 12 16) from below or from the left.
- **Do** credit photographs on /credits, linked from the one footer credits line.
- **Do** picture an invented venue with the nearest real subject and disclose it with a "Pictured: …" line on the place page and in the image's alt text.
- **Do** use expo-out easing (cubic-bezier(0.16, 1, 0.3, 1)) and slow crossfades; cut every transition, animation and view transition under prefers-reduced-motion.
- **Do** keep touch targets at 44px or more.

### Don't:
- **Don't** set a label, kicker or eyebrow above a heading.
- **Don't** put captions or photo credits on images; names and ranks on a plate are content, credits are not.
- **Don't** tint grounds, headers, nav or text with the mood hue.
- **Don't** introduce a second interactive accent; selected and active states are violet, not ivory fills and not the mood hue.
- **Don't** set scores or counts in the serif.
- **Don't** let anything bounce or overshoot.
