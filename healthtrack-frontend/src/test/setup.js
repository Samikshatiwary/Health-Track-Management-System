import '@testing-library/jest-dom/vitest';

// jsdom does not implement matchMedia — stub it so libs that consult it (e.g. some
// chart and toast libs) don't blow up during render.
if (typeof window !== 'undefined' && !window.matchMedia) {
  window.matchMedia = (query) => ({
    matches: false,
    media: query,
    onchange: null,
    addEventListener: () => {},
    removeEventListener: () => {},
    addListener: () => {},
    removeListener: () => {},
    dispatchEvent: () => false,
  });
}
