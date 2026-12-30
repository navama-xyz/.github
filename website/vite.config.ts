import { fileURLToPath } from "node:url";
import { renderToStaticMarkup } from "react-dom/server";
import { defineConfig, runnerImport, type Plugin } from "vite";

const file = (path: string) => fileURLToPath(new URL(path, import.meta.url));

/** Writes the React page into the HTML, so visitors do not download React. */
function reactToHtml(): Plugin {
  return {
    name: "react-to-html",
    transformIndexHtml: {
      order: "pre",
      async handler(html, { path, server }) {
        const { module } = await runnerImport<typeof import("./src/pages.tsx")>(file("src/pages.tsx"));
        const page = path.endsWith("404.html") ? module.notFound : module.home;
        const body = renderToStaticMarkup(page);
        // While editing, the browser can't reach ../logos/ by itself.
        const logos = server ? `/@fs${file("../logos/")}` : "../logos/";
        return html.replace("<!--page-->", () => body.replaceAll("../logos/", logos));
      },
    },
    handleHotUpdate({ server }) {
      server.ws.send({ type: "full-reload" });
    },
  };
}

export default defineConfig({
  plugins: [reactToHtml()],
  // The logos are in the repository's logos/ folder.
  server: { fs: { allow: [".."] } },
  build: {
    assetsInlineLimit: 0,
    modulePreload: false,
    rollupOptions: { input: [file("index.html"), file("404.html")] },
  },
});
