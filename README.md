# Hari Printing Press — Website

Website for **Hari Printing Press**, Samalkha (Panipat), Haryana. Owner: Sanjay Kumar.
Runs on **Firebase** (Authentication + Firestore + Hosting), all on the free plan.

## Features
- **Home:** hero, catalogue, GST/ITR services, how-to-order steps, About, contact with Google Maps link, and a floating WhatsApp button
- **Language switch:** English by default, Hindi with one click (all text is in `public/js/i18n.js`)
- **Login:** "Continue with Google" or email + password. Every customer must give a mobile number
- **Customer:** sends order requests **without prices** (printing or GST/ITR) and tracks status live
- **Admin panel:** all requests live, with call/WhatsApp links and status updates; customer list; catalogue editor (categories, products with photos); shop details editor

## Files
```
public/index.html              page structure
public/css/style.css           design
public/js/i18n.js              English + Hindi text
public/js/app.js               app logic (Firebase)
public/js/firebase-config.js   Firebase project config + admin email
firestore.rules                who can read/write what
firebase.json, .firebaserc     Firebase Hosting setup
```

## Admin
Admins = `aanchal.goel143@gmail.com` and `goyalgraphicssmk@gmail.com`; they must log in with **Continue with Google**.
To change the admin, edit the email in **both** `public/js/firebase-config.js` and `firestore.rules`, then deploy again.

On the first admin login, press **Load starter catalogue** to fill the catalogue and shop details.

## Deploy (first time)
Needs [Node.js](https://nodejs.org) installed.
```
npm install -g firebase-tools
firebase login
firebase deploy
```
The site goes live at **https://hari-printing-press.web.app**.

## Deploy (after any change)
```
firebase deploy
```

## Notes
- Photos are shrunk in the browser and saved inside Firestore, so Cloud Storage (paid Blaze plan) is not needed.
- Customers send GST/ITR documents on WhatsApp; the request only records the file names.
