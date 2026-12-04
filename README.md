# BOOKS.

Simple, modern accounting for Royal Nuts & Spices: invoices with PDF sharing, stock, ledgers, bills with partner voting, analytics, a 14-sheet Excel workbook, and daily backups.

One app, two platforms:
- **Android**: `BOOKS.apk`
- **iPhone (Scriptable)**: `BOOKS.js`

## Get the app

Every push to `main` builds both files automatically (Actions tab, about 4 minutes).

- Latest Android app: https://github.com/jinaychouhan-lab/books/releases/latest/download/BOOKS.apk
- Latest iPhone script: https://github.com/jinaychouhan-lab/books/releases/latest/download/BOOKS.js

On Android, open the APK and allow "Install unknown apps" when asked. New builds install as updates and keep your data.

## First launch (Android)

BOOKS asks where to keep its folder:
- **Documents › BOOKS** (recommended): visible in the Files app. Turn on "Allow access to manage all files" when Android asks, then press back.
- **Private app storage**: no permission needed, but files are deleted if you uninstall.

## Folder layout

```
BOOKS/
  data/books.json            master data
  excel/BOOKS_Workbook.xlsx  14-sheet workbook, rebuilt on every save
  invoices/FY 26-27/         invoice PDFs
  statements/                party statement PDFs
  bills/FY 26-27/            bill photos
  backups/daily, manual      automatic daily + manual backups
  logs/latest-log.txt        run log (share this if anything goes wrong)
```

## How the code is organised

- `src/BOOKS-*.js`: the app (one script split into parts). The build joins them into `BOOKS.js`.
- `tools/shim.js`: lets the same script run on Android.
- `tools/build-assets.js`: bundles the script into the Android app.
- `app/src/main/java/.../MainActivity.java`: Android shell (files, sharing, photos, back button).
- `app/books-release.jks.b64`: signing key, so updates install over older versions. Keep this repo private.
