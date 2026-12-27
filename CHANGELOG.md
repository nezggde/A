# Tally Tote — Clear Intelligence 2.2.0

## Bengali intelligence — 300K corpus

- Added a separate Bengali / Bangla-English purchase engine and 300,000 unique synthetic shopping utterances (270K train, 15K validation, 15K held-out test).
- Added Bengali-script digit and number-word normalization, common Bengali shopping units/currency expressions, English-number and English-brand mixing, selected Romanized-Bengali phrases, and conservative speech-recognition spelling variants.
- Added quantity-first and product-first parsing, per-unit arithmetic, pack counts with nested pack sizes, price-first phrasing, thousands separators and explicit unknown-price handling.
- Added a separately trained compact numeric-role model. Its held-out synthetic numeric-role accuracy is 91.24% (validation: 83.19%); this is not an end-to-end or real-user accuracy claim.
- Bengali product corrections are saved separately on-device and do not alter the English model or its local correction dictionary.
- Routed Bengali input to the Bengali engine before the English parser. The existing English parser and English model files remain byte-for-byte unchanged.
- Preserved the existing UI, layout, styling, discount flow, launch screen, history, and PWA identity. Updated only the internal parsing route and added the Bengali assets.
- Updated the service-worker cache so installed PWAs fetch the Bengali engine and model.

## Verification

- Automated project checks: 69 tests pass, including the original English regression suite and new Bengali-specific cases.
- No live browser/device validation is claimed in this package.

---

# Tally Tote — Clear Intelligence 2.1.1

## Intelligence and reliability

- Improved parsing for elliptical product lists, e.g. “I got 2 milk and bread” and short “bread and butter” lists.
- Added compound count wording (“a couple of”) and corrected fractional articles (“half a kilo”).
- Added rate-first and total-first wording, e.g. “₹50/kg for 2 kg rice”, “₹90 total for 3 soap bars” and “50 per litre for 2 litres milk”.
- Corrected per-each pricing for dozen quantities (e.g. a dozen eggs at ₹6 each is ₹72), while keeping a dozen fixed-price totals separate.
- Unknown/elliptical product fragments are more clearly flagged for review instead of being presented as certain.
- Added opt-in local product-name correction memory. Corrections are stored only in this browser/device and can be reused by later entries; nothing is sent to a server.
- Kept conservative name correction: unknown brand names are not aggressively rewritten.

## Discount experience

- Rebuilt the discount picker with percentage presets, clearer selection controls and a live current/after/difference breakdown.
- The preview correctly handles replacing an already-applied discount: it can show an increase as well as a saving.
- Added clear disabled states when no priced purchase is selected or the percentage is invalid.

## Visual identity and motion

- Replaced the previous generated-looking icon with a custom, flat vector tote/tally mark. Updated SVG, 192 px, 512 px and maskable icons.
- Refined discount modal, selection states, button feedback and transition timing.
- Added global reduced-motion support.

## Training note

- The existing 200,000-sentence synthetic numeric-role model is retained. Its recorded 88.969% held-out numeric-role accuracy is a synthetic benchmark, not a real-world sentence-understanding score.
- A million more near-duplicate synthetic sentences would not, by itself, guarantee better product recognition or intent understanding. This release prioritises structural parsing, explicit ambiguity handling, opt-in local corrections and new regression cases. Real shopper testing is still required before claiming a 9/10 or 10/10 field score.

## Preserved

- Purchase history, editing/deletion, charts, voice controls, discounts, local storage, four-second splash, GitHub Pages hosting and the offline shell remain.

## Deployment

Upload the contents of the ZIP to the repository root and enable GitHub Pages from `main` / root. The service-worker cache was bumped so installed apps fetch the new shell and assets.


## 2.1.1 — Original icon colour refresh

- Restored the original Tally Tote basket-and-tally icon geometry from the earlier app.
- Changed only its palette to match Clear Intelligence: deep navy background, pale mint basket outline, lime tally marks and teal handle detail.
- Regenerated 192 px, 512 px and maskable PNG assets from the matching SVG.
- Bumped the service-worker cache so fresh GitHub Pages installs receive the updated icon assets.
