# DevClean Local

Bilingual Korean/English developer and office utility that runs entirely in the browser. JSON, regex, lists, encodings, timestamps, diffs, JWTs, and cron schedules are never uploaded.

Live site: [https://jinkimshcn.github.io/devclean-local/](https://jinkimshcn.github.io/devclean-local/)

Sister tools: [SheetFix Local](https://jinkimshcn.github.io/sheetfix-local/), [ImgClean Local](https://jinkimshcn.github.io/imgclean-local/), [PDF Local](https://jinkimshcn.github.io/pdf-local/), [QRLocal](https://jinkimshcn.github.io/qr-local/), [K-Beauty Local](https://jinkimshcn.github.io/kbeauty-local/)

Gumroad packs: [EN toolkit](https://jinkim6.gumroad.com/l/devclean-regex-json-ops-toolkit), [EN free cheat sheet](https://jinkim6.gumroad.com/l/devclean-regex-json-cheatsheet-free), [KR toolkit](https://jinkim6.gumroad.com/l/devclean-kr-regex-json-automation-toolkit), [KR free cheat sheet](https://jinkim6.gumroad.com/l/devclean-kr-regex-json-cheatsheet-free)

## Tools

1. **JSON ↔ CSV / Markdown Table Converter** — pretty-print, minify, validate with line/column errors, convert JSON arrays to CSV or Markdown, convert CSV to JSON
2. **Regex Tester & Extractor** — live matching, capture groups, flags `g i m s`, field presets, raw or deduped extract
3. **Text & List Cleaner** — dedupe, sort, trim, drop blanks, wrap/prefix/suffix, case convert, live counters
4. **URL / Base64 / Timestamp Utility** — URL encode/decode, UTF-8 Base64 for Korean text, query table, Unix ↔ ISO-8601 / KST / UTC
5. **Diff Checker** — side-by-side or inline line diff with added/removed/unchanged counts
6. **JWT Decoder & Inspector** — local header/payload decode, UTF-8 claims, exp/iat/nbf in KST and UTC, live Valid/Expired badge, signature not verified
7. **Cron Expression Builder & Explainer** — 5-field parse, EN/KR explanation, presets, dropdown builder, next 5 runs in KST and UTC

Deep links: `?tab=json|regex|text|codec|diff|jwt|cron` and `?lang=en|ko`

## Guides

Twenty-four static bilingual landing pages live at `/<slug>/` (12 English + 12 Korean). Each page has a canonical URL, Open Graph tags, FAQ/HowTo JSON-LD, and a deep link into the matching tool tab. The homepage **Guides / 실무 가이드** index lists all 24 pages.

## Privacy

Processing uses browser APIs only. There is no backend, no external API, and no upload.

## Local development

```bash
npm install
npm test
npm run dev
```

Open `http://127.0.0.1:4174/devclean-local/`.

```bash
npm run build
npm run preview
npm run test:browser
```
