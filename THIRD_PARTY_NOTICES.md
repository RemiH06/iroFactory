# Third-party notices

iroFactory's own code is MIT licensed (see `LICENSE`). Some themes include code, data or images from third parties. Those parts keep their own license and are **not** covered by iroFactory's MIT license. Each theme file also lists its third-party parts in a comment at the top and credits them in its footer.

## Code

| Source | Author | License | Used in |
|---|---|---|---|
| [React Bits](https://github.com/DavidHDev/react-bits) | David Haz ([@DavidHDev](https://github.com/DavidHDev)) | MIT + Commons Clause | apolo, bookworm, disco, elixir, forge, lambda, metro, odysseus, sherry, shui |
| [WebGL-Fluid-Simulation](https://github.com/PavelDoGreat/WebGL-Fluid-Simulation) | Pavel Dobryakov ([@PavelDoGreat](https://github.com/PavelDoGreat)) | MIT (`shared/components/fluid-sim/LICENSE-pavel`) | shui (Splash Cursor is built on it), disco (`fluid-sim`: the simulation with bloom and sunrays, plus its dithering texture) |
| [Three.js](https://threejs.org) r186 · `shared/vendor/three/` (minified core + GLTFLoader, BufferGeometryUtils, SkeletonUtils, meshopt decoder, RoundedBoxGeometry, RoomEnvironment; WebGPU build as three.core/webgpu/tsl.min.js with the car, person, streetlight and traffic light generators, LoftGeometry, OrbitControls) | three.js authors ([@mrdoob](https://github.com/mrdoob)) | MIT (`shared/vendor/three/LICENSE`) | apolo (3D statue, petals), odysseus (celestial sphere, paper cards, sheet curl), shui (fish school, descent, ice, particles), metro (Guadalajara in 3D), disco (floating 3D objects), ludus (Rubik cube navigation), tarot (tapestry relief, card deck, skull vitrines), rem (the cathedral and its forest), empress (the vase and its room), balam (the jungle), extract (the plant and its worlds), sideral (the whole sky) |
| [anime.js](https://animejs.com) v4.5.0 · `shared/vendor/anime/anime.esm.min.js` (ESM bundle) and `anime-three.esm.min.js` (the same core plus its Three.js adapter, bundled with `three` left external) | Julian Garnier ([@juliangarnier](https://github.com/juliangarnier)) | MIT (`shared/vendor/anime/LICENSE.md`) | odysseus, metro (departures board), forge (breakers, cables, titles, scope knobs, cursor), ludus (Shuffle title, Bubble Menu, the solids and the hyperspace through the Three.js adapter, race track on a motion path, board game dice and draggable tokens, engine speed and precision), tarot (shuffle and deal, card flips, skull swaps, tapestry fades through the Three.js adapter), mirai (the logo misuse tiles that wobble and shatter) |
| [Motion](https://motion.dev) v11.18.2, mini build, inlined | Motion B.V. ([@motiondivision](https://github.com/motiondivision)) | MIT | apolo |

React Bits components ported per theme:

- **apolo** · Circular Gallery, LightRays, Ripple Distortion
- **bookworm** · Ghost Fibers, Glass Icons, Masked Heading, Paper Crumple, Side Rays
- **disco** · Halftone Reveal, Prism, Soft Aurora, Split Flap Text, Spotlight Card, Staggered Menu
- **elixir** · Antigravity, Gooey Nav, Infinite Spiral, Light Pillar, Line Sidebar, Liquid Chrome, Meta Balls, Refine Frame, Tech Text
- **forge** · Electric Border, Laser Flow, Lightning, Molten Metal, Noise, Split Flap Text, Strands, Target Cursor
- **ludus** · Bubble Menu, Cubes, Shuffle
- **lambda** · Fluid Glass, Logo Loop, Magnet Lines, Staggered Menu, Stroke Text, Waves
- **metro** · Border Glow, Cursor Grid, Dock, Dome Gallery, Lattice Loader, Warp Text
- **odysseus** · Galaxy, Gradient Text, Tear Ticket, Topography
- **sherry** · ASCII Text, Dither, Dither Veil, Pixel Card
- **shui** · Blur Text, Ferrofluid, Morph Slider, Splash Cursor

The React Bits license allows using the components as part of an application, website or product, but not selling, sublicensing or redistributing the components themselves, alone, in a bundle or as a ported version. The ports here are part of the iroFactory documentation sites and are not offered as a standalone component library.

## Data and images

| Source | License | Used in |
|---|---|---|
| [OpenStreetMap](https://www.openstreetmap.org/copyright) · © OpenStreetMap contributors | ODbL 1.0 | odysseus (streets, water and parks around each port), metro (Guadalajara: Tren Ligero lines and stations, streets, parks and buildings) |
| [Natural Earth](https://www.naturalearthdata.com) | Public domain | odysseus (world map and coastlines), extract (the land on one of its treasures, `assets/data/extract/tierra.js`) |
| [Simple Icons](https://simpleicons.org) v16.34.0 · tool logos | CC0 1.0 (the brands belong to their owners) | lambda (tool strip) |
| "Apollo Statue" · 3D scan by artfletch ([Sketchfab](https://sketchfab.com/3d-models/apollo-statue-a01dbaf0b7db4c308c9fcecade6d4283)) · reduced to 142k triangles, 2048 px texture, meshopt compression | CC BY 4.0 | apolo (`assets/models/apolo/apollo-statue.glb`) |
| Taco · [Poly by Google](https://poly.pizza/m/56s2tfG_ofG), BEER · [sugamo](https://poly.pizza/m/40Ke6-N0q7l), Soda Can · [jeremy](https://poly.pizza/m/cNjAaDY27fQ) (via Poly Pizza) · `assets/models/disco/*.glb` (meshopt) | CC BY 3.0 | disco (floating 3D objects) |
| [Animated Fish Pack](https://quaternius.com) by Quaternius · `assets/models/shui/*.glb` (FBX converted to GLB, materials merged into vertex colors, meshopt) | CC0 1.0 | shui (x-ray sea animals) |
| Plaster casts · 3D scans of the [Royal Cast Collection](https://www.smk.dk/en/article/smk-3d/) of SMK, National Gallery of Denmark (Apollo Belvedere, Venus de Milo, Discobolus, Artemision Zeus or Poseidon, Doryphoros, Kore in chiton and epiblema) · `assets/models/apolo/*.glb` once downloaded and reduced with gltf-transform | CC0 | apolo (the glyptotheque) |
| Laocoon Group · 3D scan of the SMK cast, textured by the [Bonn Center for Digital Humanities](https://sketchfab.com/bcdh) · `assets/models/apolo/laocoonte.glb` | CC BY 4.0 | apolo (the glyptotheque) |
| Torso of a Kouros (1953.125) and Antonio Canova's Terpsichore Lyran (1968.212) · 3D scans by [The Cleveland Museum of Art](https://sketchfab.com/clevelandart), Open Access · `assets/models/apolo/kuros.glb`, `terpsicore.glb` | CC0 | apolo (the glyptotheque) |
| Bird skulls · 13 3D scans by the [Museu d'Història Natural de la Universitat de València](https://sketchfab.com/MUVHN) (MUVHN), Bird Skulls collection on Sketchfab (Dept. of Zoology, Faculty of Biological Sciences) · `assets/models/tarot/*.glb` (reduced to ~60k triangles, 1024 px WebP texture, meshopt) | CC BY 4.0 | tarot (the vitrines) |
| "Cologne Cathedral" · 3D model by Shahriar Shahrabi ([Sketchfab](https://sketchfab.com/3d-models/cologne-cathedral-200bac005a2e42458e64060d9719cd06)) · reduced and recompressed (meshopt, WebP textures) by `assets/data/rem/modelos.mjs` | CC BY 4.0 | rem (`assets/models/rem/catedral-colonia.glb`) |
| "Old church modeling - Interior Scene" · 3D model by Aurélien Martel ([Sketchfab](https://sketchfab.com/3d-models/old-church-modeling-interior-scene-eb6cf543aa7d45e3acee49887ae3135c)) · reduced and recompressed (meshopt, WebP textures) by `assets/data/rem/modelos.mjs` | CC BY 4.0 | rem (`assets/models/rem/nave.glb`) |
| "Vault, Senlis Cathedral, France" · 3D model by Zoilo ([Sketchfab](https://sketchfab.com/3d-models/vault-senlis-cathedral-france-461c7770fad34ae09377f9d267bcdeb6)) · reduced and recompressed (meshopt, WebP textures) by `assets/data/rem/modelos.mjs` | CC BY 4.0 | rem (`assets/models/rem/boveda-senlis.glb`) |
| "Rosetón 2021 Rose window" · 3D model by carlos.moreno.g ([Sketchfab](https://sketchfab.com/3d-models/roseton-2021-rose-window-9785040d7f5245a38a2c4b1f15912b5c)) · reduced and recompressed (meshopt, WebP textures) by `assets/data/rem/modelos.mjs` | CC BY 4.0 | rem (`assets/models/rem/roseton.glb`) |
| "Old tree" · 3D model by evolveduk ([Sketchfab](https://sketchfab.com/3d-models/old-tree-3cb4d59eb4844dc4802480e9ee53785e)) · reduced and recompressed (meshopt, WebP textures) by `assets/data/rem/modelos.mjs` | CC BY 4.0 | rem (`assets/models/rem/arbol-viejo.glb`) |
| "3 English Oak Set (Quercus Robur) *Updated" · 3D model by Yag1z ([Sketchfab](https://sketchfab.com/3d-models/3-english-oak-set-quercus-robur-updated-750fac732a8c453e9dd748f1396275fa)) · reduced and recompressed (meshopt, WebP textures) by `assets/data/rem/modelos.mjs` | CC BY 4.0 | rem (`assets/models/rem/robles.glb`) |
| "Ornate Cross, St. Peter's Church of Llanwenarth" · 3D model by Thomas Flynn ([Sketchfab](https://sketchfab.com/3d-models/ornate-cross-st-peters-church-of-llanwenarth-1fa4ab76d8514d5bab79912faca486fd)) · reduced and recompressed (meshopt, WebP textures) by `assets/data/rem/modelos.mjs` | CC BY 4.0 | rem (`assets/models/rem/cruz-cementerio.glb`) |
| "Medieval Candelabra (Free Download)" · 3D model by NeverSleep ([Sketchfab](https://sketchfab.com/3d-models/medieval-candelabra-free-download-a3467b35348244b6a26897d46f218f86)) · reduced and recompressed (meshopt, WebP textures) by `assets/data/rem/modelos.mjs` | CC BY 4.0 | rem (`assets/models/rem/candelabro.glb`) |
| "Candles Asset Pack" · 3D model by Em Marshall ([Sketchfab](https://sketchfab.com/3d-models/candles-asset-pack-56a68205dae649a388c6e3ba04145a9e)) · reduced and recompressed (meshopt, WebP textures) by `assets/data/rem/modelos.mjs` | CC BY 4.0 | rem (`assets/models/rem/velas.glb`) |
| "Arcane Grimoire on Lectern" · 3D model by Noobozkurt ([Sketchfab](https://sketchfab.com/3d-models/arcane-grimoire-on-lectern-96622987667c4b30b85c6867afbb64c0)) · reduced and recompressed (meshopt, WebP textures) by `assets/data/rem/modelos.mjs` | CC0 1.0 | rem (`assets/models/rem/atril-grimorio.glb`) |
| "Altar cross (napriestolnyj)" · 3D model by Virtual Museums of Małopolska ([Sketchfab](https://sketchfab.com/3d-models/altar-cross-napriestolnyj-c394785cdb6f4a01b4e804bd7c307ec9)) · reduced and recompressed (meshopt, WebP textures) by `assets/data/rem/modelos.mjs` | CC0 1.0 | rem (`assets/models/rem/cruz-altar.glb`) |
| "Portable small altar" · 3D model by Virtual Museums of Małopolska ([Sketchfab](https://sketchfab.com/3d-models/portable-small-altar-931b869d79854e0cb8b8a227e79ae150)) · reduced and recompressed (meshopt, WebP textures) by `assets/data/rem/modelos.mjs` | CC0 1.0 | rem (`assets/models/rem/retablo.glb`) |
| "Bat" · 3D model by matisosanimation ([Sketchfab](https://sketchfab.com/3d-models/bat-28af38de4d2c401d809148c7f63a73f9)) · reduced and recompressed (meshopt, WebP textures) by `assets/data/rem/modelos.mjs` | CC BY 4.0 | rem (`assets/models/rem/murcielago.glb`) |
| Fish radiographs · photos by Sandra Raredon, from the Smithsonian exhibition «X-Ray Vision: Fish Inside Out» | Credited to the photographer and the exhibition | elixir, shui, extract (the porcupinefish in its proun) |
| The 色 glyph of [Shippori Mincho](https://github.com/fontdasu/ShipporiMincho) ExtraBold by FONTDASU, converted to outlines (no font is shipped) | SIL OFL 1.1 | the iroFactory logo (`shared/components/brand/brand.js`, `assets/logo/`) |
| Eight glyphs (后窯一二〇製准駁) of [LXGW WenKai TC](https://github.com/lxgw/LxgwWenkaiTC), converted to outlines (no font is shipped) | SIL OFL 1.1 | empress (`assets/data/empress/trazos.js`) |
| Dresden Codex (Codex Dresdensis, Mscr.Dresd.R.310) · photographs by [SLUB Dresden](https://digital.slub-dresden.de/id280742827), pages 8, 13, 15, 20, 24 to 27, 34 to 36, 40, 45, 50, 54, 60 and 65 and two blank ones · jaguar, day signs, numerals, glyph blocks, figures, offerings, the serpent used as navigation, red bands and paper traced or cut from them. In the murals, the animal and glyph block of the ring platform, the offerings, the foot, Kaan's helmet and the heads of Balam, Mo' and Kimi are traced; the bodies, costumes, Áak, Soots', referee, musicians and crowd are drawn by code after studying pages 46 to 50 and 60. The colors, the mask, the feather crest and the jungle are iroFactory's own | Public Domain Mark 1.0 | balam (`assets/img/balam/`) |
| Public data of [github.com/RemiH06](https://github.com/RemiH06) (repository names, dates, monthly commit counts and READMEs), downloaded by `assets/data/sideral/bajar.mjs` · `assets/data/sideral/universo.json` and `leeme/` | Each README keeps the license of its repository. The ones of `mebo2024` (a fork) and `examen-final-pcd-2026` were written by the people who taught those courses, and the page says so | sideral |
| Quote from Galileo's *Sidereus Nuncius* (1610), translated into Spanish by iroFactory from the [English version by Edward Stafford Carlos](https://www.gutenberg.org/ebooks/46036) (1880) | Public domain | sideral (the notebook) |

## Fonts from ffonts.net (unmodified; embedded in the older single-file themes, as files in `assets/fonts/` in the migrated ones)

| Font | Author | License | Used in |
|---|---|---|---|
| BPdots Vertical Bold | George Triantafyllakos (Backpacker) | Freeware | forge (section titles) |
| Universe | Vincent Labonne | Free Font (as stated in the font file) | forge (nixie cathodes) |
| Y2KBUG | Ray Larabie (Larabie Fonts) | Freeware | shui (title, section headings, scroll button) |
| Dolphian | Unknown («Please Steal This Font», as stated in the font file) | Free to use and modify | apolo (titles) · two broken tables removed (PCLT, kern) so browsers accept it; glyphs untouched |
| GreeKish | Manfred Klein | Freeware (Manfred Klein's usual terms; no license text in the file) | apolo (only its Greek vase dingbats, as section dividers) |
| Boogie Nights NF | Nick Curtis (Nick's Fonts) | Nick's Fonts license: free for personal and paid projects, no modification | disco (split flap board, headings, metrics) |
| Debonair Inline NF | Nick Curtis (Nick's Fonts) | Nick's Fonts license: free for personal and paid projects, no modification | odysseus (port titles, cards) |
| CassandraTwo | Manfred Klein | Freeware (Manfred Klein's usual terms; no license text in the package) | tarot (title and section headings) |
| Grenadier NF | Nick Curtis (Nick's Fonts) | Nick's Fonts license: free for personal and paid projects, no modification (license text inside the font file) | tarot (subtitles, names, card titles) |
| Busorama | A. Carr | Freeware (as stated in the font file) | tarot (labels, numbers, buttons) |
| Cabaret Voltaire | Haimeluna ([morbofly.com](http://www.morbofly.com)) | Free with mandatory credit: "Cabaret Voltaire" Designed by Haimeluna | odysseus (boarding pass codes, map labels) |

## Other fonts shipped as files (unmodified)

| Font | Author | License | Used in |
|---|---|---|---|
| [Gandhi Serif](https://ctan.org/pkg/gandhi) (Regular, Italic, Bold) | Cristóbal Henestrosa, Raúl Plancarte, Gabriela Varela and David Kimura, for Librerías Gandhi | Own license: install, distribute and use in commercial or non-commercial work, and save in other formats; no modification in a font editor, no sale or rental | balam (all text) |

## Design references (no code copied)

- Figma riff "Ice cubes" by [@helorebyron](https://www.figma.com/@helorebyron) · shui ice containers
- Figma riffs by [@hardikgondhiya](https://www.figma.com/@hardikgondhiya) (charge along cables), [@nellucci](https://www.figma.com/@nellucci) (storm ribbons) and [@quanhoangindex](https://www.figma.com/@quanhoangindex) (ASCII with a wave) · forge
- Figma riff (glass helix) by [@brettmcm](https://www.figma.com/@brettmcm) · lambda hero helix, written from scratch as a shader
- Figma riffs by [@singhshristi](https://www.figma.com/@singhshristi) (bottle caps pulling focus) and [@dd_uiux](https://www.figma.com/@dd_uiux) (glass bento design system) · disco gallery and component bentos
- Figma riff "Iconic Cities" by [@ariantaheri](https://www.figma.com/@ariantaheri) · odysseus port carousel
- motion.dev examples "js-tilt-card" and "Shader Lens" · apolo, rebuilt from the concept

- Figma riff by [@vdwjulien](https://www.figma.com/@vdwjulien) (grayscale halftone with a crop-marked color window and a duotone with grain) · ludus ending.

## License texts

### React Bits

```
MIT + Commons Clause License Condition v1.0

Copyright (c) 2026 David Haz

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, and distribute the Software as part of
an application, website, or product, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

Commons Clause Restriction: You may use this Software, including for any
commercial purpose, so long as you do not sell, sublicense, or redistribute
the components themselves-whether alone, in a bundle, or as a ported version.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.
```

### WebGL-Fluid-Simulation

```
MIT License

Copyright (c) 2017 Pavel Dobryakov

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.
```

### Motion

```
The MIT License (MIT)

Copyright (c) 2024 Motion B.V.

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.
```
