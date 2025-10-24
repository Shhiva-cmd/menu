Menu-only package

Files included:
- index.html        : main HTML file (loads CSS + JS)
- menu-styles-v2.css: styles and animations (copied from project)
- menu-app.js       : menu logic (fetches recipes; shows images & rupee prices)

How to run locally

1) Recommended: serve the folder (avoids some CORS issues with external images)

# from PowerShell in the folder containing `menu-only` (Windows)
python -m http.server 8000

Then open in your browser:
http://localhost:8000/menu-only/index.html

2) Or open the file directly in your browser (double-click `index.html`), though some browsers may block cross-origin requests from file:// URLs.

Notes
- `menu-app.js` currently uses a Spoonacular API placeholder key (`YOUR_SPOONACULAR_API_KEY`). If you have a key, replace the value of `API_KEY` in `menu-app.js` or set up your own data loading.
- Images are external (picsum.photos seeded images) so no local image files are required.
- Prices are displayed in Indian rupees (₹). If you want prices in another currency or a conversion feature, tell me and I can add it.

Ready to help with next steps: add offline fallback images, pin exact Unsplash links, or bundle as a single HTML file.