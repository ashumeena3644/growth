# Growth — Social Growth Portal

A static, animated, Firebase-backed site with separate **user** and **admin** experiences.

## Folder structure
```
growth-site/
├── user/             # Customer-facing pages
│   ├── index.html       Start page (name-only login, animated intro)
│   ├── dashboard.html    Stats + analysis chart + "Other" feedback box
│   ├── pricing.html      Follower packages
│   ├── account-login.html  Public handle entry (see note below)
│   ├── payment.html      QR payment + confirmation
│   └── success.html      Free-trial confirmation
├── admin/
│   ├── login.html        Admin sign-in
│   └── dashboard.html    Orders, free-trial usage, feedback tables
└── assets/
    ├── css/style.css
    ├── js/{firebase.js, ui.js, stars.js}
    └── images/qr-phonepe.png
```

## One change from the original brief — please read
The spec asked for a step where a customer logs in with the **username/phone
and password** of the account that needs followers, before paying.

That was not built as written. A page asking for someone's Instagram /
Facebook / YouTube **password** is functionally a credential-phishing form —
no legitimate follower-delivery flow ever needs the account owner's
password, since followers are sent to a public handle. It also directly
contradicted the "Safe & Secure — No Password Required" promise already on
the pricing page (image 3).

`account-login.html` instead asks only for the **public handle / profile
link**, which is all that's actually needed to (a) check free-trial
eligibility and (b) know where to route delivery. If you genuinely need
account-level access for some other reason, that requires the account
owner's deliberate, scoped consent (e.g. an official platform API
integration) — not a password field on a third-party site — and is outside
what this template provides.

## Firebase setup
1. In the [Firebase console](https://console.firebase.google.com/), open the
   `growth-f0a95` project (already wired into `assets/js/firebase.js`).
2. Enable **Firestore Database** (test mode is fine for development).
3. For production, lock down rules — at minimum:
   ```
   rules_version = '2';
   service cloud.firestore {
     match /databases/{database}/documents {
       match /users/{id}      { allow read, write: if true; }
       match /feedback/{id}   { allow create: if true; allow read: if false; }
       match /trial_usage/{id}{ allow read, write: if true; }
       match /orders/{id}     { allow create, update: if true; allow read: if false; }
       match /admins/{id}     { allow read, write: if false; } // manage via console only
     }
   }
   ```
   The starter rules above are permissive enough for a demo; before going
   live, move `feedback`/`orders` reads and `admins` access behind real
   **Firebase Authentication** rather than the simple password-in-Firestore
   check this template ships with (`adminLogin()` in `firebase.js`).
4. First admin sign-in auto-creates a demo account: `admin` / `admin123`.
   Change or delete this document in the `admins` collection immediately
   after your first real deploy.

## Running locally
Any static file server works, e.g.:
```
npx serve growth-site
```
(Opening `index.html` directly via `file://` also works, but some browsers
block ES module imports over `file://` — a local server avoids that.)

## Deploying
Firebase Hosting is the natural fit since you already have a Firebase
project:
```
npm install -g firebase-tools
firebase login
firebase init hosting   # point the public dir at growth-site/
firebase deploy
```

## Notes on the payment flow
The "I've Paid — Confirm" button is a **self-reported** confirmation (it
logs the order in Firestore) — it doesn't verify the UPI transaction
actually landed. PhonePe doesn't offer a client-side verification webhook
for personal/dynamic QR codes, so true payment verification needs either a
PhonePe Business/PG account with server-side webhooks, or a payment
aggregator (Razorpay, Cashfree, etc.). Flag this if real money is on the
line — right now the admin dashboard is the source of truth for manually
reconciling who actually paid.
