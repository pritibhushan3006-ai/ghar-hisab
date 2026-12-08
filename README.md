# Ghar Hisaab (घर हिसाब) 🏠

**A free, offline money notebook for every Indian household: track udhaar, send polite WhatsApp reminders, log daily expenses and split bills, in English, Hindi and Marathi.**

Built solo for the Promptwars x Kotlin User Group Pune *AI-powered Vibe Coding Hackathon* (8 Dec 2026), using AI-assisted ("vibe") coding.

## 1. Problem and users
Millions of ordinary people (tiffin sellers, shopkeepers, homemakers, students) lend and borrow small amounts informally. They track it in their heads or on scraps of paper, forget who owes what, and feel awkward asking for money back. Existing apps need sign-ups, OTPs, internet and mostly English.

**Meena** runs a tiffin service in Pune. Gauri has not paid for two weeks. Meena opens Ghar Hisaab, sees a red "Payments overdue" banner, taps **Send reminder**, and WhatsApp opens with a polite message in Marathi, already addressed to Gauri.

## 2. Features (each one solves a real daily need)
| Feature | What it does |
|---|---|
| **Udhaar** | Record money you *gave* or *got* per person; live balance; two-tap delete |
| **Overdue banner + WhatsApp reminder** | Red banner on open for overdue people; one tap opens WhatsApp with a ready message (optional phone number and pay-by date; default 7-day grace) |
| **Kharcha** | Daily expenses by category, monthly total, category bars, month picker |
| **Split** | Equal bill split with round-up so the group never falls short |
| **Backup** | Copy/restore all data as text (no account needed) |
| **3 languages** | English, हिन्दी, मराठी; defaults to the phone's language |

## 3. Quality criteria: how each is addressed
- **Code quality**: separated modules: `logic.js` (pure, DOM-free, documented), `i18n.js` (strings), `app.js` (UI), `styles.css`; strict mode, no dependencies, no build step, CI workflow, `.editorconfig`, MIT license.
- **Security**: strict Content-Security-Policy (`default-src 'none'; script-src 'self'; style-src 'self'; connect-src 'none'`), so no inline scripts or styles, no network calls, no third-party code. All user text is HTML-escaped; backups are validated and size-capped before restore; external links use `rel="noopener"`; no account, no server, no tracking: data never leaves the device.
- **Efficiency**: about 30 KB total, zero dependencies, no network, instant load; lists re-render only on change; inputs capped (amount ≤ ₹100 crore, 2000 people, 20000 expenses).
- **Testing**: 13 unit tests (`npm test`, Node built-in runner) for money maths, overdue rules, phone handling, split, and hostile-backup sanitising; 50 browser checks (`python3 tests/e2e.py`, Playwright) covering the full user flow, languages, storage-blocked mode, XSS, CSP, labels and keyboard use.
- **Accessibility**: every field has an associated `<label>`; tab bar follows the ARIA tabs pattern with arrow/Home/End keys; skip link; visible focus rings; `role="alert"`/`status` live regions for errors, banner and toasts; buttons have descriptive names; ≥44px touch targets; AA colour contrast; light and dark themes; respects the phone's language (`<html lang>` updates).
- **Problem-statement alignment**: a practical product for common people that works for everyone: offline, free, no sign-up, regional languages, one-tap actions.

## 4. Run
Open `index.html` in a browser, or `npm start` and visit http://localhost:8000. No install or build.

## 5. Test
```bash
npm test                                   # unit tests (Node 18+)
pip install playwright && playwright install chromium
python3 tests/e2e.py                       # browser tests
```

## 6. Honest limitations
Data is stored per browser (no cross-device sync), so use **Backup** regularly. A web page cannot send WhatsApp messages by itself: the reminder opens WhatsApp ready to send, and the user taps once. Expenses are dated today.

## 7. Roadmap
Edit/rename entries, backdated expenses, UPI payment links, optional encrypted cloud backup.
