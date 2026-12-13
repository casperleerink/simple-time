import { watch } from "node:fs";

const root = new URL("../", import.meta.url).pathname;
const dist = new URL("../dist/", import.meta.url);
const watched = ["system", "site", "examples"];

/** What each page is built by, and the file it comes out as. A gallery can be of one component: `/gallery/knob`. */
const pages = {
  gallery: (section?: string) => ({ script: "gallery.tsx", args: section ? [section] : [], file: section ? `gallery-${section}.html` : "gallery.html" }),
  play: () => ({ script: "play.build.ts", args: [], file: "play.html" }),
  guide: () => ({ script: "guide.tsx", args: [], file: "guide.html" }),
  examples: () => ({ script: "examples.build.ts", args: [], file: "examples.html" }),
};

const isPage = (name: string | undefined): name is keyof typeof pages => name !== undefined && name in pages;

const shell = `<style>body{margin:0;padding:16px;background:var(--color-frame,#121317)}.served{display:flex;gap:16px;padding:0 16px 12px;font:500 12px/16px var(--font,system-ui)}.served a{color:var(--color-text-secondary,#989CA8);text-decoration:none}.served a:hover{color:var(--color-text,#E9EBEF)}pre{color:#F7657A;white-space:pre-wrap;font:12px/16px monospace;padding:16px}</style>
<nav class="served">${Object.keys(pages)
  .map((name) => `<a href="/${name}">${name[0]?.toUpperCase()}${name.slice(1)}</a>`)
  .join("")}</nav>
<script>new EventSource("/changes").onmessage=()=>location.reload()</script>`;

const shown = (html: string) => html.replace("<body>", `<body>${shell}`);

/** A page is built once for each change, by a fresh process, so that it never draws code from before the change. */
const built = new Map<string, Promise<string>>();

const build = async ({ script, args, file }: ReturnType<(typeof pages)[keyof typeof pages]>) => {
  const run = Bun.spawn(["bun", `site/${script}`, ...args], { cwd: root, stdout: "ignore", stderr: "pipe" });
  const said = await new Response(run.stderr).text();
  if ((await run.exited) !== 0) return shown(`<body><pre>${Bun.escapeHTML(said)}</pre>`);
  return shown(await Bun.file(new URL(file, dist)).text());
};

const open = new Set<ReadableStreamDefaultController<string>>();
let soon: ReturnType<typeof setTimeout> | undefined;

for (const folder of watched)
  watch(`${root}${folder}`, { recursive: true }, () => {
    clearTimeout(soon);
    soon = setTimeout(() => {
      built.clear();
      for (const page of open) page.enqueue("data: changed\n\n");
    }, 100);
  });

const server = Bun.serve({
  port: Number(process.env.PORT ?? 4600),
  idleTimeout: 0,
  fetch: (request) => {
    const [name = "gallery", section] = new URL(request.url).pathname.split("/").filter(Boolean);
    if (name === "changes") {
      let mine: ReadableStreamDefaultController<string>;
      const changes = new ReadableStream<string>({
        start: (controller) => {
          mine = controller;
          open.add(controller);
        },
        cancel: () => {
          open.delete(mine);
        },
      });
      return new Response(changes, { headers: { "content-type": "text/event-stream", "cache-control": "no-store" } });
    }
    if (!isPage(name)) return new Response("No such page", { status: 404 });
    const page = pages[name](section);
    const html = built.get(page.file) ?? build(page);
    built.set(page.file, html);
    return html.then((body) => new Response(body, { headers: { "content-type": "text/html; charset=utf-8", "cache-control": "no-store" } }));
  },
});

console.log(`The gallery, the playground and the guide are on ${server.url}`);
