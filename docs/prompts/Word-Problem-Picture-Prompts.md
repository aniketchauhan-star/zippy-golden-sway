# Prompts: the word problems' pictures

The three word problems show each problem as a row of pictures, read like its equation (W1: "? pencils + 6 more pencils = 18 pencils"). These 5 prompts make every object picture they show, all in the game's cartoon style, in place of the photographs used until now (asked 2026-12-22: "this type of things I want to create by ChatGPT"). The style follows the pencil box the user drew (`docs/prompts/ref/pencil-box-reference.png`).

The same prompts, with Copy buttons and a tick for each one made: https://claude.ai/artifact/UJFHkBX7ohDsFJndjbRXDp

| No. | Picture | Problem | What the game writes on it |
|---|---|---|---|
| 1 | Pencil box (shown twice) | W1: "A box holds some pencils. Add 6 and there are 18." | ?, then x, then 12 on the first box's label; 18 on the second's |
| 2 | Six pencils | W1: "Add 6" | nothing |
| 3 | Notebook (shown three times) | W2: "Three identical notebooks cost ₹45 in total." | nothing (the price tags under them are the game's) |
| 4 | Star | W3: "Swappy earns 4 bonus points…" | +4 in its middle |
| 5 | Sticky-note pad (shown three times) | W3: "…plus 3 points per task." | +3 on its top note |

The game writes these itself because they change while the child works (the box's ? becomes x, then 12). So every label, plate and note in the pictures must be **empty**: no letters, numbers or marks.

## How to use them

1. Use ChatGPT (or another chat that can make pictures and take attached pictures). Start a **new chat for each prompt**.
2. Make the pencil box first: the other four prompts attach it, so all five pictures look like one set.
3. Attach the picture the prompt lists, paste the prompt and send it. If something is wrong, send the matching fix in the same chat.
4. **Download the full-size picture** (ChatGPT's download button), not a screenshot. A screenshot is far too small: the pencil box picture sent in the chat was only 232 × 138 px, and the game shows the box about twice that size, three to four times on a sharp (Retina) screen.
5. Save it in the game folder's `art/props/` folder with the name shown. Then tell Claude: it cuts each one out and puts it in the game in place of the photograph.

| Picture to attach | Where it is |
|---|---|
| `pencil-box-reference.png` | docs/prompts/ref/ (the user's pencil box, with an x on its label) |
| `pencil box.png` | your picture from step 1 |

## 1. Pencil box: `art/props/pencil box.png`

**Attach:** `pencil-box-reference.png` (docs/prompts/ref/)

```
Create ONE picture for a cartoon children's math game: a closed wooden pencil box. In the game it stands for "a box holds some pencils". The game writes ?, x or a number such as 12 or 18 on the label on its lid, so the label must be EMPTY.

The box must be EXACTLY the pencil box in the attached picture: a long, closed wooden box with rounded corners, warm orange-brown wood with soft grain, a lid with a raised rim, a rectangular cream label plate in the middle of the lid, and a small clasp with a round brass button at the front, in the middle. The same shape, proportions, colours, bold dark-brown outline and soft painted shading, seen from the same angle: from the front and a little above, so both the top of the lid and the front of the box show. Do not redesign it. Ignore the dark background of the attached picture.

The only changes:
- The cream label plate is completely EMPTY: a smooth cream plate with its thin darker border, and no x, letter, number or mark on it.
- The plate is a little wider than in the attached picture, about one third of the lid's length, so two digits fit on it.

Canvas and layout:
- Wide landscape image, 1536 × 1024, with a fully transparent background (real alpha, not a drawn checkerboard). If transparency is not possible, use one flat, solid, pure magenta (#FF00FF) background with no gradient or texture.
- Draw the box as LARGE as possible: about 1400 px wide, centred, with about 60 px of empty space around it. Nothing touches the edges.
- Sharp and in focus everywhere: clean, crisp outlines and clear wood grain. No blur, glow, grain or depth of field.
- Only the box: no shadow under it, no table or ground, no pencils, no text, letters, numbers or logos anywhere.

Before you finish, check: the same box as in the attached picture, from the same angle; its label plate is empty and a little wider; it is large, sharp and centred; the background is transparent; nothing else is drawn.
```

If something goes wrong (send in the same chat):

- **There is an x, a ? or a number on the label:**
  > Make the label plate completely empty: a plain cream plate with its thin border, nothing written or drawn on it. Keep everything else the same.
- **It looks different from the attached box:**
  > Make it look exactly like the attached pencil box: the same shape, wood colour, lid rim, cream label plate and brass clasp, from the same angle. Keep the label empty.
- **The background is a grey-and-white checkerboard:**
  > The background must be truly transparent, not a drawn checkerboard. If you can't make it transparent, make it one flat pure magenta (#FF00FF). Keep the box exactly the same.

## 2. Pencils: `art/props/pencils.png`

Six pencils that drop in one at a time for "Add 6". Each must be a separate, whole pencil with empty space around it, so it can be cut out alone.

**Attach:** `pencil box.png` (your picture from step 1)

```
Create ONE picture for a cartoon children's math game: SIX pencils standing side by side. In the game they drop in one at a time for "add 6 more pencils", so each must be a separate, complete pencil with empty space all around it.

Style: EXACTLY the style of the attached pencil box: clean, polished cartoon art for a children's game, a bold smooth dark-brown outline, soft painted shading with a gentle highlight, warm rich colours. Not a photo, not shiny 3D plastic, not flat clip art.

The pencils: six ordinary school pencils, each a different colour: red, orange, yellow, green, blue and purple. Each is a classic six-sided wooden pencil: a long painted body with a thin lighter stripe along it, the sharpened tip at the TOP (pale bare wood and a dark-grey point), and at the BOTTOM a gold metal band and a pink eraser. All six stand perfectly straight up and down, not tilted. They are EXACTLY the same length and the same width: their points are all at the same height, and so are their erasers.

Canvas and layout:
- Wide landscape image, 1536 × 1024, with a fully transparent background (real alpha, not a drawn checkerboard). If transparency is not possible, use one flat, solid, pure magenta (#FF00FF) background with no gradient or texture.
- The six pencils in one row, left to right in the colour order above, evenly spaced, with about 150 px of empty space between each two: no pencil touches or overlaps another.
- Each pencil about 900 px tall and about 80 px wide. The row is centred, with about 60 px of empty space above and below it.
- Sharp and in focus everywhere. No blur, glow, grain or depth of field.
- Only the six pencils: no pencil box, no shadow, no ground, no shavings, no text, letters, numbers or logos anywhere.

Before you finish, check: exactly six pencils, six different colours; all standing straight, points up, erasers down; all the same length and width; none touching; the same style as the pencil box; the background is transparent; nothing else is drawn.
```

If something goes wrong (send in the same chat):

- **The pencils are tilted, crossed or lying down:**
  > Stand all six pencils perfectly straight up and down, points at the top, erasers at the bottom, side by side with space between them. Keep their colours.
- **They are different lengths:**
  > Make all six pencils exactly the same length and width, their points at the same height and their erasers at the same height. Keep everything else the same.
- **They touch or overlap:**
  > Leave about 150 px of empty space between each two pencils, so none touches another. Keep everything else the same.

## 3. Notebook: `art/props/notebook.png`

One notebook: the game shows it three times in a row, with a price tag under each.

**Attach:** `pencil box.png` (your picture from step 1)

```
Create ONE picture for a cartoon children's math game: ONE school exercise notebook. In the game three of them stand in a row for "three identical notebooks cost ₹45 in total", with a price tag under each that the game draws itself. So draw only ONE notebook, with nothing written on it.

Style: EXACTLY the style of the attached pencil box: clean, polished cartoon art for a children's game, a bold smooth dark-brown outline, soft painted shading with a gentle highlight, warm rich colours. Not a photo, not shiny 3D plastic, not flat clip art.

The notebook: a closed school exercise book, standing upright and facing the viewer straight on, its front cover flat towards us (not tilted, not turned, not open). A soft sky-blue cover with slightly rounded corners, a darker blue binding strip down its left edge, the edges of its white pages just showing at the right and at the bottom, and a small white name label in the upper middle of the cover with two faint lines on it, left EMPTY.

Canvas and layout:
- Tall portrait image, 1024 × 1536, with a fully transparent background (real alpha, not a drawn checkerboard). If transparency is not possible, use one flat, solid, pure magenta (#FF00FF) background with no gradient or texture.
- Draw the notebook as LARGE as possible: about 880 px wide and 1250 px tall, centred, with about 60 px of empty space around it. Nothing touches the edges.
- Sharp and in focus everywhere. No blur, glow, grain or depth of field.
- Only the notebook: no price tag, no pencil, no shadow, no table or ground, no text, letters, numbers or logos anywhere (the name label stays empty).

Before you finish, check: one notebook, facing straight on and closed; its name label is empty; it is large, sharp and centred; the same style as the pencil box; the background is transparent; nothing else is drawn.
```

If something goes wrong (send in the same chat):

- **It is tilted, open or seen from the side:**
  > Show the notebook closed, standing upright and facing straight towards the viewer, its front cover flat to us. Keep everything else the same.
- **There is writing on it, or a price:**
  > Remove all writing: the name label is empty and there is no price, title or logo anywhere. Keep everything else the same.

## 4. Star: `art/props/star.png`

The "4 bonus points". The game writes +4 in its middle, in dark brown.

**Attach:** `pencil box.png` (your picture from step 1)

```
Create ONE picture for a cartoon children's math game: ONE golden star badge. In the game it stands for "4 bonus points", and the game writes +4 in its middle, so its middle must be plain and EMPTY.

Style: EXACTLY the style of the attached pencil box: clean, polished cartoon art for a children's game, a bold smooth dark-brown outline, soft painted shading with a gentle highlight, warm rich colours. Not a photo, not shiny 3D plastic, not flat clip art.

The star: a chunky five-pointed star, slightly puffy, with softly rounded points, upright (one point straight up) and facing the viewer straight on. Warm shiny gold: yellow-gold, with orange-gold shading towards its edges and one soft white highlight near the top left. In its middle, a large smooth area of lighter gold, big enough for a short number, left EMPTY: no number, letter, symbol or pattern.

Canvas and layout:
- Square image, 1024 × 1024, with a fully transparent background (real alpha, not a drawn checkerboard). If transparency is not possible, use one flat, solid, pure magenta (#FF00FF) background with no gradient or texture.
- Draw the star as LARGE as possible: about 940 px from point to point, centred, with about 40 px of empty space around it. Nothing touches the edges.
- Sharp and in focus everywhere. No blur, glow, sparkles, rays or grain.
- Only the star: no ribbon, no shadow, no ground, no text, letters, numbers or logos anywhere.

Before you finish, check: one gold five-pointed star with rounded points, one point straight up; its middle is plain and empty; it is large, sharp and centred; the same style as the pencil box; the background is transparent; nothing else is drawn.
```

If something goes wrong (send in the same chat):

- **There is a number, a letter or a smaller star in its middle:**
  > Leave the middle of the star plain: a smooth lighter-gold area with nothing on it. Keep everything else the same.
- **It sparkles or glows:**
  > Remove the sparkles, rays and glow around the star: just the star itself, with its bold outline. Keep everything else the same.

## 5. Sticky-note pad: `art/props/sticky notes.png`

The "3 points per task": the game shows it three times in a row and writes +3 on each top note, in dark green.

**Attach:** `pencil box.png` (your picture from step 1)

```
Create ONE picture for a cartoon children's math game: ONE small pad of sticky notes. In the game each pad stands for "3 points per task", and the game writes +3 on its top note, so the top note must be plain and EMPTY.

Style: EXACTLY the style of the attached pencil box: clean, polished cartoon art for a children's game, a bold smooth dark-brown outline, soft painted shading with a gentle highlight, warm rich colours. Not a photo, not shiny 3D plastic, not flat clip art.

The pad: a square pad of pale-yellow sticky notes, seen from the front and a little above, so both its top note and the stacked edges of the notes under it show. The top note's bottom-right corner curls up a little. Plain paper: no lines, no writing, no drawing.

Canvas and layout:
- Wide landscape image, 1536 × 1024, with a fully transparent background (real alpha, not a drawn checkerboard). If transparency is not possible, use one flat, solid, pure magenta (#FF00FF) background with no gradient or texture.
- Draw the pad as LARGE as possible: about 1300 px wide, centred, with about 60 px of empty space around it. Nothing touches the edges.
- Sharp and in focus everywhere. No blur, glow, grain or depth of field.
- Only the pad: no pen, no shadow, no table or ground, no text, letters, numbers or logos anywhere.

Before you finish, check: one pad of pale-yellow sticky notes, seen from the front and a little above; its top note is plain and empty, its corner curling a little; it is large, sharp and centred; the same style as the pencil box; the background is transparent; nothing else is drawn.
```

If something goes wrong (send in the same chat):

- **There is writing or lines on the top note:**
  > Make the top note completely plain: pale-yellow paper with nothing on it. Keep everything else the same.
- **It is seen flat from straight above, like a yellow square:**
  > Show the pad from the front and a little above, so the stacked edges of the notes under the top one show. Keep everything else the same.
