# Announcements

The announcements every K app shows are written in the
[Website](https://github.com/evropiani/Website) repository now:
`site/announcements.json` there, published at
**https://evropiani.com/announcements.json**. How to send one is in its
[ANNOUNCEMENTS.md](https://github.com/evropiani/Website/blob/main/ANNOUNCEMENTS.md).

Apps that haven't updated yet still read **https://kultr.cc/announcements.json**.
That file is a copy: `.github/workflows/pages.yml` fetches it from the
Website repository on every deploy and every half hour, checks it, commits it
here when it changed, and publishes it. Anything typed into
[`site/announcements.json`](site/announcements.json) here is overwritten by
the next copy, so edit only the one in the Website repository.

`scripts/feeds.mjs` is the same check as the Website repository's; keep the
two the same.
