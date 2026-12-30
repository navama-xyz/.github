# navama.xyz

Three full-screen pages, one after another, written in React and TypeScript and
built with Vite. React runs only in the build: visitors get plain HTML and CSS,
and one small script.

- `src/projects.ts`: the "For developers" list. **Add a project here.**
- `src/pages.tsx`: the home page and the "not found" page.
- `src/style.css`: the styles.
- `src/scroll.ts`: the movement from page to page. `duration` sets its speed.
- `public/share.png`: the picture for shared links, exported from
  `design/website-share-picture.figcraft`.

```sh
npm install
npm run dev        # while you edit
npm run build      # makes dist/
npm run preview    # shows dist/
```

## Hosting: Cloudflare Workers

| Setting | Value |
|---|---|
| Project name | `navama-xyz` (the same as in `wrangler.jsonc`) |
| Production branch | `main` |
| Root directory | `website` |
| Build command | `npm run build` |
| Deploy command | `npx wrangler deploy` |
| Custom domain | `navama.xyz` |

Node.js 22.12 or later (`.node-version`).
