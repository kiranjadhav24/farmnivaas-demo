# FarmNivaas V3.0 – Vercel Interactive Demo
**Where Nature Feels Like Home**

This is a ready-to-host static adaptation of the previously verified FarmNivaas V3.0 frontend (React), not the production Express/PostgreSQL application. It includes a browser-only simulated API and local illustrative AI-generated farmhouse photos. No external image service, build command, database, payment provider or API key is required.

## Deploy on Vercel (no command line required)

1. Extract the ZIP. The project root is the folder containing `vercel.json`, `public/`, `tests/` and this README. Do not upload the ZIP itself.
2. Create a repository at https://github.com/new. Name it `farmnivaas-demo`. A private repository is fine.
3. In the new GitHub repository, use **uploading an existing file**, or **Add file → Upload files**. Upload the extracted root contents, preserving the `public/assets/` folder structure. Commit changes.
4. Go to https://vercel.com/new, sign in and authorize GitHub. Import your new repository.
5. Under Configure Project, use the following settings:

   | Setting | Value |
   |---|---|
   | Project name | farmnivaas-demo (or your preferred available name) |
   | Framework preset | Other |
   | Root directory | repository root (`./`) |
   | Build command | empty (skip) |
   | Install command | empty (skip) |
   | Output directory | `public` |
   | Environment variables | none |

   The included `vercel.json` sets the static deployment options. If Vercel requires explicit dashboard overrides, use these values.
6. Click **Deploy** and open the deployment's generated HTTPS link. A name such as https://farmnivaas-demo.vercel.app is only an example; the actual URL depends on availability.
7. Test sign-in and the workflow below on that URL. For a business/commercial demo check Vercel's plan terms and use an appropriate plan.

Official guide: https://vercel.com/docs/project-configuration/vercel-json

## Login accounts (fictional)

| Portal | Email | Password |
|---|---|---|
| Customer | customer@farmnivaas.demo | Farm@123 |
| Owner | owner@farmnivaas.demo | Farm@123 |
| Admin | admin@farmnivaas.demo | Farm@123 |

Choose the portal in the top-right dropdown and click Sign in. Demo credentials are public by design. Switching portals signs out the current account where necessary. New customer/owner demo accounts must use a fictional @farmnivaas.demo address and the shared demo password. Do not enter real personal information or actual passwords.

## Suggested demo walkthrough
1. Customer: search stays, select check-in/check-out and guests, sign in, select **Book now**. See **My bookings**.
2. Switch to Owner and sign in. Click **Record ₹99 demo payment** (no money is collected); approve the booking request.
3. Owner: **Add property** and enter sample details; select images (up to five JPG/PNG/WebP, max 2 MB each) and submit. Manage photos from the property list.
4. Admin: sign in, choose **Property verification** and approve the submitted property. Admin can also add properties and manage photos for owners who have recorded their demo registration fee.
5. Customer: see the new listing, record a **Demo pay** for the approved reservation, then cancel it to simulate a refund request.
6. Admin: review **Refund requests** and process or reject the simulated refund. View commission reports (assumed 10% of paid, confirmed bookings).
7. Use **Reset demo** in the banner to clear changes in the current browser.

## Local preview (optional)
The app uses compiled JavaScript modules, so double-clicking index.html will not work.
With Python installed, open a terminal at the project root, then run:
```
python -m http.server 8000 --directory public
```
Open http://localhost:8000 in a modern browser. Vercel deployment does not require Python.

## What is included / limitations
- Original V3.0 frontend branding and three portal interface, adapted as a prebuilt static bundle.
- Demo API in public/assets/demo-api.js, illustrative locally bundled generated photos, Vercel configuration and tests.
- Browser localStorage holds sample records and compressed uploaded images; data is not shared between devices. Storage is limited; large or many photos may fill the browser quota.
- Sample accounts, properties, locations, rates and images are illustrative, not verified listings. Payments, registration fees and refunds are entirely simulated. The account and role checks are demonstration behavior only; real access control must be implemented server-side.
- No real booking payments, notifications, inventory sync or password security. Do not publish real customer/owner information in this static app.
- The demo starts with three sample listings and no bookings. Reset restores these defaults.
- For production, use a separately secured backend API, PostgreSQL, proper authentication, payment gateway, cloud photo storage and server-side authorization.

## Verification
Application-logic test: `node tests/demo-api.test.mjs` (Node.js 22+ recommended). It passed locally for bookings, registration, property creation and photo data (mocked browser image decoding), admin verification, commission, payment, cancellation and refund. JavaScript syntax and configuration JSON checked. Browser E2E test could not run in the preparation environment because its Chromium executable was missing. Live Vercel deployment was not performed; test the deployed URL before sharing with business partners.
