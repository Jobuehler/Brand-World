# The Slow Press · Pulsenova Brand World

A single, explorable, gamified 3D mini-world that presents the Pulsenova brand as a physical place: a terraced quarter on a lakeside hillside, built around a press. It is a real 3D scene rendered to read as flat, hand-painted 2D animation — quantised cel lighting, drawn ink contours, coloured shadows and a cinematic split-tone grade.

Everything is 100% original and procedural. No downloaded models, no image textures, no audio files. Every sign, poster and card is drawn at runtime with Canvas2D in the two brand fonts.

## The concept

A brand is a world. The player explores it and discovers the brand as physical stations:

| Station | Place | Gives |
| --- | --- | --- |
| Positioning | The Reading Terrace | Positioning and ambition |
| Colour & Material | The Ink Cabinet | The colour and material system |
| Voice | The Proof Room | Tone of voice and rhythm |
| Services | The Atelier Row | The five services |
| The final building | The Bindery | The complete Brand Book |

Interacting collects Signatures. Collecting every type unlocks the Bindery. Every 45 to 60 seconds the Friday Run crosses the sky with a soft two-note chime.

Every brand-specific value lives in `src/brand.config.ts`. The entire world reskins by editing that file alone.

## Run it locally

```bash
npm install
npm run dev
```

The dev server binds to `http://127.0.0.1:46123`.

```bash
npm run build && npm run preview
```

## Controls

- `W A S D` or arrow keys to walk, `Shift` to run, `Space` to jump
- `E` or `Enter` to interact, `Escape` to open the Brand Book
- `O` toggles the ink-line pass, `G` toggles the colour grade
- Sound is off until enabled and only ever starts from a user gesture

## Accessibility

- **Flat path:** the complete Brand Book is available from the first frame via the "Read the Brand Book" control. Nobody is locked out by not playing.
- **Reduced motion:** `prefers-reduced-motion` disables the world event, ambient particles and idle drift.
- **Keyboard:** every station is reachable with keyboard only.

## Stack

Vite + React + TypeScript, `three`, `@react-three/fiber`, `@react-three/drei`, `@react-three/postprocessing` + `postprocessing`, `ecctrl` + `@react-three/rapier`, `zustand`, `r3f-perf` (dev only, append `?perf` to the URL).

### Rendering pipeline

1. **Cel shading** (`src/core/toon.ts`): cached `MeshToonMaterial` factory with hand-built gradient maps; the toon lighting chunk is patched so shadow bands tint toward blue-violet instead of grey.
2. **Ink lines** (`src/core/ink.ts`): a custom postprocessing effect drawing contours from the second difference of linearised depth, fading painterly with distance.
3. **Colour grade** (`src/core/grade.ts`): luminance-keyed split-tone with tinted black lift, plus high-threshold bloom and a light vignette.
4. **Palette discipline** (`src/core/palette.ts`): one module holds every colour; the single oxblood accent is reserved for interactive and focal objects.
5. **Procedural textures** (`src/core/textures.ts`): Canvas2D signs, fascias, banners, glows and the sky, typeset in Instrument Serif and Instrument Sans.
