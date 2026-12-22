# POSTHYPE

## Adding evidence to the lexicon

The live site keeps everything in `index.html`. It does not read `lexicon.json`, `app.js`, `style.css` or `lexicon.html`, and the older notes further down describe those files.

1. Open `index.html` in GitHub's editor and search for `const evidence`.
2. Copy one `{ … }` block, paste it below and change every field. The comment above the list explains each one. Keep the comma after the block.
3. Copy quotations exactly. If you read the words in a later source, use `kind:'quoted'` and name that source in `via`.
4. The entry changes from Draft to Sourced by itself.
5. To mark an entry Verified, open each of its links, check each quotation and add a line to `const reviews`. The entry also needs evidence from two different publications.
6. After publishing, open the lexicon and press F12. The Console names any record with a missing or invalid field.

"Download evidence" on the lexicon page saves all quotations as a CSV for Excel, R or pandas.

Run `python3 -m http.server 8000` in this folder and visit http://localhost:8000/ in your browser. Opening HTML directly can block the JSON request. No packages or build required.

## Editing

- index.html contains the homepage. lexicon.html contains the controls. Keep navigation consistent in both files.
- style.css controls both layouts. The mobile layout starts at 850px.
- shell.jpg is an AI illustration, not archival evidence.
- app.js loads lexicon.json with fetch. Input events run render(), which filters and sorts a copy of the records and rebuilds the visible articles. The URL fragment selects a record by stable ID for the native dialog.
- Copy a full object in lexicon.json to add a term. Separate objects with commas. Give it a unique three-digit string ID and use exact word spellings in related. The first three records appear on the homepage. Keep all fields, use empty arrays or null for unknowns and retain Draft until verified. Examples are invented illustrations. Popularity is reserved for Phase 2.
- Check syntax with `python3 -m json.tool lexicon.json`. Search for GRAIL, follow Archive, press Escape, test a category with both sort orders and try a nonexistent term. Check narrow and wide windows.

## Publishing

Upload the seven extracted files to the root of yurikaaaaaaa/posthype on GitHub. Review the changes and commit to main. Under Settings → Pages confirm deployment from main and /(root). Check Actions for completion and visit https://yurikaaaaaaa.github.io/posthype/lexicon.html#003 to verify the Gorpcore link.
