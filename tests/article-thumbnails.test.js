import { expect, test } from "bun:test";
import { AppRouterContext } from "next/dist/shared/lib/app-router-context.shared-runtime";
import { PathnameContext } from "next/dist/shared/lib/hooks-client-context.shared-runtime";
import { createElement } from "react";
import { renderToReadableStream } from "react-dom/server";

import { Layout } from "../components/screens/posts";
import { getPosts } from "../lib/mdx";

async function renderArticle(post, route) {
  const view = createElement(
    AppRouterContext.Provider,
    { value: {} },
    createElement(PathnameContext.Provider, { value: `/${route}/${post.slug}` }, createElement(Layout, { post, route })),
  );
  return new Response(await renderToReadableStream(view)).text();
}

test("Foxy's engineering article shows its thumbnail above the title", async () => {
  const post = getPosts("engineering-projects").find((post) => post.slug === "foxy-animatronic-jumpscare");
  const html = await renderArticle(post, "engineering-projects");
  const thumbnail = html.indexOf('aria-label="Foxy Animatronic Jumpscare thumbnail"');
  expect(thumbnail).toBeGreaterThan(-1);
  expect(thumbnail).toBeLessThan(html.indexOf('<h1 id="title">'));
  expect(html).toContain('data-variant="solid"');
});

test("software project articles retain their thumbnail and Spotify brand color", async () => {
  const post = getPosts("projects").find((post) => post.slug === "spotlite");
  const html = await renderArticle(post, "projects");
  expect(html).toContain('aria-label="Spotlite thumbnail"');
  expect(html).toContain("--thumbnail-solid:#1ED760");
});

test("engineering articles also support existing image thumbnails", async () => {
  const post = getPosts("engineering-projects").find((post) => post.slug === "foxy-animatronic-jumpscare");
  const html = await renderArticle({ ...post, media: { image: "/existing-photo.png" } }, "engineering-projects");
  expect(html).toContain('aria-label="Open image preview: Foxy Animatronic Jumpscare thumbnail"');
  expect(html).toContain("existing-photo.png");
});

test("articles without thumbnail metadata do not gain an empty header image", async () => {
  const post = {
    title: "A note",
    slug: "a-note",
    content: "A note without an image.",
    time: { created: "2026-12-10", updated: "2026-12-10" },
  };
  const html = await renderArticle(post, "thoughts");
  expect(html).toContain("A note without an image.");
  expect(html).not.toContain("project-image-a-note");
});
