/** What each page is built by, and the file it comes out as. `home` is the page at `/`. A gallery can be of one component: `/gallery/knob`. */
export const pages = {
  home: () => ({ script: "home.build.ts", args: [], file: "index.html" }),
  gallery: (section?: string) => ({ script: "gallery.tsx", args: section ? [section] : [], file: section ? `gallery-${section}.html` : "gallery.html" }),
  play: () => ({ script: "play.build.ts", args: [], file: "play.html" }),
  guide: () => ({ script: "guide.tsx", args: [], file: "guide.html" }),
  examples: () => ({ script: "examples.build.ts", args: [], file: "examples.html" }),
};

export type Page = ReturnType<(typeof pages)[keyof typeof pages]>;

export const isPage = (name: string | undefined): name is keyof typeof pages => name !== undefined && name in pages;

const root = new URL("../", import.meta.url).pathname;
const dist = new URL("../dist/", import.meta.url);

const shell = `<style>body{margin:0;padding:16px;background:var(--color-frame,#121317)}.served{display:flex;gap:16px;padding:0 16px 12px;font:500 12px/16px var(--font,system-ui)}.served a{color:var(--color-text-secondary,#989CA8);text-decoration:none}.served a:hover{color:var(--color-text,#E9EBEF)}pre{color:#F7657A;white-space:pre-wrap;font:12px/16px monospace;padding:16px}</style>
<nav class="served">${Object.keys(pages)
  .map((name) => (name === "home" ? `<a href="/">Simple Time</a>` : `<a href="/${name}">${name[0]?.toUpperCase()}${name.slice(1)}</a>`))
  .join("")}</nav>`;

/** A page is built by a fresh process, so that it never draws code from before a change. What comes back is the page under the links to every page, or what the build said when it failed. */
export const build = async ({ script, args, file }: Page, head = ""): Promise<{ ok: boolean; html: string }> => {
  const shown = (html: string) => html.replace("<body>", `<body>${shell}${head}`);
  const run = Bun.spawn(["bun", `site/${script}`, ...args], { cwd: root, stdout: "ignore", stderr: "pipe" });
  const said = await new Response(run.stderr).text();
  if ((await run.exited) !== 0) return { ok: false, html: shown(`<body><pre>${Bun.escapeHTML(said)}</pre>`) };
  return { ok: true, html: shown(await Bun.file(new URL(file, dist)).text()) };
};
