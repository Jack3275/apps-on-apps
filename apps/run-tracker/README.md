# run-tracker (Demo)

A weekly running planner. Tracks your planned runs, distances, and run types (easy, tempo, long, rest) across a rolling week view.

**This is a demo app.** It exists to show the shape of a valid upload for the [Apps on apps platform](../../README.md), not as a polished product.

## Stack

Vanilla HTML, CSS, and JavaScript. No dependencies, no build step. Uses `localStorage` for data, a `manifest.json` for PWA install, and a service worker for offline support.

## Run it locally

Open `index.html` in any browser. Or serve the folder:

```bash
npx serve .
```

## Upload to the platform

Zip the contents of this folder (the files, not the folder itself) and drop the zip onto the Apps on apps dashboard.
