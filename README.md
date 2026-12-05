# GarPrice v1.0 PWA

## Included
- Mobile-first GarPrice application
- Web-app manifest
- Service worker and offline application shell
- iPhone/Home Screen icons
- Local-first deal data
- Install guidance
- Backup export and local-data deletion controls

## Important
A PWA must be served from HTTPS (or localhost during development). Opening `index.html` directly from the Files app does not register the service worker or install the PWA.

## Zero-cost publishing option
Publish the contents of this folder as a static HTTPS site. GitHub Pages is one option. Do not place real dealer documents or personal information in the repository; the repository contains only application code/assets. User-entered GarPrice data stays in browser storage on the user's device.

## iPhone installation
After the site is published, open it in Safari, use Share, choose Add to Home Screen, leave Open as Web App enabled when shown, and add GarPrice.

## Offline behavior
The application shell and local assets are cached after the first successful load. OCR uses the Tesseract.js library from a CDN; the service worker caches successful requests, but first-time OCR requires connectivity unless the OCR runtime is later bundled locally.
