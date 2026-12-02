# SecondLook brand

SecondLook belongs to the same brand family as Halisi and ClearMyBill. It reuses their approved colours, neutrals, radii and flat style, and adds its own mark.

## The idea in one line

**Two lenses.** The first look and the second look overlap, and the lime proof diamond sits exactly where they overlap, which is where the truth gets checked.

## Colour (shared family palette, flat fills, no gradients)

| Token | Hex | Role |
|---|---|---|
| `indigo` | **#3D2BE0** | Trust. The logo tile, primary buttons, bands, the footer and skyline |
| `lime` | **#C8F23A** | Proof. The diamond in the mark, the highlighted word, the main call to action on dark. One lime moment per view. |
| `ink` | **#121218** | Text, phone bezels, dark canvas |
| `paper` | #FFFFFF | Light canvas, text on indigo |

Neutrals, status colours and contrast rules are identical to the Halisi and ClearMyBill guides. Lime is never text on white (1.29:1), and indigo is never text on ink (2.33:1). In dark mode accent text uses `#9D92FF`.

## Type

Manrope (SIL Open Font License, bundled in `client/public/fonts`). ExtraBold 800 for display and the wordmark, Bold 700 for headings, SemiBold 600 for buttons, Medium 500 for body, tabular figures for every amount. Monospace only for evidence ids.

## Logo

| Asset | File |
|---|---|
| Mark (source) | [logo/secondlook-mark.svg](logo/secondlook-mark.svg) |
| Animated mark and wordmark | `client/src/components/Logo.astro` (inline SVG and CSS) |
| Favicon | `client/public/favicon.svg` |
| PWA icons | `client/public/brand/icon-192.png`, `icon-512.png`, `icon-maskable-512.png`, `icon-180.png` (iOS, opaque) |

**Construction** on a 512 grid. A rounded tile (radius 112, the family's squircle ratio). Two white rings of radius 98 and stroke 40, centred at x 198 and x 314. A lime square of 60 with radius 12, rotated 45 degrees, centred at 256, 256.

**Wordmark.** "Second" in ink (white on dark) and "Look" in indigo text (lime on dark), Manrope 800, tracked −3%.

**Animation** (about 1.6 s, then an idle every 9 s).
1. The tile tilts and scales in.
2. The first ring draws itself.
3. The second ring slides in over it.
4. The lime diamond drops into the overlap.
5. Idle. Every 9 seconds the second ring takes another look (a small slide and settle) and the diamond glints.

Reduced motion, from the system setting or the accessibility dock's "Stop animations", shows the final pose with no motion.

**Don'ts.** Recolour the tile, put the mark on lime, add shadows or gradients, animate faster than the original.

## Shape and space

Radii 12 (inputs, chips), 20 (cards), 28 (sheets), 40 (CTA frame) and 999 (pills, buttons). Phones use 56 px corners on the site and 72 px in the film, with an Ink bezel and a Dynamic Island. 4-point spacing grid. No drop shadows.

## Hero film

Source in [video/hero](video/hero), built with HyperFrames and GSAP at 1920×1080, 30 fps, silent, about 18 s, looping.

| Beat | Ground | On screen |
|---|---|---|
| A, 0 to 4.6 s | Indigo | "A text asks for money." A fake KRA refund text arrives on an iPhone |
| B, 4.3 to 8.9 s | Lime flood | "Share it. Get evidence." The share sheet, then the live trace ticks through |
| C, 8.6 to 13.1 s | Indigo flood | "Proof, not guesses." Verdict Scam 97% with numbered evidence |
| D, 12.8 to 16 s | Lime flood | "Nothing is sent without your yes." The approval card is approved |
| E, 15.8 to 18 s | Indigo | The mark assembles, the wordmark and tagline land, then it clears to frame 0 for a seamless loop |

Rebuild it with these commands, run from `docs/branding/video/hero`.

```bash
npx --yes hyperframes@0.9.72 check
```
```bash
npx --yes hyperframes@0.9.72 render --output renders/secondlook-hero.mp4
```

Renders are ignored by git. The site copies live in `client/public/media`.
