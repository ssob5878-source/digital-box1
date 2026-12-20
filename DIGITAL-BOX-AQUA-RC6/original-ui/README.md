# Original Digital Box homepage

The original files in `src/`, `public/`, and `index.html` are stored exactly as supplied. `npm ci`, `npm run lint`, and `npm run build` rebuild the checked-in browser output under `generated/`. The build adapts only a temporary copy: approved SAR offers, gift handling, manual ordering, and the approved copyright. The archive PDF is retained unchanged but is not served because it contains superseded prices; the public sample uses the approved free PDF already in the store. The original interactive sample reader remains available.

The existing Gunicorn `hosted_preview:application` reads the checked-in output and explicitly serves its JS/CSS and original JPEGs. It does not need Node at runtime. It does not expose the React source, product delivery ZIPs, or an online checkout. When changing the storefront, regenerate and commit `generated/` alongside the source and run the hosted regression tests.
