---
title: Add and edit tools
description: How to change the tool library in your browser.
pagefind: false
---

You do everything in the browser on GitHub. You need a free GitHub account that has been given access to the library.

After you save, the site updates itself. Give it a few minutes.

## Change a tool

1. Open the tool and choose **Edit page** at the bottom.
2. Change the text below the second `---` line, or a value in the fields above it.
3. Choose **Commit changes**, then confirm.

## Add a tool

1. Choose **Add tool** on the front page, or on the page of the room.
2. In the file name at the top, replace `new-tool` with the tool's name, like `band-saw`. Keep the rest.
3. Fill in the fields and commit. Delete the `links` lines if you have no links.
4. When the tool appears on the site, open it and choose **Upload files** to add photos.

## Add photos and PDFs

1. Open the tool and choose **Upload files**.
2. Drag the files in and commit.

- Photos show in file name order, and the first one is used on the cards. Name them like `01-front.jpg`, `02-fence.jpg`.
- Use JPG or PNG. iPhone HEIC photos can't be shown as pictures.
- Each file can be up to 25 MB. Link to larger manuals instead.
- The site is public, so upload only what anyone may see.

## Move a tool

Change its `location`. The code decides the room, so nothing else needs to move.

| Code | Meaning |
| --- | --- |
| `03B07` | Room 03, shelf unit B, shelf 07 |
| `03` | Room 03, a machine standing on the floor |

## The fields

```yaml
---
title: Router table
location: 03B07
brand: Example brand
model: RT-100
category: Routing
links:
  - label: Spare parts
    url: https://example.com
---
```

Only `title` and `location` are required. If a value contains a colon, put it in quotes, like `title: "Drill: small"`.

## If the site doesn't update

A mistake in the fields stops the update, and the old version stays online. Open the **Actions** tab on GitHub and choose the top run with a red cross. The message says which file to fix and how.

## Rename a room

Open the room and choose **Edit page**, then change its `title`. To add a room, add a file like `07.md` in the `rooms` folder.
