# Botanica Studio — 3D Floral & Bouquet Atelier

Pure HTML, CSS, and WebGL ES-module botanical studio featuring 12 hyper-realistic 3D flower species, live petal color customization, ferns and eucalyptus foliage, and an interactive Bouquet Atelier with either a 3D silk ribbon bow or a layered paper wrapper with an attached handwritten sticky note.

## Run Locally with Python

```bash
python3 -m http.server 8000
```

Then open [http://localhost:8000](http://localhost:8000) in your browser.

## Deploy to GitHub Pages

Push the repository to GitHub (`index.html`, `css/`, and `js/`) and enable **Settings → Pages → Deploy from a branch**. Because all paths are relative (`./css/studio.css`, `./js/app.js`), it runs with zero build tools.
