# KoraX Web Preview

This folder now serves the uploaded **KoraX-package.zip** app interface.

- `index.html`: the new KoraX interface, served as the website entry point.
- `sources.js`: source adapter configuration. It deliberately sets `demo: false`; no sample news or match results are fabricated.
- Live content functions are optional and are not connected in this package yet. Configure approved data endpoints in `sources.js` before expecting live news or fixtures.
- The old preview's service worker is replaced with a one-time cleanup worker so stale cached screens are cleared.
