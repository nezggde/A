# Bengali 300K Training Report

- Unique synthetic utterances: **300,000**
- Romanized-Bengali-only utterances: **386**
- Bengali-English mixed-script utterances: **165,057**
- Train / validation / test: **270,000 / 15,000 / 15,000**
- Numeric-role training samples: **506,080**
- Validation numeric-role accuracy: **83.19%**
- Test numeric-role accuracy: **91.24%**
- Compressed corpus size: **8,595,637 bytes**
- Browser model size: **16,256 bytes**

**Data design:** Bengali-script shopping entries, Bengali and English digits, Bengali number words, English brands/units in Bengali phrases, selected Romanized-Bengali and mixed-script entries, price/quantity/rate patterns, pack-size measurements, and selected spelling variants. Main sentence families and pack-size sentence families are disjoint across train, validation, and test splits.

**Important:** Every row is synthetic. The accuracy figures are only numeric-role classifier results on held-out synthetic template families; they are not end-to-end Bengali purchase accuracy or a real-user guarantee. The parser uses deterministic commerce rules around this classifier. Romanized-Bengali handling is a curated subset, not broad transliteration of the language. The app still needs broader testing with family shopping entries and speech-to-text output.
