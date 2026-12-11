import { expect, test } from "bun:test";
import { AppRouterContext } from "next/dist/shared/lib/app-router-context.shared-runtime";
import { PathnameContext } from "next/dist/shared/lib/hooks-client-context.shared-runtime";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";

import { Breadcrumb } from "../components/breadcrumb";

function renderBreadcrumb(pathname) {
  return renderToStaticMarkup(
    createElement(AppRouterContext.Provider, { value: {} }, createElement(PathnameContext.Provider, { value: pathname }, createElement(Breadcrumb))),
  );
}

test("engineering breadcrumb links to the route while displaying readable words", () => {
  const html = renderBreadcrumb("/engineering-projects/foxy-animatronic-jumpscare");
  expect(html).toContain('aria-label="Breadcrumb"');
  expect(html).toContain('aria-current="page"');
  expect(html).toContain('href="/engineering-projects"');
  expect(html).toContain("Engineering Projects</a>");
  expect(html).not.toContain('href="/engineering projects"');
  expect(html).toContain("Foxy Animatronic Jumpscare</span>");
});

test("nested breadcrumb links preserve each raw segment, including case and hyphens", () => {
  const html = renderBreadcrumb("/engineering-projects/Foxy-Prototype/details");
  expect(html).toContain('href="/engineering-projects/Foxy-Prototype"');
  expect(html).toContain("Foxy Prototype</a>");
  expect(html).not.toContain('href="/engineering-projects/Foxy-Prototype/details"');
});

test("ordinary project breadcrumbs retain their destinations and home link", () => {
  const html = renderBreadcrumb("/projects/spotlite");
  expect(html).toContain('href="/"');
  expect(html).toContain('href="/projects"');
  expect(html).toContain("Spotlite</span>");
});
