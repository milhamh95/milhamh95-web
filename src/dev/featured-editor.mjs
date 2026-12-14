import { readdir, readFile, writeFile } from "node:fs/promises";

const POSTS = new URL("../content/blog/", import.meta.url);
const FILE = new URL("../data/featured.json", import.meta.url);

async function isPublished(id) {
  const files = await readdir(new URL(`${id}/`, POSTS));
  const index = files.find((file) => file === "index.md" || file === "index.mdx");
  return Boolean(index) && !/^draft:\s*true/m.test(await readFile(new URL(`${id}/${index}`, POSTS), "utf8"));
}

async function save(body) {
  const ids = JSON.parse(body);
  if (!Array.isArray(ids) || ids.length > 3 || new Set(ids).size !== ids.length) {
    throw new Error("Expected up to three different posts");
  }
  const folders = await readdir(POSTS);
  for (const id of ids) {
    if (!folders.includes(id) || !(await isPublished(id))) throw new Error(`Not a published post: ${id}`);
  }
  await writeFile(FILE, `${JSON.stringify(ids, null, 2)}\n`);
}

/** Lets the dev-only /featured page write src/data/featured.json. Never part of the build. */
export function featuredEditor() {
  return {
    name: "featured-editor",
    apply: "serve",
    configureServer(server) {
      server.middlewares.use("/__featured", (request, response) => {
        const reply = (status, message) => {
          response.statusCode = status;
          response.end(message);
        };
        // Both checks stop other websites open in the browser from writing the file.
        const { origin, host } = request.headers;
        if (request.method !== "POST" || request.headers["content-type"] !== "application/json") return reply(405, "POST JSON only");
        if (!origin || new URL(origin).host !== host) return reply(403, "Wrong origin");

        let body = "";
        request.on("data", (chunk) => (body += chunk));
        request.on("end", () => save(body).then(() => reply(200, "Saved"), (error) => reply(400, error.message)));
      });
    },
  };
}
