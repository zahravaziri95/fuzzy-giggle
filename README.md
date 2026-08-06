# Archikids STEAM Studio — Mini Webapp

This is a small PWA webapp version of "The Power of an Architectural Line" lesson.

Features
- Interactive landmark viewer with line overlays
- Canvas blueprint editor with vertical/horizontal/diagonal/curved lines
- Save / Load / Delete projects (localStorage)
- Export / Import project JSON + Export PNG
- Simple structural test, quiz, and certificate
- Offline caching via Service Worker & installable via browser (PWA)

How to run (quick)
1. Copy all files into a folder.
2. From that folder run a static server, e.g.:
   - Quick: `npx http-server -c-1` (install http-server if needed)
   - Or: `python -m http.server 8000`
   - Or use the included Node server:
     - `npm install`
     - `npm start`
3. Open `http://localhost:3000` (or the port printed)

Notes
- To make it installable as a PWA, open in Chrome/Edge and choose "Install" from the address bar.
- For icons: place your `icons/icon-192.png` and `icons/icon-512.png` in an `icons/` folder (or update `manifest.json`).

Enjoy — try saving a project, exporting it, and importing it on another device!