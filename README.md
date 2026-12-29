# BotOmni — data cleanup website

Revenue-first, static website with an actually working, in-browser CSV cleaner and a scoped service-inquiry path. Not a guarantee of customers, sales or profit. The earlier Linux/P2P prototype is not deployed here.

- `index.html`, `styles.css`, `app.js` are the deployable site.
- The CSV cleaner works locally in the browser, validates row widths, and handles quoted fields. No source data is uploaded.
- The service CTA opens a **public GitHub issue** in this repo. Visitors are warned not to attach private data. No live payment checkout, service price, guaranteed turnaround or automated fulfillment exists.
- Pages is not enabled merely because a repo is public: verify the actual public URL before claiming the site is live.

## Verification

`node --test app.test.js` and `node --check app.js` (Node 20+).

## Launch gates

Enable GitHub Pages on `main` branch root, or connect a static host, then verify the rendered website. Point botomni.space only after verifying ownership, DNS, and HTTPS. The domain was parked with HTTPS TLS failure at last inspection. The Stripe links inspected were all **test mode**; none is a live chargeable checkout. Add checkout only after price, fulfillment, tax treatment, and a verified live payment rail have been agreed and tested.
