# Vendored browser bundle

`qrcode-bundle.mjs` is an esbuild bundle of [node-qrcode](https://github.com/soldair/node-qrcode) v1.5.4 (MIT), browser entry only.

Studio imports this file instead of the `qrcode` npm package so QR export works even when workspace installs omit optional hoisted dependencies.

World map PNG export uses a canvas renderer in `renderWorldMapCanvas.ts` (no vendored capture library).

To refresh after upgrading node-qrcode:

```bash
npx esbuild node_modules/qrcode/lib/browser.js --bundle --format=esm --platform=browser --outfile=apps/studio/src/vendor/qrcode-bundle.mjs
```