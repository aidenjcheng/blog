import { existsSync, readFileSync } from "node:fs";

import { describe, expect, test } from "bun:test";
import * as radixColors from "@radix-ui/colors";
import { compileMDX } from "next-mdx-remote/rsc";
import { AppRouterContext } from "next/dist/shared/lib/app-router-context.shared-runtime";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";

import { ProjectThumbnailList } from "../components/project-thumbnail/project-thumbnail-list";
import Home from "../components/screens/home";
import { Thumbnail } from "../components/thumbnail";
import { ThumbnailPlayground } from "../components/thumbnail/playground";
import { getPosts } from "../lib/mdx";
import { parseThumbnail, thumbnailColors, thumbnailDefaults, thumbnailIcons } from "../lib/thumbnail";
import { MDX } from "../mdx-components";

const renderThumbnail = (props) => renderToStaticMarkup(createElement(Thumbnail, { icon: "spotify", color: "green", ...props }));

describe("thumbnail settings in MDX", () => {
  test("loads all five project thumbnails as component props", () => {
    const projects = getPosts("projects");
    expect(projects).toHaveLength(5);
    for (const project of projects) {
      expect(project.media.thumbnail).toBeDefined();
      expect(project.media.image).toBeUndefined();
      expect(existsSync(`public${thumbnailIcons[project.media.thumbnail.icon]}`)).toBe(true);
    }
  });

  test("accepts explicit style and squircle overrides", () => {
    const settings = {
      icon: "eye.fill",
      color: "pink",
      variant: "solid",
      squircle: true,
    };
    expect(parseThumbnail(settings)).toEqual(settings);
  });

  test.each([
    [null],
    [{ icon: "missing", color: "green" }],
    [{ icon: "toString", color: "green" }],
    [{ icon: "spotify", color: "missing" }],
    [{ icon: "spotify", color: "green", variant: "missing" }],
    [{ icon: "spotify", color: "green", squircle: "false" }],
  ])("rejects invalid settings: %j", (settings) => {
    expect(() => parseThumbnail(settings)).toThrow();
  });

  test("renders actual thumbnail components inside MDX", async () => {
    const element = MDX({
      source: '<Thumbnail icon="spotify" color="green" variant="solid" label="MDX thumbnail" />\n\n<ThumbnailPlayground />',
    });
    const { content } = await compileMDX(element.props);
    const html = renderToStaticMarkup(content);
    expect(html).toContain('aria-label="MDX thumbnail"');
    expect(html).toContain('data-variant="solid"');
    expect(html).toContain('aria-label="Thumbnail preview"');
  });

  test("renders the full playground documentation page", async () => {
    const post = getPosts("examples").find((post) => post.slug === "thumbnail-variants");
    expect(post).toBeDefined();
    const { content } = await compileMDX(MDX({ source: post.content }).props);
    const html = renderToStaticMarkup(content);
    expect(html).toContain('aria-label="Thumbnail preview"');
    expect(html).toContain("Set a project");
  });
});

describe("playground selects and Radix palettes", () => {
  test("provides a labeled shadcn Select for each playground setting", () => {
    const html = renderToStaticMarkup(createElement(ThumbnailPlayground));
    expect(html.match(/role="combobox"/g)).toHaveLength(3);
    for (const label of ["Style", "Color", "Icon"]) {
      const id = html.match(new RegExp(`<label[^>]*for="([^"]+)">${label}</label>`))?.[1];
      expect(id).toBeDefined();
      expect(html).toContain(`id="${id}" role="combobox"`);
    }
    expect(html).toContain("#1ED760");
    expect(html).not.toContain("<select");
  });

  test("every Radix palette works in metadata and imports its actual theme scales", () => {
    const actualPalettes = Object.keys(radixColors).filter((name) => name === name.toLowerCase() && radixColors[name][`${name}1`]);
    expect([...thumbnailColors].sort()).toEqual(actualPalettes.sort());
    const imports = readFileSync("styles/radix-colors.css", "utf8");
    for (const color of thumbnailColors) {
      expect(parseThumbnail({ icon: "spotify", color }).color).toBe(color);
      for (const suffix of ["", "-dark"]) {
        const path = `@radix-ui/colors/${color}${suffix}.css`;
        expect(imports).toContain(path);
        const palette = readFileSync(`node_modules/${path}`, "utf8");
        for (const step of [3, 9, 10, 11]) expect(palette).toContain(`--${color}-${step}:`);
      }
    }
  });
});

describe("engineering projects on the homepage", () => {
  test("loads the engineering post as metadata and article content", () => {
    const post = getPosts("engineering-projects").find((post) => post.slug === "foxy-animatronic-jumpscare");
    expect(post.title).toBe("Foxy Animatronic Jumpscare");
    expect(post.content).toContain("## Project Summary");
    expect(post.content).toContain("## Tools");
  });

  test("shows the engineering section and its correct project link on home", () => {
    const html = renderToStaticMarkup(createElement(AppRouterContext.Provider, { value: {} }, createElement(Home)));
    expect(html).toContain('href="/engineering-projects"');
    expect(html).toContain('href="/engineering-projects/foxy-animatronic-jumpscare"');
    expect(html).toContain("Foxy Animatronic Jumpscare");
    expect(html).toContain('href="/projects/spotlite"');
  });
});

describe("thumbnail designs", () => {
  test("starts with the solid design without a squircle", () => {
    const html = renderThumbnail({ label: "Spotlite" });
    expect(html).toContain('data-variant="solid"');
    expect(html).not.toContain("data-squircle");
    expect(html).toContain('aria-label="Spotlite"');
  });

  test("Spotlite uses Spotify brand green with no missing Radix variables", () => {
    const spotlite = getPosts("projects").find((post) => post.slug === "spotlite");
    expect(spotlite.media.thumbnail.color).toBe("spotify");
    expect(parseThumbnail(spotlite.media.thumbnail).color).toBe("spotify");
    const html = renderThumbnail(spotlite.media.thumbnail);
    expect(html).toContain("--thumbnail-solid:#1ED760");
    expect(html).not.toContain("var(--spotify-");
  });

  test("configured homepage thumbnails use solid backgrounds as projects are added", () => {
    const html = renderToStaticMarkup(createElement(AppRouterContext.Provider, { value: {} }, createElement(Home)));
    const thumbnails = [...getPosts("projects"), ...getPosts("engineering-projects")].filter((post) => post.media?.thumbnail);
    expect(thumbnails.length).toBeGreaterThan(0);
    expect(html.match(/data-variant="solid"/g)).toHaveLength(thumbnails.length);
    expect(html).not.toContain('data-variant="faded"');
    expect(html).not.toContain("data-squircle");
  });

  test("solid uses the earlier design without a squircle", () => {
    const html = renderThumbnail({ variant: "solid" });
    expect(html).toContain('data-variant="solid"');
    expect(html).not.toContain("data-squircle");
  });

  test("supports adding and removing a squircle for either style", () => {
    expect(renderThumbnail({ variant: "solid", squircle: true })).toContain('data-squircle="true"');
    expect(renderThumbnail({ variant: "faded", squircle: false })).not.toContain("data-squircle");
  });

  test("a shared default changes every thumbnail that omits a variant", () => {
    const previous = thumbnailDefaults.variant;
    try {
      thumbnailDefaults.variant = "faded";
      expect(renderThumbnail({})).toContain('data-variant="faded"');
      expect(renderThumbnail({ variant: "solid" })).toContain('data-variant="solid"');
    } finally {
      thumbnailDefaults.variant = previous;
    }
  });

  test("cards retain their project links and support existing image thumbnails", () => {
    const projects = getPosts("projects");
    const renderList = (posts) =>
      renderToStaticMarkup(
        createElement(
          AppRouterContext.Provider,
          { value: {} },
          createElement(ProjectThumbnailList, {
            category: "projects",
            projects: posts,
            showHeader: true,
          }),
        ),
      );
    const html = renderList(projects);
    for (const project of projects) expect(html).toContain(`/projects/${project.slug}`);
    expect(html).not.toContain("/assets/imgs/projects/");
    const imageHtml = renderList([{ ...projects[0], media: { image: "/existing-photo.png" } }]);
    expect(imageHtml).toContain("existing-photo.png");
    expect(imageHtml).not.toContain('data-variant="faded"');
  });
});
