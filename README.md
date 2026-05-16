# PharmaLink (React Native / Expo)

Expo SDK 54 app using **Expo Router**, Firebase (Auth, Firestore, optional Realtime Database), and AsyncStorage for cart and local order history.

## Setup

```bash
npm install
cp .env.example .env
```

On Windows: `copy .env.example .env`

Fill `EXPO_PUBLIC_*` with values from the Firebase Console. If you still have a `.env.local` from the old Next app, copy it to `.env` and rename every `NEXT_PUBLIC_` prefix to `EXPO_PUBLIC_`. Product thumbnails use **deterministic placeholder photos** when `EXPO_PUBLIC_WEB_ASSET_ORIGIN` is unset; set that variable to your CDN or static host if you serve real files at `/images/products/...`.

## Run

```bash
npm run start
npm run android
npm run ios
```

`firestore.rules` and `database.rules.json` in the repo root still apply to your Firebase project.
