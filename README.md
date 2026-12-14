# kultr.cc

The website for Kultr, a music player for Navidrome in the
[browser](https://github.com/evropiani/Kultr), on
[Android](https://github.com/evropiani/Kultr_Android) and on
[iPhone](https://github.com/evropiani/Kultr_iOS).

Two static pages in the apps' cream look: plain HTML and CSS, no JavaScript, no
build step, no web fonts and no third-party requests. Details about the apps
live in their own READMEs, not here.

## What's where

| Path | What it is |
| --- | --- |
| `site/index.html` | The Kultr page |
| `site/apps.html` | More apps: Kinema, KTube, KultrDL, KSocial and Klean, with the iPhone source and Obtainium buttons |
| `site/404.html` | The not-found page (absolute paths, since it is served for any missing URL) |
| `site/assets/site.css` | All styles; light and dark follow the device |
| `site/assets/img/` | The logo and screenshots (taken from the app repos) and the link-preview images; `apps/` holds the other apps' icons |
| `site/announcements.json` | Announcements for apps that still read kultr.cc: a copy of the Website repository's, made by the deploy. Edit them there ([ANNOUNCEMENTS.md](ANNOUNCEMENTS.md)) |
| `scripts/check.mjs` | Fails if any local link or image is missing, or `announcements.json` has a mistake |

## Previewing

```bash
npx http-server site -p 8080
node scripts/check.mjs
```

## Deploying

Every push to `main` runs `.github/workflows/pages.yml`, which checks the links
and publishes `site/` to GitHub Pages at **kultr.cc**.
