# edits

The studio's promo videos, made in code with [Remotion](https://remotion.dev).
Each video is React: every frame is drawn from the frame number, and Remotion
turns the frames into an MP4.

## The promo

About 20 seconds at 60 fps, in Arabic and English, in three versions:

| Version | Size | For |
| --- | --- | --- |
| Phone | 1080 × 1920 | Reels, Stories, TikTok (a plain black phone) |
| iPhone | 1080 × 1920 | the same, on an iPhone 15 Pro with Safari |
| Mac | 1920 × 1080 | YouTube, LinkedIn, the site (a MacBook Pro whose lid opens) |
| Mac reel | 1080 × 1920 | the Mac version upright, for Reels: the screen spans the frame |

1. **Logo**: the letters write in, in reading order; the dot drops onto the end and bounces.
2. **Site**: the device arrives and the real site scrolls through Work, Services, About and Contact. A fingertip shows each swipe on the phones; on the Mac the site's own cursor moves and clicks Copy.
3. **Contact**: the dark ground opens, the email types itself out, then Instagram, the site and "Start a project".

Colours, fonts and words come from the site (`web/src/styles/tokens.css`,
`web/src/data`), gathered in `src/brand.ts`. Timing is in `src/timeline.json`.

## Work reels

`NewClearAr` / `NewClearEn` (1080 × 1920, 17.5 s, sound effects only): the
NewClear79 identity in motion, for Instagram. The star's pieces lock together,
its construction lines draw, the mark evolves, then the logo, the palette, the
Arabic wordmark and the variations, ending on Rasf's credit. Scenes are in
`src/newclear/`; the marks in `public/newclear79/` were cut out of the
identity PDF (vector, so they stay sharp). Out: `out/newclear79-reel-<ar|en>.mp4`.

## Abu Sami and the paper menu

`AbuSamiAr` (1080 × 1920, 23 s, Arabic, sound effects only): a story reel
for cafés and restaurants. Abu Sami, a café owner drawn in SVG
(`src/abusami/Character.tsx`: posed by props, his elbows found from where
his hands go), strikes out prices by hand, tells a customer the menu's
item is sold out, loses the menu to spilt coffee and gets the printer's
bill; he calls Rasf, and a QR menu he updates from his phone replaces it.
The story's beats are frame keys in `src/abusami/Reel.tsx`; the café, the
customer, the bubbles and the close-ups are in `src/abusami/parts.tsx`.
Its effects are both synthesised (`npm run sounds`) and recorded: a real
sigh, a gasp, the café behind him and a few more, all CC0 from Freesound.
`node scripts/abusami-sounds.mjs` fetches those into `public/sfx/abusami/`,
cuts the part used and evens its level; the sources are listed in it.
Out: `npx remotion render AbuSamiAr out/abusami-reel-ar.mp4 --crf 16`.

## Instagram posts

Carousels in Arabic, one still per slide at 1080 × 1920 (9:16), each post
a deck in `src/carousel/decks.ts`: its date, its caption, and its slides
(a cover, words, a list, a client's site in a browser or on a phone, the
closing call). The words come from the site and its blog. One road of
stones runs under each deck's slides, drawn once and shifted per slide, so
it carries on as you swipe: loose on the first slides, laid by the middle,
ending on the blue dot.

`npm run carousel` renders every post to `out/instagram/<date> <day>/`:
`01.png` and on with `caption.txt`, or the video and its caption for a
post that is a reel already made. Name posts to render only those
(`npm run carousel -- cost tarras`); `--post-size` renders 1080 × 1350.
The work posts' pictures come from `web/public/work` (copied in on each
run) and from `npm run shots`, which photographs the clients' live sites
at phone size into `public/shots/`.

## How it's made

- `scripts/record.mjs` films the site in headless Chrome, frame by frame on a
  stand-in clock, so every animation on the site plays exactly as for a
  visitor, without a dropped frame. Out: `public/rec/<device>-<locale>.mp4`.
- `scripts/sounds.mjs` synthesises the music bed and the effects (whooshes,
  the dot's pop, key clicks, the riser and hit) into `public/sfx/`. Nothing to
  license. To use a licensed track instead, replace `public/sfx/music.wav`.
- `src/devices/` draws the phone, iPhone and MacBook in CSS; `src/scenes/` the three scenes.

## Commands

Run from inside `edits/`:

```
npm install
npm run studio            # live preview in the browser
npm run record            # re-film the site (needs `astro dev` running in web/)
npm run sounds            # remake the music and effects
npm run render            # all eight to out/; or name some: npm run render -- IphoneAr MacReelAr
```

`npm run record` films the local dev server by default; to film the live
site: `node scripts/record.mjs iphone ar https://rasf.studio` (device, language, address).

Checking a draft without watching it: `node scripts/sheet.mjs IphoneAr 60,300,900`
renders those frames side by side into `out/check/`.

Remotion is free for individuals and for companies of up to three people;
larger teams need a [company licence](https://remotion.pro).
