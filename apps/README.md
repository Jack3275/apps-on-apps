# apps

Demo apps that run on the **Apps on apps** platform.

| App | Status | Description |
|---|---|---|
| `run-tracker` | **Demo** | Weekly running planner. Vanilla HTML, CSS, and JavaScript. Uses localStorage for storage. PWA-ready. |

## How to use one of these on the platform

1. Zip the contents of the app folder (not the folder itself, the files inside it: `index.html`, `app.js`, `style.css`, etc.)
2. Open the platform's upload page
3. Drop the zip in
4. Pick a name and an icon
5. Launch it from the dashboard

## How to build your own

Any static web app works. Minimum viable shape:

```
my-app/
├── index.html
├── app.js
├── style.css
└── (optional) manifest.json, sw.js, icons/
```

No server, no build step required. If you want the app to install as a PWA on a phone, add a `manifest.json` and a service worker like `run-tracker` does.
