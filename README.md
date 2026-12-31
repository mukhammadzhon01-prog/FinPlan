# FinPlan • local edition

[Русский](README.ru.md) · Project author Мухаммаджон Турсунов

Private release candidate 0.1.0-rc.1. LICENSE contains the proposed MIT text pending rights review and owner approval. Do not redistribute this draft.

Track personal finances in one browser profile. The first launch creates zero-balance cash wallets in TJS, RUB, USD and KZT with starter categories. Record income, expenses and transfers, set monthly limits and savings goals, schedule loan payments and compare spending by category and day. Import compatible CSV/XLSX statements with preview. Use JSON for full backups.

## Run

Use Node.js 22+ with npm and a modern browser. No install step, package downloads, subscription, keys or environment files. From the extracted FinPlan folder run

    npm test
    npm start

Open http://127.0.0.1:4173/ in a dedicated browser profile. Stop with Ctrl+C. Keep this origin reserved for FinPlan. The loopback server only serves six public files. Never expose it as a shared service. For a quick check add a fictional 10 TJS income and a 3 TJS expense, reload and check for 7 TJS. Export a backup in Settings before clearing storage.

## Privacy and limitations

- Transactions, notes and photos live in unencrypted localStorage. There is no login, cloud sync or recovery service. Other users or scripts with access to the same profile and origin can read them. Clearing site data or losing the profile can erase everything. Use one tab at a time to avoid overwrites.
- Rates start in manual mode. Selecting online rates in Settings permits periodic requests to Frankfurter at https://api.frankfurter.dev/v2/rates?base=TJS with ordinary network metadata. No ledger entries are sent. Coverage and availability vary. Verify conversions. Restoring a backup resets rates to manual.
- Only open trusted files. Restore replaces records. Statement formats differ, so review dates, amounts and duplicates. Browser storage quotas can be smaller than the app limit. Photos can fill them quickly. Backups are plaintext.
- The service worker caches static assets. Offline support depends on browser settings. After editing public files bump the cache key in public/sw.js and reopen the app. Never clear storage to refresh code without a backup. Scheduled entries run when the app is active. This is a planning tool, not bank or tax software.

## Development and provenance

The web source in public/index.html contains styles, translations, validation, calculations and UI. The manifest and worker come from the same FinPlan web project. This edition removes native bridges, isolates storage keys and replaces the icons with simple geometric artwork. No third-party bundles, fonts or datasets are included. Emoji use system rendering. Node built-ins power the server and tests. No financial data is required.

Run npm test before contributing. Tests use synthetic fixtures, temporary HTTP and simulated browser storage. Check real browser rendering and offline behaviour separately. Include reproduction steps and a focused regression test. Remove statements, screenshots with personal information, backups and credentials from submissions. Report sensitive findings privately to the maintainer.
