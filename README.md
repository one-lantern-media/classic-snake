# Classic Snake Games: LCD Snake

The playable Snake for [classicsnakegames.com](https://classicsnakegames.com): Classic, Wrap and a Daily Snake board that is the same for everyone each day.

- `snake.js`: the whole game (about 13 KB, no dependencies, no cookies, no tracking). It mounts into any element with class `csg-game` (or id `csg-game`) and remounts after in-app page changes.
- `mascot.png`: the site mascot, shown on the start and game-over screens.
- `index.html`: a stand-alone page for testing; its canonical points to classicsnakegames.com/page/play.

Embed:

```html
<div class="csg-game"></div>
<script src="https://<github-user>.github.io/classic-snake/snake.js" defer></script>
```

Best scores are stored only in the player's own browser (localStorage).

(c) 2026 One Lantern Media, LLC. All rights reserved.
