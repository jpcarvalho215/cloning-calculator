# Cloning reaction calculator

A pipetting calculator for a yeast cloning bench: Golden Gate assemblies, PCR, and In-Fusion.
Pick a protocol, pick the fragments, and it tells you how many µL of each to add.

**Use it here: https://jpcarvalho215.github.io/cloning-calculator/**

No account, no install, nothing to set up. It is one HTML file that runs in the browser.

---

## Installing it

In Chrome or Edge, open the link and use **Install this site as an app** (the icon at the right
of the address bar, or ⋮ ▸ Cast, save and share ▸ Install page as app). It then opens in its own
window from the Start menu, with no address bar, and **works with no connection** — the page is
cached on first visit.

Nothing is sent anywhere. There is no server, no account and no sync: everything you type stays
in the browser you typed it in.

---

## The four tabs

### Reaction

Where the work happens. **+ New reaction** asks for a name and a protocol; the protocol decides
what the sheet asks you for.

Several reactions can be open at once, each with its own protocol and its own number of tubes.
**Calculate all N reactions** stacks every pipetting table in one window, which is the list you
take to the bench.

Each table can be copied as formatted text (it pastes into Word, Excel and PowerPoint with the
table intact) or saved as a `.txt` or `.csv` file.

### Protocols

The fixed side of a reaction: total volume, the reagents and their shares, default amounts, and
free-text notes. Six come built in:

| Protocol | Kind |
| --- | --- |
| NEB Golden Gate, 10 µL (BsaI-HFv2) | Golden Gate |
| NEB Golden Gate, 5 µL (BsmBI-v2) | Golden Gate |
| Phusion HF, 50 µL | PCR |
| NZYTaq II 2× Green MM | PCR |
| NZYLong 2× Green MM, 10 µL colony | PCR |
| In-Fusion Snap Assembly, 10 µL | In-Fusion |

Edit any of them, or make your own. Editing a built-in one asks whether to overwrite it or save
your settings as a new protocol, and **Restore the built-in protocols** brings back any you have
deleted without touching the rest.

Reagents are stored as a share of the reaction volume, so a protocol rescales correctly when you
change its total volume.

### Parts library

Plasmids with their length in bp, and optionally a default stock concentration. The YTK / MoClo
set is built in, all 96 parts with their lengths. Add your own by hand, or **Import from a file**
with a `.csv` or `.xlsx` in this column order:

```
Plasmid | Name | Part type | Collection | Length (bp) | Default stock (ng/µL)
```

The importer matches on the plasmid code, falling back to name plus collection when the plasmid
cell is empty. It shows you what it will add and what it will overwrite before doing anything,
and it only overwrites if you tick the box.

> Leave the plasmid cell **empty** rather than writing a placeholder like `unk` in more than one
> row. Rows sharing a plasmid code all match the same part, and the later ones overwrite the
> earlier.

### Backup

Your library lives in one browser. This tab is how it moves.

- **Save as .json file** — a snapshot of parts, protocols and open reactions.
- **Drag that file onto the drop zone**, or choose it, then **Load this file** — it replaces what
  is in this browser. Nothing changes if the file is not a library; the message says so.
- **Copy everything**, and the collapsed **Or paste the text instead**, do the same job through
  the clipboard when passing a library through a chat or an email is easier than a file.
- **Reset to defaults** — back to the built-in library; anything you added is lost.

A spreadsheet of parts is a different thing and goes to **Parts library ▸ Import from a file**:
that one merges into the library instead of replacing it.

---

## What it calculates

### Golden Gate

Mass of each fragment from its length and the fmol you want:

```
ng  = 615.96 × bp × fmol × 1e-6
µL  = ng ÷ stock concentration
```

The backbone takes the protocol's fmol; each insert takes `ratio × backbone fmol`, so the ratio
is **per insert**, not shared between them. Water makes the reaction up to its total volume.

This is the formula from the lab's original spreadsheet, without the +36.04 end correction, so
numbers stay comparable with older sheets.

### PCR

Primer volumes from stock and final concentration, reagents by their share of the reaction, and
a master mix for N tubes with the template added per tube. The template can be a colony (0 µL),
a mass of DNA at a known concentration, or a fixed volume.

It also works out the extension time from the fragment length — a range, least to most, at the
polymerase's seconds per kb — and the final extension, either fixed minutes or per kb.

### In-Fusion

You give a total mass of DNA and an insert:vector ratio. Each fragment's share is worked out
from its length, so the masses come out in the right molar proportion:

```
share = bp × weight      (weight = 1 for the backbone, = ratio for each insert)
ng    = total ng × share ÷ sum of shares
```

Checked against Takara's In-Fusion molar ratio calculator: a 2000 bp vector with a 1150 bp
insert at 200 ng total, 2:1, gives 93 ng and 107 ng.

One backbone and up to five inserts. There is no fmol column — the amounts follow from the
lengths and the ratio, so they are not typed by hand.

### Volumes too small to pipette

Any volume under **0.2 µL** — the smallest the lab's P2 delivers — is flagged, with the
concentration to dilute that stock to.

---

## Keeping copies in step

**The app** updates itself. Each machine fetches the page fresh whenever it opens online, so a
new version uploaded here reaches everyone the next time they open it. A machine that is offline
keeps running the cached copy and catches up later.

**The library does not.** It is per browser, per profile, per machine — the lab PC and your
laptop each keep their own, and they never sync. Move one with **Copy everything** on one side
and **Load from pasted text** on the other, or carry the `.json`. Loading replaces the lot, so
export from the receiving machine first if it has parts worth keeping.

Clearing the browser's site data deletes the library. Keep a `.json` export somewhere safe.

---

## Updating the app

Replace `index.html` in this repository: **Add file ▸ Upload files**, drag the single file in
(not the folder — a folder creates a nested copy and the site keeps serving the old page), check
the row reads exactly `index.html`, and commit. GitHub Pages rebuilds in about a minute, and
browsers may hold the old page for up to ten minutes; Ctrl+Shift+R skips the wait.

Nobody's library is touched by an update.

---

## Files

| File | What it is |
| --- | --- |
| `index.html` | the whole application — markup, styles and code in one file |
| `sw.js` | service worker: caches the page so it runs offline |
| `manifest.webmanifest` | name, colours and icon for the installed app |
| `icon.svg` | the app icon |

`index.html` opens on its own from any folder, with no server. It borrows two things from the
web on first load: the IBM Plex fonts, and a spreadsheet reader for `.xlsx` imports. Without a
connection it falls back to the system font and to CSV, which always works.

---

## Known limits

- Closing a reaction discards it — there is no archive of past reactions.
- Stock concentrations carry no date or lot note.
- No print layout; copy or save the pipetting table instead.
- `.xlsx` import needs a connection on first load. CSV does not.
