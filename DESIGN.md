---
name: Cravd
description: Lunch plans with friends at UCSD dining halls, in Triton navy and yellow.
colors:
  navy: "#182b49"
  ucsd-blue: "#00629b"
  ucsd-blue-deep: "#004a75"
  ucsd-blue-mist: "#e3eff7"
  ucsd-yellow: "#ffcd00"
  yellow-cream: "#fff6cc"
  ucsd-gold: "#c69214"
  free-green: "#12a16b"
  free-green-soft: "#ddf5ea"
  chili: "#d93a3a"
  chili-soft: "#fde7e7"
  fog: "#f3f5f8"
  paper: "#ffffff"
  slate: "#5b6b82"
  hairline: "#e3e8ef"
  band-muted: "#b9c4d6"
typography:
  display:
    fontFamily: "Bricolage Grotesque, Figtree, system-ui, sans-serif"
    fontSize: "28px"
    fontWeight: 800
    lineHeight: 1.1
    letterSpacing: "-0.025em"
  wordmark:
    fontFamily: "Bricolage Grotesque, Figtree, system-ui, sans-serif"
    fontSize: "28px"
    fontWeight: 800
    letterSpacing: "-0.04em"
  headline:
    fontFamily: "Bricolage Grotesque, Figtree, system-ui, sans-serif"
    fontSize: "22px"
    fontWeight: 800
    lineHeight: 1.15
  title:
    fontFamily: "Bricolage Grotesque, Figtree, system-ui, sans-serif"
    fontSize: "17px"
    fontWeight: 800
    lineHeight: 1.25
  body:
    fontFamily: "Figtree, system-ui, -apple-system, Segoe UI, sans-serif"
    fontSize: "15px"
    fontWeight: 400
    lineHeight: 1.45
  body-small:
    fontFamily: "Figtree, system-ui, -apple-system, Segoe UI, sans-serif"
    fontSize: "13px"
    fontWeight: 500
    lineHeight: 1.4
  label:
    fontFamily: "Figtree, system-ui, -apple-system, Segoe UI, sans-serif"
    fontSize: "12px"
    fontWeight: 700
    lineHeight: 1.2
rounded:
  sm: "12px"
  md: "18px"
  lg: "24px"
  pill: "999px"
spacing:
  xs: "4px"
  sm: "8px"
  md: "12px"
  lg: "16px"
  xl: "20px"
components:
  button-primary:
    backgroundColor: "{colors.ucsd-blue}"
    textColor: "{colors.paper}"
    rounded: "{rounded.pill}"
    padding: "10px 18px"
  button-primary-hover:
    backgroundColor: "{colors.ucsd-blue-deep}"
  button-main-action:
    backgroundColor: "{colors.ucsd-yellow}"
    textColor: "{colors.navy}"
    rounded: "{rounded.pill}"
    height: "52px"
  button-secondary:
    backgroundColor: "{colors.paper}"
    textColor: "{colors.navy}"
    rounded: "{rounded.pill}"
    padding: "10px 18px"
  chip:
    backgroundColor: "{colors.paper}"
    textColor: "{colors.navy}"
    rounded: "{rounded.pill}"
    padding: "7px 14px"
  chip-selected:
    backgroundColor: "{colors.ucsd-blue}"
    textColor: "{colors.paper}"
  chip-match:
    backgroundColor: "{colors.yellow-cream}"
    textColor: "{colors.navy}"
  card:
    backgroundColor: "{colors.paper}"
    rounded: "{rounded.md}"
    padding: "14px"
  card-top-pick:
    backgroundColor: "{colors.navy}"
    textColor: "{colors.paper}"
    rounded: "{rounded.md}"
  input:
    backgroundColor: "{colors.paper}"
    textColor: "{colors.navy}"
    rounded: "{rounded.sm}"
---

# Design System: Cravd

## Overview

**Creative North Star: "Navy Sky, Yellow Sun"**

Every Cravd screen sits under a calm navy band, the sky, with one warm yellow moment, the sun, that tells you where to go next. The palette is UC San Diego's own (Navy, Blue, Yellow, Gold), so the app reads as campus-native rather than borrowed. Navy holds the frame and the most important card; UCSD Blue does the everyday work of buttons, links and selected states; yellow is rationed to the one action that moves a lunch plan forward.

Below the band the page is fog-gray and quiet. Content lives on white cards that float on soft navy-tinted shadows rather than hairline borders, and every control is a pill. The density is phone-first: a 480px column, 16px gutters, compact 13 to 15px text, thumb-sized targets. Headings carry the voice in Bricolage Grotesque, heavy and tightly tracked; Figtree keeps body text plain and friendly.

The confirmed risk is stock components: white rounded cards and pills that could belong to any app. The system's answer is to lean on what only Cravd has, the navy band, the rationed yellow, Bricolage headings, real dish names and the plan/invite structure, rather than adding decoration.

**Key Characteristics:**
- Navy header band on every screen; home and sign-up extend it into a hero.
- One yellow main action per screen; blue for everything else that is clickable.
- Borderless white cards on soft navy shadows over a fog-gray page.
- Pills for every button, chip and tab.
- Bricolage Grotesque headings and wordmark; Figtree body.
- Phone-first single column, max 480px.

## Colors

Campus-official navy and blue with a single warm yellow, plus green and red kept strictly for status.

### Primary
- **Triton Navy** (#182b49): the sky. Header band, home and sign-up heroes, the Blend top-pick card, body text (ink), and selected "on" buttons. Also the text color on yellow.
- **UCSD Blue** (#00629b): the workhorse. Primary buttons, links, selected chips and tabs, active nav item, focus rings. Hover deepens to **Deep Harbor Blue** (#004a75); **Blue Mist** (#e3eff7) is its tint for focus halos and shortcut-tile wells.

### Secondary
- **Triton Yellow** (#ffcd00): the sun. The full-width main action, the floating New Invite button in the nav, the dot of the "d" in the wordmark, the sign-up plate disc. **Yellow Cream** (#fff6cc) tints flavor-match chips and gold tiles.
- **Triton Gold** (#c69214): only as the tint of the yellow nav button's glow. Never as text or fill.

### Tertiary
- **Free Green** (#12a16b) on **Mint** (#ddf5ea): "active now", free status, and success messages.
- **Chili Red** (#d93a3a) on **Chili Blush** (#fde7e7): allergen warnings, errors, unread badges.

### Neutral
- **Fog** (#f3f5f8): page background under the band.
- **Paper** (#ffffff): cards, nav bar, fields, secondary buttons.
- **Slate** (#5b6b82): muted text, metadata, inactive nav labels.
- **Hairline** (#e3e8ef): secondary button and chip borders, list dividers, field borders.
- **Band Muted** (#b9c4d6): secondary text sitting on the navy band.

### Named Rules
**The One Sun Rule.** Each screen has at most one yellow main action. If two things are yellow, one of them is wrong.

**The Status-Only Rule.** Green means free or done, red means danger or unread. Neither is ever decoration or a brand accent.

## Typography

**Display Font:** Bricolage Grotesque (with Figtree, system-ui)
**Body Font:** Figtree (with system-ui, -apple-system, Segoe UI)

**Character:** Bricolage gives headings a chunky, slightly quirky campus-poster voice; Figtree stays round, legible and out of the way. The pairing is the cheapest way to stop Cravd looking like a stock app.

Implementation note: `index.html` loads Bricolage (600 to 800) and `--display` in `src/index.css` points at it; headings, the wordmark, names and stat values all use `var(--display)`.

### Hierarchy
- **Display** (800, 28px, 1.1, -0.025em): page titles such as "Hungry, {name}?"; the wordmark uses the same size at -0.04em.
- **Headline** (800, 22px, 1.15): hero taglines and the sign-up promise.
- **Title** (800, 17px, 1.25): section headers ("Invites for you", "Active now") and card titles.
- **Body** (400, 15px, 1.45): default text; fields use 16px so iOS doesn't zoom.
- **Body small** (500 to 600, 13 to 14px): metadata, helper lines, chips and buttons.
- **Label** (600 to 700, 11 to 12px): nav labels and shortcut-tile captions.

### Named Rules
**The Heavy Voice Rule.** Headings are 800 weight with negative tracking. Medium-weight headings read as stock UI.

## Layout

A single phone column, max 480px, centered on larger screens. Pages pad 16px at the sides (16px top, 20px bottom), and the shell reserves about 104px at the bottom for the fixed nav. Stacks use 10px gaps; rows use 8px. The sticky navy top bar (wordmark left, round Messages button right) respects the top safe area.

Home and sign-up pull the navy band down into a hero with negative margins. On home, a white shortcut-tile tray overlaps the band's lower edge by 34px, making a clear navy-to-fog seam. Tile grids use 4 columns, with reflow below 420px and 380px.

## Elevation & Depth

Depth is soft and navy-tinted, never gray. Cards rest on a low ambient shadow and lift on hover; there are no hairline borders on primary surfaces. The nav bar casts a faint shadow upward instead of using a border.

### Shadow Vocabulary
- **Rest** (`box-shadow: 0 2px 10px rgba(24, 43, 73, 0.08)`): cards at rest.
- **Lift** (`box-shadow: 0 6px 20px rgba(24, 43, 73, 0.12)`): hovered link cards, the top-pick card, the shortcut tray.
- **Nav underglow** (`box-shadow: 0 -2px 12px rgba(24, 43, 73, 0.06)`): the bottom nav bar.
- **Sun glow** (`box-shadow: 0 4px 12px rgba(198, 146, 20, 0.35)`): only under the yellow New Invite nav button.
- **Focus halo** (`box-shadow: 0 0 0 3px #e3eff7`): focused fields.

### Named Rules
**The Navy Shadow Rule.** Shadows are tinted with navy (24, 43, 73), never neutral black, so depth stays in the palette.

## Shapes

Generously rounded and friendly. Cards round at 18px, sheets and trays at 24px, fields and small tiles at 12 to 16px. Every button, chip and tab is a full pill (999px). Avatars, the Messages button, the New Invite nav button and the sign-up plate are perfect circles. The navy sign-up hero rounds only its bottom corners (24px), like a band hanging from the top edge.

## Components

### Buttons
Pills that press in, not lift.
- **Shape:** full pill (999px).
- **Primary:** UCSD Blue fill, white 700-weight text, 10px 18px padding; hover goes to Deep Harbor Blue.
- **Main action:** the full-width yellow pill, 52px tall, 17px navy text. One per screen.
- **Secondary:** white with a hairline border and navy text. **On** state: navy fill, white text.
- **Link:** UCSD Blue, 700 weight, no underline treatment beyond the browser default.
- **Press:** `transform: scale(0.97)` over 0.1s.

### Chips
- **Style:** white pill, hairline border, 14px 600-weight navy text, 7px 14px padding.
- **Selected:** UCSD Blue fill, white text.
- **Match:** Yellow Cream fill, navy text, no border, for flavor words both people share.
- **Free / Warning:** Mint with green text for free status; solid Chili with white text for a selected allergen.

### Cards / Containers
- **Corner Style:** 18px.
- **Background:** Paper on Fog; Chili Blush for allergen warnings.
- **Shadow Strategy:** Rest, lifting to Lift on hover (see Elevation).
- **Border:** none.
- **Internal Padding:** 14px.

### Inputs / Fields
- **Style:** white fill, hairline border, 12px radius, 16px text.
- **Focus:** border turns UCSD Blue with a 3px Blue Mist halo; no outline.

### Navigation
- **Top bar:** sticky navy band, white Bricolage wordmark with the yellow accent letter, round translucent-white Messages button with a red unread badge.
- **Bottom nav:** white bar with an upward shadow; 11px icon-over-label items in Slate; active item turns UCSD Blue with a heavier stroke. The center New Invite button is a 56px yellow circle raised 26px above the bar, ringed in white with the Sun glow.

### Top Pick Card (signature)
Blend's winning dish sits on a navy card with white text, muted lines in light blue-gray, and a yellow action: the band and the sun in one card.

### Shortcut Tray (signature)
A white tray of four tiles overlapping the navy home hero; each tile is a 54px Blue Mist (or Yellow Cream) rounded square holding an icon over a 12px bold caption.

## Do's and Don'ts

### Do:
- **Do** keep a navy band at the top of every screen and let heroes extend it.
- **Do** spend yellow (#ffcd00) on exactly one main action per screen, with navy text on it.
- **Do** use UCSD Blue (#00629b) for every other interactive element and focus state.
- **Do** set headings in Bricolage Grotesque at 800 weight with negative tracking.
- **Do** tint all shadows navy (rgba 24, 43, 73).
- **Do** make every button, chip and tab a full pill.

### Don't:
- **Don't** let the system read as stock components: a white rounded card with a pill inside is not enough on its own. Pair it with the navy band, the rationed yellow, Bricolage headings or real Cravd content.
- **Don't** use green or red for anything but status, availability and warnings.
- **Don't** use Triton Gold (#c69214) as a fill or text color.
- **Don't** put hairline borders on cards; depth comes from shadow.
- **Don't** use neutral gray or black shadows.
