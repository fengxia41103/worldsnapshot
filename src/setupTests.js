// Adds jest-dom matchers such as toBeInTheDocument() to Vitest's expect.
import "@testing-library/jest-dom/vitest";
import { cleanup } from "@testing-library/react";
import { afterEach } from "vitest";

// jsdom has no CSS.supports or IntersectionObserver. Highcharts and the lazy
// loaders call them at import or mount time.
if (!globalThis.CSS?.supports) {
  globalThis.CSS = { ...globalThis.CSS, supports: () => false };
}
if (!globalThis.IntersectionObserver) {
  globalThis.IntersectionObserver = class {
    observe() {}
    unobserve() {}
    disconnect() {}
  };
}

afterEach(() => {
  cleanup();
});
