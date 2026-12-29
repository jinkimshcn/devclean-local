# DevClean Local UX benchmark

Research date: 2026-12-29  
Live site: https://jinkimshcn.github.io/devclean-local/  
Scope: first-screen message, first action, sample/example path, trust signals, result presentation, mobile 390×844, visual polish.

This note records **structure and interaction patterns only**. Competitor wording, code, images, icons, logos, and brand marks are not reused in the product UI.

## Competitors

Picked for search familiarity and overlapping jobs (regex testing, JSON format/validate, paste-and-run developer utilities).

| Tool | URL | Job overlap |
| --- | --- | --- |
| Regex101 | https://regex101.com/ | Live regex test, match highlight, capture groups |
| JSONLint | https://jsonlint.com/ | Paste/drop JSON, validate, format, load sample |
| JSON Formatter | https://jsonformatter.org/ | Format, validate, minify, sample, convert |
| JSON Editor Online | https://jsoneditoronline.org/ | Format/edit JSON, example document on first paint |
| RegExr | https://regexr.com/ | Regex tester with live matches and reference (site was offline for maintenance during capture; included because it remains a well-known regex destination) |

## Comparison

| Criterion | What popular tools do well | What DevClean Local lacked on `main` / live |
| --- | --- | --- |
| First-screen message | Headline names the job in a few words (`JSON Validator`, regex workspace title). Subhead says paste and get a result. | `h1` repeats the product name. Tagline lists seven tools. A visitor cannot tell the first job in 3 seconds. |
| First action | Pattern/test boxes or a large paste editor sit at the top of the workspace. Primary action is obvious (validate / format). | Mobile 390×844 first screen ends on delimiter controls and action buttons. The paste box is below the fold. Desktop paste boxes sit under a crowded toolbar. |
| Example / sample | One-click sample (`Load Sample`, editor Sample control) or an example document already in the editor. | Sample exists but is labeled `샘플` / `Sample` and sits late in the button row. On mobile it is easy to miss. Text sample fills input and leaves output empty. |
| Trust signals | Most competitors do not lead with local-only processing. Privacy is usually a policy page. | Privacy badge is present and is a real advantage, but on mobile the header stacks into three rows and pushes the tool down. |
| Result presentation | Split editor, highlighted matches, status near the output, copy close to the result. | Desktop result is readable after Sample. Mobile result requires scrolling past header, wrapped tabs, and controls. Empty copy is a muted one-liner. |
| Mobile 390×844 | Compact header, tool chrome first, paste area visible. | Header + wrapped 7-tab grid consume most of the first screen. Result after Sample is off-screen unless the visitor scrolls. |
| Visual polish | Clear hierarchy, one primary button, generous editor space. Ads and login chrome are common competitor drawbacks. | Dark console look is consistent, but hierarchy is flat: brand, sys-line, seven equal tabs, eight equal JSON buttons. Empty/error states are easy to overlook. |

## Competitor notes (structure only)

### https://regex101.com/
- First screen is the tool, not a marketing page: pattern field, test string, explanation/match panes.
- Placeholders tell the visitor exactly where to type or drop a file.
- Mobile keeps the pattern field and test string above the fold.
- Drawbacks we should not copy: ads, account/upgrade chrome, dense sidebars.

### https://jsonlint.com/
- Benefit headline plus a one-line paste/drop promise.
- Large editor is the first action.
- Primary Validate button, plus a visible Load Sample control.
- Keyboard hint sits next to the action row.
- Drawbacks: ads on the first screen, especially mobile.

### https://jsonformatter.org/
- Dual-pane editor with Sample on the input pane and Format as a central action.
- First action is paste or upload, then format.
- Drawbacks: heavy ad load on mobile can hide the editor entirely.

### https://jsoneditoronline.org/
- Example JSON is already in the left editor, so the first screen is a result, not an empty box.
- Text/tree/table modes are visible immediately.
- Drawbacks: ads, sign-in, denser icon toolbars.

### https://regexr.com/
- Known pattern: expression + test text + live highlight + reference.
- Capture on 2026-12-29 showed a maintenance page, so live layout was not re-measured.

## Highest-impact gaps to fix

1. Replace the brand-only `h1` with a benefit headline and keep the product name in the header.
2. Put one primary **Try an example** action above the fold, including mobile.
3. Make every mode’s sample path produce a real result in one click.
4. Reorder the JSON workspace so paste/input comes before delimiter settings.
5. Compact the mobile header and keep the seven tools on one scrollable tab row.
6. Make empty, success, and error states easier to scan next to the output.
7. Keep the local-only badge, no-signup path, CSP, Gumroad mapping, and language behavior unchanged.

## QA follow-up

- EN samples and labels now contain no Hangul; KR samples stay Korean.
- Copy/download/convert sit in the output panel, and results scroll into view on mobile.
- Duplicate brand kicker under the header was removed.
- Korean copy uses `word-break: keep-all`.
- Header privacy badge plus three trust chips; no extra hero privacy lines.
- One **Try an example** button loads and runs the sample for the current tab.
- Mobile header is two lines and stays within 80px; result panels use `scroll-margin-top` for the sticky header.
- CLS stays at or under 0.02 in the measured desktop and mobile KR/EN scenarios.

## What this change set does

Mapped to the gaps above:

- Benefit `h1` + shorter subhead, with a reserved hero height to protect CLS.
- One hero **Try an example** button that loads the current tab sample and runs it immediately.
- Text sample now writes a cleaned result; regex sample also fills the extract list.
- JSON input/output moved above conversion settings.
- Mobile header reduced to brand + language, with the privacy badge on the next line and a total height of 80px or less; tabs scroll horizontally instead of wrapping into three rows.
- Result/empty/error status styled as a distinct status line; output pane contrast increased.
- Trust chips under the hero: local processing, no signup, no upload. No new Gumroad CTAs.

## Guardrails kept

- Browser-local only, CSP `connect-src 'none'`, no trackers, cookies, or external fonts.
- Existing Gumroad URLs/UTM, KR default / `?lang=en`, disclaimers, sister-tool links, canonical/robots/sitemap/GSC meta.
- No store-home Gumroad links. Homepage Gumroad link count stays at 3.
- No red/white or red/yellow radial palettes, no sunburst backgrounds.
- No personal legal name or personal email in the product.

## Captures

Before shots are from the live site on 2026-12-29. After shots are from this branch.

- `docs/benchmark-captures/before_desktop_kr_first.png`
- `docs/benchmark-captures/before_desktop_kr_result.png`
- `docs/benchmark-captures/before_desktop_en_first.png`
- `docs/benchmark-captures/before_desktop_en_result.png`
- `docs/benchmark-captures/before_mobile_kr_first.png`
- `docs/benchmark-captures/before_mobile_kr_result.png`
- `docs/benchmark-captures/before_mobile_en_first.png`
- `docs/benchmark-captures/before_mobile_en_result.png`
- `docs/benchmark-captures/after_desktop_kr_first.png`
- `docs/benchmark-captures/after_desktop_kr_result.png`
- `docs/benchmark-captures/after_desktop_en_first.png`
- `docs/benchmark-captures/after_desktop_en_result.png`
- `docs/benchmark-captures/after_mobile_kr_first.png`
- `docs/benchmark-captures/after_mobile_kr_result.png`
- `docs/benchmark-captures/after_mobile_en_first.png`
- `docs/benchmark-captures/after_mobile_en_result.png`
