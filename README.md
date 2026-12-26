# POSTHYPE

An independent archive of streetwear, its vocabulary and the garments behind it. The live site is https://yurikaaaaaaa.github.io/posthype/

## Publishing

GitHub Pages needs one file, `index.html`.

1. Open `index.html` in the repository on GitHub and press the pencil.
2. Select everything, paste the new version and press **Commit changes**.
3. Wait a minute and reload the site. If you see the old version, hold Shift while reloading.

If the site has never been published, open **Settings, Pages** and choose **Deploy from a branch**, `main`, `/ (root)`.

## Editing

There are two ways. Pick one for each change.

**In the browser.** Edit `index.html` on GitHub. Search for the name of a data file, such as `=== data/designers.json`, to find its list. Before you use the second way again, run `python3 build.py unpack` so the parts match your edits.

**On a computer.** Edit the files in `data/` and `src/`, then run:

    python3 build.py
    python3 -m http.server 8000

Open http://localhost:8000. `build.py` stops if a data file has a typing mistake and tells you the line. It also stops if `index.html` was edited by hand, so those edits are not lost.

JSON rules: text goes in double quotes, items are separated by commas, and the last item has no comma after it.

| To change | Edit | Notes |
| --- | --- | --- |
| Home page | `data/home.json` | Issue, features, photographs, chosen words, garment, collection, changes. A photograph needs `src`, `alt`, `caption`, `credit` and `link`. Only use pictures whose license allows it. `{"object": 0}` uses the first museum object. |
| A word | `data/lexicon.json` | Add to the end with the next number. Other pages count positions, so never delete or reorder. `related` must match existing words exactly. |
| A brand or a piece | `data/brands.json` | Each entry is year, kind and text. Kind is `piece`, `history` or `lead`. Use `lead` with a source link when nobody has read the page yet. |
| A collaboration | `data/collaborations.json` | `a` and `b` are the partners. `kind` describes `b`: `fashion`, `artist` or `company`. Leave `years` empty if the source gives none. Add `"lead": true` when nobody has read the source. |
| A museum object | `data/museum.json` | Copied from the Met’s open data. The order of the values is explained at the top of `src/brands.js`. |
| A label | `data/designers.json` | `areas` uses the codes at the top of `src/archive.js`. With an empty `sources` list the page says Unverified. |
| A collection | `data/collections.json` | `half` is `SS`, `AW` or empty. `standing` is `Partially verified`, `Community terminology` or `Unverified`. |
| A garment | `data/garments.json` | Say what a reader should check. |
| A marketplace | `data/marketplaces.json` | `search` is the address with `{q}` where the words go. Leave it empty if you have not tested it. |
| A Japanese term | `data/japanese.json` | |
| A style | `data/styles.json` | Add to the end. Name, lexicon number, title, three paragraphs, two related numbers. |
| An outline | `data/issues.json` | Title, prompt, lexicon number, book position counted from 0. |
| A theme | `data/palettes.json` | Name, paper, ink, line color. Add to the end. |

## Publishing an essay

1. Open the outline in the Journal and write in **Write a private draft**. Drafts stay in your browser.
2. Press **Download for publishing**. You get a small `.json` file.
3. Paste its contents between the brackets in `data/essays.json`. Put a comma between two essays.
4. Build, or paste into the same list inside `index.html`.

## Sourcing the lexicon

There are two kinds of source:

- `data/references.json` quotes how a dictionary or encyclopedia explains the word.
- `data/evidence.json` quotes somebody using the word on a known date.

To add one, copy a `{ … }` line and change every field. Copy quotations exactly. If you read older words in a later source, use `kind:'quoted'` and name that source in `via`.

An entry moves from Draft to Partially verified by itself. To mark it Verified, open each of its links, check each quotation and tick it off on the Sign-off desk (`?page=review`) and paste the line it gives you into `data/reviews.json`. The entry needs two different publications behind it. The desk opens on a short reading list, which lives in `data/reading.json`. Each line names a word, something to read and a question.

After publishing, open the lexicon and press F12. The Console names any record with a missing or invalid field. "Download evidence" saves every quotation as a CSV for Excel, R or pandas.

## Fieldwork and studies

- `?page=fieldwork` holds an interview form, a usability test sheet and a tool that prepares photographs. Pictures go in `photos/`.
- `?page=study` shows Study 01. To repeat it, run `python3 analysis/wikipedia_snapshots.py download snapshots` and then `python3 analysis/wikipedia_snapshots.py count snapshots`. The site reads the counts from `data/study.json`.
- An essay in `data/essays.json` can have a `note`, which appears under the author. Use it to say how the piece was made.

## How the code is arranged

`index.html` is one page. The address decides what it shows: `?page=fit` runs the function `fit()`.

- `src/shell.html` holds the header, dialogs and the older page layouts.
- `src/style.css` holds the design. Colors and typefaces are variables at the top.
- `src/archive.js`, `brands.js`, `map.js`, `years.js`, `acquire.js`, `desk.js`, `closet.js`, `journal.js` and `pages.js` each draw the pages they are named after. `src/hype.js` draws the graph.
- `src/main.js` chooses the page and holds the lexicon, styles, atlas, lab and search.
- `analysis/` holds optional Python scripts.

Small things such as notes and settings are saved with `localStorage`, a list of names and texts the browser keeps for this site. The Personal Archive uses `IndexedDB`, a larger database in the browser that can hold photographs. Neither is sent anywhere, and both disappear if someone clears their site data.

## Older files

`lexicon.html`, `lexicon.json`, `app.js`, `style.css` and `shell.jpg` in the main folder belong to an earlier version. The site no longer uses them. `shell.jpg` is an AI illustration and not archival evidence.
