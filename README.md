# Vicente Matus · Casa

Casa is a playable portfolio built with Next.js, React and Canvas. The game runs at `/` and `/casa/`. The previous website is available at `/classic/`. The older static homepage remains at [archive.html](public/archive.html) and the forest at [hero.html](public/hero.html).

![Casa with interactive links](docs/casa-preview.png)

## Run locally

Use Node.js 24 and pnpm 9.9. Run `pnpm install --frozen-lockfile` followed by `pnpm dev` for live edits.

## Verify the static export

Run `pnpm build` and serve the contents of `out/`. The local preview uses uv and listens on port 4178.

```sh
pnpm start
```

With the preview running and Chrome installed, use another terminal to run the checks.

```sh
uv run --with playwright tests/export.py
node tests/village.mjs
```

## Explore Casa

Move with arrows, WASD or the touch controls. Space advances dialogue and interacts with nearby items. Escape on the controls screen starts the greeting. Press it again to skip the remaining dialogue. Select Curriculum to read the complete biography.

The first external web link asks for permission. Space shows a short animation before the browser opens a new tab. If the browser blocks it, use the direct link in the prompt. The village exit is currently locked.

Edit [the biography](src/room/intro.js) and [contact links](src/room/objects.js) to update the game and `/llms.txt`. Gameplay requires JavaScript. The export includes canonical and social metadata, Person structured data, a sitemap and robots.txt.
