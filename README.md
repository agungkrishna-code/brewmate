<p align="center">
  <img src="docs/banner-en.svg" width="100%" alt="Brewmate. Know when to pour, and how much. The pour profile of a recipe climbs to 45, 120, 190 and 240 grams over 3 minutes 15 seconds." />
</p>

<p align="center">
  <strong><a href="https://github.com/agungkrishna-code/brewmate/releases/download/v1.4.0/Brewmate-1.4.0.apk">Download the APK (v1.4.0)</a></strong>
  · Android 7.0 or newer · 102 MB<br />
  <a href="README.id.md">Bahasa Indonesia</a>
</p>

Brewmate is a pour-over companion for Android, for any dripper and any grinder. It
works out your water, times every pour and remembers how the cup tasted. Everything stays on your phone, so
it works in airplane mode and needs no account.

<p align="center">
  <img src="docs/home.png" width="32%" alt="Home screen with the last used recipe on a coloured card and a Start brewing button" />
  <img src="docs/timer.png" width="32%" alt="Brewing timer in the second stage, showing Pour to 120 g, the time elapsed and the time to the next pour" />
  <img src="docs/recipes.png" width="32%" alt="Recipe library, each recipe on its own coloured card with its pour profile" />
</p>

## What it does

### Plan the brew

Set the dose, ratio, temperature, bloom and up to six pours. Change one pour and
another takes up the difference, so the stages always add up to the total water,
to 0.1 g. Pick a dripper, a grind size and, for iced coffee, the ice. Save the
result as a recipe of your own.

### Start from a recipe that works

32 recipes are built in: 21 from champions, roasters and brewers for the V60,
Origami, Orea, Kalita Wave, Chemex, Hario Switch and Solo Dripper, 3 iced ones,
5 for a kind of coffee (dark, light, natural and honey, anaerobic, decaf) and 3
simple starters. Tetsu Kasuya, James Hoffmann, Scott Rao, Matt Winton, Lance
Hedrick, Carlos Medina, Martin Wölfl and George Peng are among the names. Each
credited recipe shows its author and source, and its notes say which values
Brewmate had to fill in. The [full list with links](docs/recipe-sources.md) is in
the docs.

### Follow the pour

The timer fills the screen with the recipe's colour. The largest number is the
weight to pour to on your scale, and below it are the pour profile, the time
left and what comes next. For a Switch it says when to open and close the valve,
and it names a new water temperature when a recipe changes it. The phone vibrates
when a stage changes, and the screen stays awake.

### Keep what worked

Log each brew with its coffee, grinder, grind setting and notes, then rate
acidity, sweetness, bitterness, body, clarity and aftertaste from 1 to 5. Two
brews can be compared side by side, and any brew can be repeated from the
journal.

### Learn while you wait

Eleven guide articles are built in. They cover pour-over basics, dialling in the
grind, water, fresh beans, pouring, fixing a sour or bitter cup, calibrating a
grinder, the 4:6 method, choosing a dripper, using the Switch valve and iced
pour-over. Each one lists its sources.

The app is in English and Indonesian, with light and dark themes.

## Grinders

Recipes name a grind size, such as medium-fine, instead of a number. Pick your
grinder once and every recipe shows where to start on it, in the numbers that
grinder uses.

| You read | For example | Pour-over range |
|---|---|---|
| clicks from zero | Comandante C40 | 18 to 35 clicks |
| the number on the dial | TIMEMORE S5 Pro | 5 to 8 on the dial |
| full rotations | TIMEMORE C3 ESP Pro | 1.4 to 2.0 rotations |

The catalogue holds 47 models from TIMEMORE, 1Zpresso, KINGrinder, Comandante,
Kinu, Hario, Baratza, Fellow, Turin, Niche, Wilfa, Eureka and others. Each range is
marked as the maker's or as tested by a reviewer. Where no trustworthy range was
found, the app says so instead of guessing. You can add any other grinder by hand.

One click on one grinder is not one click on another, so Brewmate never converts a
setting between models. Once you save your own range, recipes use that. The app
also keeps the setting that worked for each coffee, next to its latest score.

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
    <td width="33%"><img src="docs/guide-article.png" width="250" alt="The pour-over basics article" /></td>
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

The built-in recipes and grinder ranges are places to begin, not rules. Adjust the
grind, change the temperature and trust the cup.

People, roasters and brands are named to credit their work. None of them is
affiliated with Brewmate or endorses it.
