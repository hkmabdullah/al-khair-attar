import { cp, mkdir, rm } from "node:fs/promises";

const output = new URL("../dist/", import.meta.url);
const root = new URL("../", import.meta.url);
const entries = [
  "index.html",
  "product.html",
  "content-page.html",
  "category-page.html",
  "robots.txt",
  "sitemap.xml",
  "assets",
  "blog",
  "category",
  "admin",
];

await rm(output, { recursive: true, force: true });
await mkdir(output, { recursive: true });

for (const entry of entries) {
  await cp(new URL(entry, root), new URL(entry, output), {
    recursive: true,
    force: true,
  });
}

console.log("Static storefront assembled in dist/.");
