# Announcements

Every K app reads **https://kultr.cc/announcements.json** when it opens and
when it comes back to the screen (at most every ten minutes). If there is an
announcement for it that this person hasn't closed yet, the app shows it as a
card in the middle of the screen: a title, a short text, and optionally a
button with a link. No app update is needed to send a new one.

The file is [`site/announcements.json`](site/announcements.json) in this
repository.

## Sending an announcement

1. Open [`site/announcements.json`](site/announcements.json) on GitHub and
   tap the pencil (**Edit this file**).
2. Add an announcement between the `[` and `]` (examples below).
3. **Commit changes** to `main`.

The site is checked and published in about a minute. Apps may take up to ten
more minutes to see it, because GitHub Pages and the apps each wait a little
before asking again.

If something in the file is wrong (a missing comma, a missing `id`, an app
name with a typo), the check under **Actions** fails with a message saying
what and where, and the old file stays online. Fix it and commit again.

## What an announcement has

| Field | Needed | What it does |
| --- | --- | --- |
| `id` | yes | A name for this announcement that is never used again, for example `"kinema-launch-2027-01"`. Once someone closes an announcement, that `id` stays closed on their device, even if you change the text later. Fixing a typo doesn't show it again; a new `id` does. |
| `title` | yes | The heading. |
| `body` | no | The text under it. `\n` starts a new line. |
| `link` | no | Where the button goes, starting with `https://` (or `altstore://`, `sidestore://` …). Without a link there is just an **OK** button. |
| `button` | no | The button's label. **Open** if left out. |
| `apps` | no | Which apps show it: any of `"Kultr"`, `"KTube"`, `"Kinema"`, `"KultrDL"`, `"KSocial"`, `"Klean"`. Leave it out and every app shows it. |
| `platforms` | no | Which kinds show it: any of `"ios"`, `"android"`, `"web"` (web.kultr.cc), `"desktop"` (Kultr for Windows and Linux). Leave it out for all of them. |
| `versionFrom` | no | Only versions from this one on, for example `"2.0.0"`. |
| `versionBelow` | no | Only versions lower than this, for example `"1.7.0"`: handy for "please update". |

The version is each app's own number, so a version limit usually goes with
one app (and one platform, for Kultr and KultrDL, whose iPhone and Android
numbers differ).

Closing the card, or tapping its button, closes it for good on that device.
When several announcements fit, they come one after the other, in the order
of the file. Offline, or if kultr.cc can't be reached, nothing happens.

## Examples

Tell everyone using KTube or KultrDL on iPhone about Kinema:

```json
{
  "announcements": [
    {
      "id": "kinema-for-ktube-2027-01",
      "title": "Try Kinema",
      "body": "Kinema plays the films and series on your Jellyfin server, in the same look as KTube.",
      "link": "https://github.com/evropiani/Kinema",
      "button": "See Kinema",
      "apps": ["KTube", "KultrDL"],
      "platforms": ["ios"]
    }
  ]
}
```

Ask people on old versions of Kultr for Android to update, and say hello to
everyone (two announcements: note the comma between them):

```json
{
  "announcements": [
    {
      "id": "kultr-android-update-2.4",
      "title": "Kultr 2.4 is out",
      "body": "This version is getting old. The new one is faster and fixes downloads.",
      "link": "https://github.com/evropiani/Kultr_Android/releases/latest",
      "button": "Get it",
      "apps": ["Kultr"],
      "platforms": ["android"],
      "versionBelow": "2.4.0"
    },
    {
      "id": "hello-2027",
      "title": "Happy new year",
      "body": "Thanks for using the K apps."
    }
  ]
}
```

To stop showing an announcement to people who haven't seen it yet, delete it
from the file. To clear everything, leave the list empty:

```json
{
  "announcements": []
}
```

## Which versions read the file

Older versions never show announcements; these and every later version do.

| App | First version |
| --- | --- |
| Kultr (iPhone) | 2.2.0 |
| Kultr (Android) | 2.3.0 |
| Kultr (web and desktop) | 1.16.0 |
| KTube | 1.6.0 |
| Kinema | 1.6.0 |
| KultrDL (iPhone) | 1.5.0 |
| KultrDL (Android) | 1.5.0 |
| KSocial | 1.2.0 |
| Klean | 0.3.0 |
