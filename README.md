# JORJ1989F35: Merry Manor

**Merry Manor**. A haunted house, but for Christmas lights. Take the sleigh-ride tour, about five and a half minutes, or get off and walk through eighteen scenes of lights, inflatables and moving displays.

- Eighteen scenes, from the front yard to a lake of sky lanterns
- About 77,000 bulbs that twinkle, chase and come on as you walk in
- Blow-up Santas, snowmen, penguins, bears and reindeer, and a ballroom where they inflate as you walk in
- A steam train, a carousel, a toy soldier parade, a rocket sleigh and a puppet theatre, all moving
- A music box with an old carol or tune for every scene
- Keyboard and mouse, controller or touch
- Draws at up to 4K, with moonlight shadows and live reflections you can switch off

Part of [J@ck's Projects](https://jorj1989f.github.io/JORJ1989F10/).

| Title | Folder |
| --- | --- |
| Merry Manor | `games/merry-manor/` |

## Turn the site on

1. Open **Settings**, then **Pages** in this repository.
2. Under **Branch**, choose **main** and **/ (root)**, then **Save**.
3. After a few minutes it is at https://jorj1989f.github.io/JORJ1989F35/games/merry-manor/

Everything it needs is in its folder, so it also plays with no connection. Browsers block this kind of page when it is opened straight from a disk, so run a small server in this folder first, such as `python3 -m http.server`, and open http://localhost:8000/games/merry-manor/

## What is inside

| Folder | What it holds |
| --- | --- |
| `games/merry-manor/js/` | The world. `world.js` and `detail.js` build scenes 1 to 8, `more.js` scenes 9 to 18, `lights.js` the bulbs, `props.js` the characters, `audio.js` the music box |
| `games/merry-manor/tex/` | Painted surfaces: wood, brick, stone, snow, sand, ice and cloth |
| `games/merry-manor/tools/` | `gen_tex.py`, which paints the pictures in `tex/` |
| `games/merry-manor/art/` | Cover, banner and screenshots for the library |
| `games/merry-manor/vendor/` | three.js 0.170 (MIT) |
| `games/merry-manor/fonts/` | Mountains of Christmas (Apache License 2.0) |

Produced by Jack Orville Rose Jr 2026

## The play box, 4K and the F10 menu

Every game page here loads `games/shared/screen.js` first. It starts the game in a box half as wide and half as high as the screen, sets the picture to 4K detail (full screen is 3840 x 2160, the box is its share of that), and lowers the detail by itself if a game runs slow. Phones and tablets fill the screen and keep the game's own detail.

**Big picture** (fills the window) and **Full screen** are buttons under the box, in the top right corner when there is no box, and Alt+Enter works everywhere. A game with its own box tells `screen.js` about it through `window.Box` (`set()` with either `third` or `mode`).

Press F10, or the button under the box, for the options menu (`games/shared/options.js`): more than 200 settings that work in every game. They cover game speed (slow motion to 8x, pause, frame by frame), shaders and filters (2x to 12x upscaling, SuperEagle, 2xSaI, xBR, CRT screens, palettes, art styles; `games/shared/shaders.js`), world mods for 3D games, sound, key and controller remapping, turbo, on-screen readouts, pictures, video recording and presets. Everything starts as the game was made.

Save states are in the same menu: they keep the game's saved progress in slots in your browser, and can be exported to a file and imported again, for one game or for all of them. Loading one restarts the game from that progress.

Adding a game: put `<script src="../shared/screen.js" data-game="folder-name"></script>` straight after `<head>`.
