<p align="center">
  <img src="docs/banner-en.svg" width="100%" alt="Brewmate. Know when to pour, and how much. The pour profile of a recipe climbs to 45, 120, 190 and 240 grams over 3 minutes 15 seconds." />
</p>

<p align="center">
  <strong><a href="https://github.com/agungkrishna-code/brewmate/releases/download/v1.4.0/Brewmate-1.4.0.apk">Download the APK (v1.4.0)</a></strong>
  · Android 7.0 or newer · 102 MB<br />
  <a href="README.id.md">Bahasa Indonesia</a>
</p>

Brewmate is a Hario V60 companion for Android. It works out your water, times
every pour and remembers how the cup tasted. Everything stays on your phone, so
it works in airplane mode and needs no account.

<p align="center">
  <img src="docs/home.png" width="32%" alt="Home screen with the last used recipe on a yellow card and a Start brewing button" />
  <img src="docs/timer.png" width="32%" alt="Brewing timer in the second stage, showing Pour to 120 g, the time elapsed and the time to the next pour" />
  <img src="docs/recipes.png" width="32%" alt="Recipe library, each recipe on its own coloured card with its pour profile" />
</p>

## What it does

### Plan the brew

Set the dose, ratio, temperature, bloom and up to six pours. Change one pour and
another takes up the difference, so the stages always add up to the total water,
to 0.1 g. Save the result as a recipe, or begin with one of the three starter recipes.

### Follow the pour

The timer fills the screen with the recipe's colour. The largest number is the
weight to pour to on your scale, and below it are the pour profile, the time
left and what comes next. The phone vibrates when a stage changes, and the
screen stays awake.

### Keep what worked

Log each brew with its coffee, grinder, grind setting and notes, then rate
acidity, sweetness, bitterness, body, clarity and aftertaste from 1 to 5. Two
brews can be compared side by side, and any brew can be repeated from the
journal.

### Learn while you wait

Eight guide articles are built in. They cover V60 basics, dialling in the grind,
water, fresh beans, pouring, fixing a sour or bitter cup, calibrating a TIMEMORE
and the 4:6 method. Each one lists its sources.

The app is in English and Indonesian, with light and dark themes.

## Grinders

Brewmate knows two hand grinders out of the box, and you can add your own.

| | TIMEMORE Chestnut S5 Pro | TIMEMORE Chestnut C5 Pro |
|---|---|---|
| Clicks per rotation | 90 | 48 |
| Adjustment per click | 0.015 mm | 0.031 mm |
| Manufacturer's pour-over range | 5.0 to 8.0 on the dial | not published |
| You enter a setting as | dial rotations, such as `6.5` | clicks from zero, such as `20` |

One click on an S5 Pro is not one click on a C5 Pro, so Brewmate never converts a
setting between grinders. It keeps the setting that worked for each coffee on
each grinder, next to its latest tasting score.

## More screens

<details>
<summary>Grinder, journal, recipe editor, guide and settings</summary>
<br />
<table align="center">
  <tr>
    <td width="33%"><img src="docs/grinder.png" width="250" alt="Grinder screen with the grinder profiles and saved settings" /></td>
    <td width="33%"><img src="docs/journal.png" width="250" alt="Journal with past brews and their scores" /></td>
    <td width="33%"><img src="docs/recipe-editor.png" width="250" alt="Recipe editor" /></td>
  </tr>
  <tr>
    <td align="center">Grinder</td>
    <td align="center">Journal</td>
    <td align="center">Recipe editor</td>
  </tr>
  <tr>
    <td width="33%"><img src="docs/guide.png" width="250" alt="List of brew guide articles" /></td>
    <td width="33%"><img src="docs/guide-article.png" width="250" alt="The V60 basics article" /></td>
    <td width="33%"><img src="docs/settings.png" width="250" alt="Settings" /></td>
  </tr>
  <tr>
    <td align="center">Brew guide</td>
    <td align="center">Guide article</td>
    <td align="center">Settings</td>
  </tr>
</table>
</details>

## Install and update

1. Download the APK from the [v1.4.0 release](https://github.com/agungkrishna-code/brewmate/releases/tag/v1.4.0) on your phone.
2. Open the file. Android may ask you to allow installs from your browser or file
   manager.
3. To update, install the new APK over the old one. Your recipes and journal stay.

> [!WARNING]
> Uninstalling Brewmate deletes your recipes and journal. Export a backup from
> **Settings** first. You can restore it on the same phone or another one.

## Privacy and limits

Brewmate makes no network calls and has no analytics. A backup is a JSON file,
and it only leaves the phone when you share it.

- The timer does not read your scale. It shows the target, and you pour to it.
- The app sends no notification when a stage ends, so keep the timer on screen.
- If Android closes the app in the background, the brew in progress is lost.
- There is no iOS version.

## For developers

Brewmate is built with Expo SDK 58, React Native, TypeScript and SQLite. You need
Node.js 22.13+ or 24.3+, JDK 17+ and the Android SDK.

```bash
git clone https://github.com/agungkrishna-code/brewmate.git
cd brewmate
npm ci
npm test
```

- [Development](docs/development.md): run the app, build an APK, fix common
  build errors
- [Architecture](docs/architecture.md): project structure, data model, water
  arithmetic, design notes

## License

[MIT](LICENSE). The Archivo typeface is under the
[SIL Open Font License](assets/fonts/OFL.txt).

The starter recipes and grinder ranges are places to begin, not rules. Adjust the
grind, change the temperature and trust the cup.
