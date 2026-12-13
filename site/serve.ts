import { watch } from "node:fs";
import { build, isPage, pages } from "./pages";

const root = new URL("../", import.meta.url).pathname;
const watched = ["system", "site", "examples"];

const reload = `<script>new EventSource("/changes").onmessage=()=>location.reload()</script>`;

/** A page is built once for each change. */
const built = new Map<string, Promise<string>>();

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
    const html = built.get(page.file) ?? build(page, reload).then((made) => made.html);
    built.set(page.file, html);
    return html.then((body) => new Response(body, { headers: { "content-type": "text/html; charset=utf-8", "cache-control": "no-store" } }));
  },
});

console.log(`The gallery, the playground and the guide are on ${server.url}`);
