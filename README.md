# portfolio

My laptop lid, but it's a website. The stickers really peel off.

**[hicret.vercel.app](https://hicret.vercel.app)**

![A hand peels the name sticker off a laptop. There are two older ones under it with my name spelled wrong](docs/peel.gif)

## How a sticker peels

You grab it at one spot and pull that spot somewhere else. Paper folds on the line right in the middle between those two points, and everything behind the line gets mirrored. That's all there is to it, the math fits in [one small file](src/lib/fold.ts).

On the page every sticker is there twice. The front gets cut along the fold with `clip-path`. The back is the same silhouette in paper color, cut on the other side of the fold and flipped over with a css `matrix()`. When a bit more than half of it is in the air, the glue gives up and you can carry it around.

A sticker is only a silhouette and a drawing, all of it SVG that gets written by [a few functions](src/stickers). The silhouette works overtime: it's the white rim, the shadow, the paper on the back, and the mark on the lid where the sun didn't get to.

There are no audio files either. The rip and the slap are [noise with a filter on it](src/scripts/sound.ts).

## What else is in here

- the bus sign is live, it asks [headsign](https://github.com/hicretsefa/headsign) for the next bus from Davis campus. No answer? Then it just shows words. You can also type your own
- the green mat is the first ticket out of [cablesalad](https://github.com/hicretsefa/cablesalad), with the same drawings and the same cable. The network behind it is fake here, the real one is over there
- print the page and it turns into a resume on one sheet
- it works with a keyboard, with reduced motion, and (minus the fun) without JavaScript
- no cookies, no tracking, no framework in the browser. Where you left the stickers is saved on your side only

## Run it

```
npm install
npm run dev
```

It opens on `localhost:3103`. `npm test` checks the folding math, `npm run e2e` opens a browser and peels stickers off, on a laptop and on a phone. `npm run pictures` makes the link preview and the gif up there from the real page.

## Take it, but

The code is MIT, use whatever helps you. My name and my email aren't, so change those first ([me.ts](src/me.ts)).

The font is [Radio Canada](https://fonts.google.com/specimen/Radio+Canada) (OFL). The cablesalad sticker uses a few letters of [Archivo](https://fonts.google.com/specimen/Archivo) (OFL). The GitHub and LinkedIn logos belong to GitHub and LinkedIn.
