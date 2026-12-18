# Hari Printing Press — Website

Website for **Hari Printing Press**, Samalkha (Panipat), Haryana. Owner: Sanjay Kumar.

## Features
- **Home:** hero, catalogue, GST/ITR services, how-to-order steps, About, contact with Google Maps link, and a floating WhatsApp button
- **Language switch:** English by default, Hindi with one click (all text is in `js/i18n.js`)
- **Catalogue:** categories → products/designs. The admin adds and removes them, with photos
- **Login / Sign up:** two roles, **customer** and **admin**
- **Customer:** sends order requests **without prices** (printing or GST/ITR) and tracks status
- **Admin panel:** all requests with status updates, customer list, catalogue editor, shop details editor (owner, phone, hours, address, photos)

## Files
```
index.html      page structure
css/style.css   design
js/i18n.js      English + Hindi text
js/app.js       app logic (demo data stored in the browser)
```

## Run locally
Open `index.html` in a browser, or run:
```
npx serve .
```
Demo admin login: `admin@hari.in` / `admin123`

## Current status: demo
Data is saved only in the visitor's own browser (localStorage), so a customer's request does **not** reach the admin yet.

## Next step: go live with Firebase
1. Create a Firebase project and enable **Authentication** (Email/Password), **Firestore**, **Storage** and **Hosting**
2. Replace the `db` load/save code in `js/app.js` with Firestore reads and writes
3. Add security rules so a customer sees only their own requests, and only the admin sees everything
4. Deploy with `firebase deploy`
