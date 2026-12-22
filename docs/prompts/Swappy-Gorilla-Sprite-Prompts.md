# Prompts: Swappy and the gorilla, the new characters

Swappy (`swappy.png`, in the game folder) takes Zippy's place, and the gorilla (`gorilla.png`) takes Grumble's. These 14 prompts make every picture of them the game shows: 8 sprite sheets of Swappy, 3 of the gorilla, the 2 title pictures and Swappy's big, sharp peek from behind the tree (no. 14, added 2026-12-22). Each sheet keeps the frame order of the old sheet it replaces, so the game's animations (`js/world.js`) still fit. Zippy's reach sheet has no prompt: Golden Swap never shows it.

The same prompts, with Copy buttons and a tick for each one made: https://claude.ai/artifact/8ay3fw4fNCgVavswCd72ma

## How to use them

1. Use a chat that can make pictures and take attached pictures (Claude with a picture tool, ChatGPT or Gemini). Start a **new chat for each prompt**.
2. Attach the pictures the prompt lists, and only those.
3. Paste the prompt and send it. If something is wrong, send the matching fix in the same chat.
4. Save the picture with the name shown, in the folder shown.

Make them in this order: Swappy's idle sheet first (the other hanging sheets attach it, so he hangs the same way in all of them), the scared sheet before the scared-crown sheet, and the gorilla's sleep sheet before his wake and roar sheets.

| Picture to attach | Where it is |
|---|---|
| `swappy.png` | the game folder |
| `gorilla.png` | the game folder |
| `crown.png` | docs/prompts/ref/ |
| `gold-bar.png` | docs/prompts/ref/ |
| `swappy-rest.png` | docs/prompts/ref/ (frame 7 of the idle sheet: his rest pose) |
| `swappy idle.png` | your sheet from step 1 |
| `swappy scared.png` | your sheet from step 5 |
| `gorilla sleep.png` | your sheet from step 9 |

## Swappy: 8 sheets

Make the idle sheet first: the other hanging sheets attach it, so he hangs the same way in all of them. Make the scared sheet before the scared-crown sheet, which attaches it.

### 1. Swappy idle: `art/swappy/swappy idle.png`

His everyday frames: resting, blinking, talking, wondering and giggling. His smiling head also peeks out from behind the tree after a wrong swap. Replaces Zippy's hold sheet.

**Attach:** `swappy.png` (the game folder)

```
Create ONE sprite sheet for a cartoon children's math game: Swappy, the game's hero, hangs from a vine by his tail while he waits, talks and thinks. His hands are empty.

Swappy must be EXACTLY the character in the attached swappy.png: a small, cute golden-yellow furry animal with a big round head, big round ears with pink insides, big glossy dark-brown eyes with a white shine, a small round brown nose, a pale cream face around his eyes and muzzle, a pale cream tummy, brown hands and feet, and a long, thick, bushy golden tail. The same proportions, the same bold dark-brown outline and the same soft painted shading with fine fur texture. Do not redesign him, change his colours or turn him into a different animal.

Canvas and layout:
- Wide landscape image, 1536 × 1024, with a fully transparent background. If transparency is not possible, use one flat, solid, pure magenta (#FF00FF) background with no gradient or texture.
- 8 frames in a 4 × 2 grid: 4 equal columns and 2 equal rows. One Swappy per frame, centred in his cell, with at least 40 px of empty space around him. Nothing touches or crosses into the next cell.
- In every frame Swappy hangs by his tail from a vine above him (do NOT draw the vine). His tail rises from the base of his back, up behind him, to the top centre of the cell, and ends in one round, open curl, like the top of a question mark. The curl is the same size and shape, at the same height, in every frame. It is the highest point of every frame: no hand, ear or object goes above it.
- His body hangs upright below his tail: head up, legs dangling in the air. No ground, no branch.
- Swappy is the same size in all 8 frames: his head is the same size in every frame. He fills most of the height of his cell below his tail.
- He faces the viewer, turned slightly to the viewer's right.
- His hands are empty: no objects anywhere.
- No text, numbers, letters, labels, frame borders, grid lines, motion lines, sparkles, stars or shadows. No vine, no ground, no background.

His rest pose: both hands loosely together in front of his chest, legs relaxed and dangling, looking at the viewer. Frames 4, 6, 7 and 8 are the SAME drawing of this rest pose, and only his eyes and mouth change: his head, body, arms, legs and tail stay exactly in place in those four frames.

The 8 frames, left to right, top row first:
1. Hello: the rest pose, but he waves one open hand at the viewer, with a big happy smile.
2. Look down: the rest pose, looking down at something below him, with a gentle smile.
3. Curious: one eyebrow up, a small round "oh" mouth, one finger on his chin, wondering.
4. Giggle: the rest pose; his eyes squeezed shut in happy curves and his mouth open in a cheeky grin, as if saying "hee hee".
5. Think: looking up to one side, one finger tapping his chin, mouth closed, thinking hard.
6. Blink: exactly frame 7, with his eyes closed in happy curves.
7. Rest: the rest pose, eyes open, a warm closed-mouth smile. This is his main frame.
8. Talk: exactly frame 7, with his mouth open as if he is talking.

Before you finish, check: 8 separate frames in a 4 × 2 grid; the same Swappy as in swappy.png, at the same size in every frame; his tail curl at the same height in every frame, with nothing above it; frames 4, 6, 7 and 8 differ only in his face; his hands are empty; the background is transparent; there is no text and nothing else.
```

If something goes wrong (send in the same chat):

- **He stands on the ground instead of hanging:**
  > He must hang in the air from his tail: his tail goes up from his back to a round curl at the top of the cell, his feet dangle, and there is no ground. Keep the poses.
- **He hangs upside down:**
  > Draw him upright, head up and feet down, with his tail rising from his back to the curl above him. Keep the poses.
- **Frames 4, 6, 7 and 8 look different from each other:**
  > Make frames 4, 6, 7 and 8 the same drawing of the rest pose, so only his eyes and mouth change. Keep everything else the same.

### 2. Swappy swap: `art/swappy/swappy swap.png`

Taking the gold bar from the child and swapping it for the crown. His hands are empty: the game puts the real bar and crown in them. Replaces Zippy's swap sheet.

**Attach:** `swappy.png` (the game folder), `swappy idle.png` (your sheet from step 1)

```
Create ONE sprite sheet for a cartoon children's math game: Swappy picking things up and swapping them, with EMPTY hands. The game puts the objects (a gold bar and a crown) into his hands later, so draw NO objects at all.

Swappy must be EXACTLY the character in the attached swappy.png: a small, cute golden-yellow furry animal with a big round head, big round ears with pink insides, big glossy dark-brown eyes with a white shine, a small round brown nose, a pale cream face around his eyes and muzzle, a pale cream tummy, brown hands and feet, and a long, thick, bushy golden tail. The same proportions, the same bold dark-brown outline and the same soft painted shading with fine fur texture. Do not redesign him, change his colours or turn him into a different animal. He hangs from his tail exactly as in the attached sheet swappy idle.png.

Canvas and layout:
- Wide landscape image, 1536 × 1024, with a fully transparent background. If transparency is not possible, use one flat, solid, pure magenta (#FF00FF) background with no gradient or texture.
- 8 frames in a 4 × 2 grid: 4 equal columns and 2 equal rows. One Swappy per frame, centred in his cell, with at least 40 px of empty space around him. Nothing touches or crosses into the next cell.
- In every frame Swappy hangs by his tail from a vine above him (do NOT draw the vine). His tail rises from the base of his back, up behind him, to the top centre of the cell, and ends in one round, open curl, like the top of a question mark. The curl is the same size and shape, at the same height, in every frame. It is the highest point of every frame: no hand, ear or object goes above it.
- His body hangs upright below his tail: head up, legs dangling in the air. No ground, no branch.
- Swappy is the same size in all 8 frames, and the same size as in swappy idle.png: his head is the same size in every frame. Leave room below him for his arms to reach down.
- He faces the viewer, turned slightly to the viewer's right.
- His hands are always EMPTY and clearly visible, never hidden behind his body. When he "holds" something, his fingers curl round an empty space about the size of a small gold bar, with nothing drawn inside.
- No objects anywhere: no gold bar, no crown, no coins. No text, numbers, letters, labels, frame borders, grid lines, motion lines, sparkles, stars or shadows. No vine, no ground, no background.

The 8 frames, left to right, top row first:
1. Take: he reaches forward and down with both hands open, ready to take something from below, with an eager smile.
2. Hold: both hands together in front of his chest, curled as if holding a gold bar (an empty gap between his hands), happy and proud.
3. Reach: he swings down to the right with both arms stretched down, his hands still curled together as if holding the bar, determined.
4. Swap: low in his cell, his hands apart at the same height: one hand opens as if letting go of something, the other curls as if grabbing something.
5. Lift: one curled hand comes up towards his chest; the other hand is open and relaxed. Excited face.
6. Ooh: both curled hands together at his chest as if hugging a crown, eyes wide, mouth open in wonder.
7. Look: both arms held out towards the viewer, hands curled as if showing off a crown, with a big proud smile.
8. Yes: one curled hand held out, a thumbs-up with the other hand, winking with a big grin.

Before you finish, check: 8 separate frames in a 4 × 2 grid; the same Swappy at the same size in every frame; his tail curl at the same height in every frame, with nothing above it; his hands are empty and clearly visible in every frame; the background is transparent; there are no objects and no text anywhere.
```

If something goes wrong (send in the same chat):

- **He is holding something:**
  > Redraw the same sheet with his hands completely empty: no bar, no crown, no objects at all. Keep the same hand shapes and poses.
- **His hands are hidden or hard to see:**
  > Make both of his hands clearly visible in every frame, never behind his body. Keep everything else the same.

### 3. Swappy bar: `art/swappy/swappy bar.png`

Holding the gold bar the child gives him. The bar is blank: the game prints its number (3, 5, 7, 15…) on the front. Replaces Zippy's bar sheet.

**Attach:** `swappy.png` (the game folder), `swappy idle.png` (your sheet from step 1), `gold-bar.png` (docs/prompts/ref/)

```
Create ONE sprite sheet for a cartoon children's math game: Swappy holding a gold bar in his hands.

Swappy must be EXACTLY the character in the attached swappy.png: a small, cute golden-yellow furry animal with a big round head, big round ears with pink insides, big glossy dark-brown eyes with a white shine, a small round brown nose, a pale cream face around his eyes and muzzle, a pale cream tummy, brown hands and feet, and a long, thick, bushy golden tail. The same proportions, the same bold dark-brown outline and the same soft painted shading with fine fur texture. Do not redesign him, change his colours or turn him into a different animal. He hangs from his tail exactly as in the attached sheet swappy idle.png.

The gold bar must be EXACTLY the attached gold-bar.png: the same shiny gold ingot with its big sloped front face, light top face, darker right end and dark outline. It is BLANK in every frame: no number, no letters, no marks.

The most important rule: the bar's big front face is fully visible in every frame, facing the viewer, with NOTHING over its middle, because a number will be printed there later. Swappy holds the bar only by its two short ends: his fingers wrap round the left and right ends, and his thumbs may rest on the top face near the ends. No fingers, thumbs, fur, tail or shadows cover the middle of the front face.

Canvas and layout:
- Wide landscape image, 1536 × 1024, with a fully transparent background. If transparency is not possible, use one flat, solid, pure magenta (#FF00FF) background with no gradient or texture.
- 8 frames in a 4 × 2 grid: 4 equal columns and 2 equal rows. One Swappy per frame, centred in his cell, with at least 40 px of empty space around him. Nothing touches or crosses into the next cell.
- In every frame Swappy hangs by his tail from a vine above him (do NOT draw the vine). His tail rises from the base of his back, up behind him, to the top centre of the cell, and ends in one round, open curl, like the top of a question mark. The curl is the same size and shape, at the same height, in every frame. It is the highest point of every frame: no hand, ear or object goes above it.
- His body hangs upright below his tail: head up, legs dangling in the air. No ground, no branch.
- Swappy is the same size in all 8 frames, and the same size as in swappy idle.png: his head is the same size in every frame.
- The gold bar is the same size in every frame, a bit wider than his head. It never covers his face.
- He faces the viewer, turned slightly to the viewer's right.
- No text, numbers, letters, labels, frame borders, grid lines, motion lines, sparkles, stars or shadows. No vine, no ground, no background. No other objects.

The 8 frames, left to right, top row first:
1. Catch: the bar has just landed in his hands at chest height; his fingers close round its two ends; surprised and happy.
2. Hold: he holds the bar in front of his tummy by its two ends, with a big happy smile.
3. Talk: exactly frame 2, with his mouth open as if he is talking. Nothing else changes.
4. Think: he holds the bar in front of him and looks down at it, curious, one eyebrow raised.
5. Show: he lifts the bar up in front of his chest to show it off, proud. His face stays fully visible above it.
6. Reach: he leans forward and down with both arms stretched, holding the bar out below him by its two ends, ready to put it down.
7. Put down: the bar is low in front of him, still held by its ends, his fingers starting to let go, focused.
8. Give back: he holds the bar out to one side with both hands, as if handing it back, with a sheepish smile.

Before you finish, check: 8 separate frames in a 4 × 2 grid; the same Swappy at the same size in every frame; his tail curl at the same height in every frame, with nothing above it; the bar looks exactly like gold-bar.png, is the same size in every frame and is blank; his hands hold it only by its two ends, and the middle of its front face is clear in every frame; frames 2 and 3 differ only in his mouth; the background is transparent; there is no text and nothing else.
```

If something goes wrong (send in the same chat):

- **Fingers or thumbs cover the middle of the bar:**
  > In every frame, move his hands to the two short ends of the bar, so the whole middle of its front face is clear. Keep everything else the same.
- **There is a number or writing on the bar:**
  > Make the bar completely blank, exactly like gold-bar.png, with no number or writing. Keep everything else the same.
- **The bar looks different, or changes size:**
  > Make the bar exactly like the attached gold-bar.png, the same size in all 8 frames, a bit wider than his head. Keep the poses.
- **The bar covers his face:**
  > Keep his face fully visible in every frame: hold the bar lower. Keep everything else the same.

### 4. Swappy crown: `art/swappy/swappy crown.png`

After a level's last swap he puts the crown on, celebrates, and swings away wearing it. Replaces Zippy's crown sheet.

**Attach:** `swappy.png` (the game folder), `swappy idle.png` (your sheet from step 1), `crown.png` (docs/prompts/ref/)

```
Create ONE sprite sheet for a cartoon children's math game: Swappy puts a golden crown on his own head and celebrates while he wears it.

Swappy must be EXACTLY the character in the attached swappy.png: a small, cute golden-yellow furry animal with a big round head, big round ears with pink insides, big glossy dark-brown eyes with a white shine, a small round brown nose, a pale cream face around his eyes and muzzle, a pale cream tummy, brown hands and feet, and a long, thick, bushy golden tail. The same proportions, the same bold dark-brown outline and the same soft painted shading with fine fur texture. Do not redesign him, change his colours or turn him into a different animal. He hangs from his tail exactly as in the attached sheet swappy idle.png.

The crown must be EXACTLY the attached crown.png: shiny gold, five points each topped with a gold ball (the middle point is the tallest), three red oval gems on the front (the middle gem is the biggest) and a gold band along the bottom. The same shape, colours and gems in every frame. Do not add or change anything on it.

Canvas and layout:
- Wide landscape image, 1536 × 1024, with a fully transparent background. If transparency is not possible, use one flat, solid, pure magenta (#FF00FF) background with no gradient or texture.
- 8 frames in a 4 × 2 grid: 4 equal columns and 2 equal rows. One Swappy per frame, centred in his cell, with at least 40 px of empty space around him. Nothing touches or crosses into the next cell.
- In every frame Swappy hangs by his tail from a vine above him (do NOT draw the vine). His tail rises from the base of his back, up behind him, to the top centre of the cell, and ends in one round, open curl, like the top of a question mark. The curl is the same size and shape, at the same height, in every frame. It is the highest point of every frame: no hand, ear or object goes above it.
- His body hangs upright below his tail: head up, legs dangling in the air. No ground, no branch.
- Swappy is the same size in all 8 frames, and the same size as in swappy idle.png: his head is the same size in every frame.
- The crown is the same size in every frame, about as wide as his head. When it is on his head, it sits on top between his ears, in front of his tail, with both ears still showing, and it never covers his eyes. The top of the crown always stays below the top of his tail curl.
- He faces the viewer, turned slightly to the viewer's right.
- No text, numbers, letters, labels, frame borders, grid lines, motion lines, sparkles, stars or shadows. No vine, no ground, no background. No other objects.

The 8 frames, left to right, top row first:
1. Lift: he holds the crown up above his head with both hands, looking up at it, excited.
2. Put on: he lowers the crown onto his head with both hands on its sides, eyes looking up at it, happy.
3. Wow: the crown is on his head; both hands touch his cheeks, eyes wide, mouth open in wonder.
4. Proud: the crown on his head, chin up, fists on his hips, a big proud smile.
5. Thumbs up: the crown on his head, a thumbs-up with one hand, winking with a big grin.
6. Wave: the crown on his head, waving one open hand at the viewer, with a big happy smile.
7. Laugh: the crown on his head, laughing with his eyes closed and both hands on his tummy.
8. Adjust: the crown tilted a little to one side on his head; one hand straightens it, with a cheeky grin.

Before you finish, check: 8 separate frames in a 4 × 2 grid; the same Swappy at the same size in every frame; his tail curl at the same height in every frame, with nothing above it; the crown looks exactly like crown.png and is the same size in every frame; in frames 3 to 8 the crown sits on top of his head without covering his eyes; the background is transparent; there is no text and nothing else.
```

If something goes wrong (send in the same chat):

- **The crown looks different from crown.png:**
  > Make the crown exactly like the attached crown.png: five gold points with gold balls, three red oval gems with the biggest in the middle, and a gold band at the bottom. Keep everything else the same.
- **The crown covers his eyes, floats, or goes above his tail:**
  > In frames 3 to 8, put the crown right on top of his head, between his ears, with his eyes fully visible, and keep the crown lower than his tail curl in every frame. Keep everything else the same.
- **The crown changes size:**
  > Draw the crown at the same size in all 8 frames, about as wide as his head. Keep the poses.

### 5. Swappy scared: `art/swappy/swappy scared.png`

After a wrong swap: his fright when the crown jumps back to the pan, and hiding as he swings away from the gorilla. Replaces Zippy's scared sheet.

**Attach:** `swappy.png` (the game folder), `swappy idle.png` (your sheet from step 1)

```
Create ONE sprite sheet for a cartoon children's math game: Swappy is scared. He has just made a mistake and a big sleepy gorilla is waking up, so he is nervous. It is funny and cute, never really frightening. His hands are empty.

Swappy must be EXACTLY the character in the attached swappy.png: a small, cute golden-yellow furry animal with a big round head, big round ears with pink insides, big glossy dark-brown eyes with a white shine, a small round brown nose, a pale cream face around his eyes and muzzle, a pale cream tummy, brown hands and feet, and a long, thick, bushy golden tail. The same proportions, the same bold dark-brown outline and the same soft painted shading with fine fur texture. Do not redesign him, change his colours or turn him into a different animal. He hangs from his tail exactly as in the attached sheet swappy idle.png.

Canvas and layout:
- Wide landscape image, 1536 × 1024, with a fully transparent background. If transparency is not possible, use one flat, solid, pure magenta (#FF00FF) background with no gradient or texture.
- 8 frames in a 4 × 2 grid: 4 equal columns and 2 equal rows. One Swappy per frame, centred in his cell, with at least 40 px of empty space around him. Nothing touches or crosses into the next cell.
- In every frame Swappy hangs by his tail from a vine above him (do NOT draw the vine). His tail rises from the base of his back, up behind him, to the top centre of the cell, and ends in one round, open curl, like the top of a question mark. The curl is the same size and shape, at the same height, in every frame. It is the highest point of every frame: no hand, ear or object goes above it.
- His body hangs upright below his tail: head up, legs dangling in the air. No ground, no branch.
- Swappy is the same size in all 8 frames, and the same size as in swappy idle.png: his head is the same size in every frame.
- He faces the viewer, turned slightly to the viewer's right.
- His hands are empty: no objects anywhere.
- No text, numbers, letters, labels, exclamation marks, frame borders, grid lines, motion lines, shake marks, sparkles, stars or shadows (the one sweat drop in frame 4 is the only extra). No vine, no ground, no background.

The 8 frames, left to right, top row first:
1. Shock: a jolt of fright: arms flung out to the sides with fingers spread, eyes wide, mouth wide open in a gasp, legs kicked up.
2. Gritted teeth: both hands up near his chin, teeth clenched, eyebrows up, worried.
3. Hide: both hands over his mouth, knees pulled up, his eyes glancing towards the viewer's left, nervous.
4. Sweat: one small blue sweat drop on his forehead, teeth clenched, one arm out to the side.
5. Oops: looking down, embarrassed, his hands together in front of him, a small frown.
6. Sad: eyes closed, ears drooping, a sad little mouth, arms hanging down.
7. Hide again: exactly frame 3, but his eyes glance towards the viewer's right.
8. Phew: a relieved sigh, eyes half closed, one hand on his chest.

Before you finish, check: 8 separate frames in a 4 × 2 grid; the same Swappy at the same size in every frame; his tail curl at the same height in every frame, with nothing above it; frames 3 and 7 differ only in where his eyes look; his hands are empty; the background is transparent; there is no text and nothing else.
```

If something goes wrong (send in the same chat):

- **He looks too frightened or sad:**
  > Make his scared faces funny and cute, like a cartoon "uh-oh". Keep the poses.
- **There are exclamation marks or shake lines:**
  > Remove every exclamation mark, motion line and shake mark. Keep everything else the same.

### 6. Swappy scared, with the crown: `art/swappy/swappy scared crown.png`

After a wrong swap, with the crown still in his hands: the balance tips, the alarm rings and the gorilla roars. Replaces Zippy's scared-crown sheet.

**Attach:** `swappy.png` (the game folder), `swappy scared.png` (your sheet from step 5), `crown.png` (docs/prompts/ref/)

```
Create ONE sprite sheet for a cartoon children's math game: Swappy is scared while he holds a golden crown. He has just made a mistake and a big sleepy gorilla is waking up, so he is nervous and holds the crown tight. It is funny and cute, never really frightening.

Swappy must be EXACTLY the character in the attached swappy.png: a small, cute golden-yellow furry animal with a big round head, big round ears with pink insides, big glossy dark-brown eyes with a white shine, a small round brown nose, a pale cream face around his eyes and muzzle, a pale cream tummy, brown hands and feet, and a long, thick, bushy golden tail. The same proportions, the same bold dark-brown outline and the same soft painted shading with fine fur texture. Do not redesign him, change his colours or turn him into a different animal. He hangs from his tail exactly as in the attached sheet swappy scared.png, and his scared faces look like the ones there.

The crown must be EXACTLY the attached crown.png: shiny gold, five points each topped with a gold ball (the middle point is the tallest), three red oval gems on the front (the middle gem is the biggest) and a gold band along the bottom. The same shape, colours and gems in every frame. Do not add or change anything on it.

Canvas and layout:
- Wide landscape image, 1536 × 1024, with a fully transparent background. If transparency is not possible, use one flat, solid, pure magenta (#FF00FF) background with no gradient or texture.
- 8 frames in a 4 × 2 grid: 4 equal columns and 2 equal rows. One Swappy per frame, centred in his cell, with at least 40 px of empty space around him. Nothing touches or crosses into the next cell.
- In every frame Swappy hangs by his tail from a vine above him (do NOT draw the vine). His tail rises from the base of his back, up behind him, to the top centre of the cell, and ends in one round, open curl, like the top of a question mark. The curl is the same size and shape, at the same height, in every frame. It is the highest point of every frame: no hand, ear or object goes above it.
- His body hangs upright below his tail: head up, legs dangling in the air. No ground, no branch.
- Swappy is the same size in all 8 frames, and the same size as in swappy scared.png: his head is the same size in every frame.
- In every frame he holds the crown with his own hands, his fingers wrapped round its band or its points, so it is clearly held and not floating. The crown is the same size in every frame, about as wide as his head. It never covers his eyes, except in frame 5, where only his eyes peek over it. The top of the crown always stays below the top of his tail curl.
- He faces the viewer, turned slightly to the viewer's right.
- No text, numbers, letters, labels, exclamation marks, frame borders, grid lines, motion lines, shake marks, sparkles, stars or shadows (the one sweat drop in frame 4 is the only extra). No vine, no gorilla, no ground, no background. No other objects.

The 8 frames, left to right, top row first:
1. Uh-oh: he holds the crown in front of his chest with both hands; eyes wide, mouth open in surprise.
2. Gritted teeth: he hugs the crown tight against his chest, teeth clenched, eyebrows up, worried.
3. Side glance: he holds the crown close and glances sideways towards the viewer's left, nervous.
4. Trembling: he clutches the crown with both hands, knees pulled up, one small blue sweat drop on his forehead.
5. Hiding: he holds the crown up in front of his face, and only his scared eyes peek over its points.
6. Gulp: the crown clutched at his chest, eyes looking up, a tiny worried mouth.
7. Eek!: a jolt of fright, both arms up holding the crown above his head, eyes squeezed shut, mouth wide open.
8. Sheepish: he holds the crown out in front of him with both hands, as if offering it back, with an embarrassed, nervous smile.

Before you finish, check: 8 separate frames in a 4 × 2 grid; the same Swappy at the same size in every frame; his tail curl at the same height in every frame, with nothing above it; his hands really hold the crown in every frame; the crown looks exactly like crown.png and is the same size in every frame; the background is transparent; there is no text and nothing else.
```

If something goes wrong (send in the same chat):

- **The crown floats, or his hands don't hold it:**
  > In every frame, make his fingers wrap round the crown's band or points, so he is clearly holding it. Keep everything else the same.
- **The crown looks different, or changes size:**
  > Make the crown exactly like the attached crown.png, the same size in all 8 frames, about as wide as his head. Keep the poses.
- **He looks too frightened or sad:**
  > Make his scared faces funny and cute, like a cartoon "uh-oh", as in swappy scared.png. Keep the poses and the crown.

### 7. Swappy laugh: `art/swappy/swappy laugh.png`

Laughing when the child taps him, cheering when we first meet him, and swinging into and out of the picture. Replaces Zippy's laugh sheet.

**Attach:** `swappy.png` (the game folder), `swappy idle.png` (your sheet from step 1)

```
Create ONE sprite sheet for a cartoon children's math game: Swappy laughs and celebrates while he swings from his tail. His hands are empty.

Swappy must be EXACTLY the character in the attached swappy.png: a small, cute golden-yellow furry animal with a big round head, big round ears with pink insides, big glossy dark-brown eyes with a white shine, a small round brown nose, a pale cream face around his eyes and muzzle, a pale cream tummy, brown hands and feet, and a long, thick, bushy golden tail. The same proportions, the same bold dark-brown outline and the same soft painted shading with fine fur texture. Do not redesign him, change his colours or turn him into a different animal. He hangs from his tail exactly as in the attached sheet swappy idle.png.

Canvas and layout:
- Wide landscape image, 1536 × 1024, with a fully transparent background. If transparency is not possible, use one flat, solid, pure magenta (#FF00FF) background with no gradient or texture.
- 8 frames in a 4 × 2 grid: 4 equal columns and 2 equal rows. One Swappy per frame, centred in his cell, with at least 40 px of empty space around him. Nothing touches or crosses into the next cell.
- In every frame Swappy hangs by his tail from a vine above him (do NOT draw the vine). His tail rises from the base of his back, up behind him, to the top centre of the cell, and ends in one round, open curl, like the top of a question mark. The curl is the same size and shape, at the same height, in every frame. It is the highest point of every frame: no hand, ear or object goes above it.
- His body hangs upright below his tail: head up, legs dangling in the air. No ground, no branch.
- He swings, so his body may lean to either side, but his tail curl stays at the top centre of the cell, at the same height in every frame.
- Swappy is the same size in all 8 frames, and the same size as in swappy idle.png: his head is the same size in every frame.
- He faces the viewer.
- His hands are empty: no objects anywhere.
- No text, numbers, letters, labels, frame borders, grid lines, motion lines, sparkles, stars or shadows. No vine, no ground, no background.

The 8 frames, left to right, top row first:
1. Wheee: swinging, both arms stretched out wide, legs kicked out, a big open-mouthed laugh.
2. Belly laugh: both hands on his tummy, eyes squeezed shut, mouth wide open, knees pulled up.
3. Ha-ha: arms out to the sides, head tilted back, eyes squeezed shut, laughing.
4. Can't stop: one hand over his eyes, the other on his tummy, laughing with his mouth wide open.
5. Star: his body swung out to the viewer's right, arms and legs spread wide like a star, laughing.
6. Giggle: both hands over his mouth, eyes squeezed shut, shoulders up, giggling.
7. Cheer: one fist pumped up beside his head, the other fist at his chest, cheering with a big laugh.
8. Kick: both legs kicking happily, arms out wide, a huge laugh.

Before you finish, check: 8 separate frames in a 4 × 2 grid; the same Swappy at the same size in every frame; his tail curl at the same height in every frame, with nothing above it, not even his raised fist; his hands are empty; the background is transparent; there is no text and nothing else.
```

If something goes wrong (send in the same chat):

- **His raised hand or legs go above his tail:**
  > Keep his tail curl the highest point of every frame: lower his raised fist and his legs below it. Keep the poses.
- **There are motion lines:**
  > Remove all motion lines and shake marks. Keep everything else the same.

### 8. Swappy dance: `art/swappy/swappy dance.png`

The finale: he stands wearing the crown, with a bag of treasure on his back, and dances in a loop. Replaces Zippy's dance sheet.

**Attach:** `swappy.png` (the game folder), `crown.png` (docs/prompts/ref/)

```
Create ONE sprite sheet for a cartoon children's math game: Swappy dances and laughs, wearing a golden crown, with a brown bag slung over his shoulder on his back.

Swappy must be EXACTLY the character in the attached swappy.png: a small, cute golden-yellow furry animal with a big round head, big round ears with pink insides, big glossy dark-brown eyes with a white shine, a small round brown nose, a pale cream face around his eyes and muzzle, a pale cream tummy, brown hands and feet, and a long, thick, bushy golden tail. The same proportions, the same bold dark-brown outline and the same soft painted shading with fine fur texture. Do not redesign him, change his colours or turn him into a different animal. Here he STANDS on his own two feet, as in swappy.png, with his long bushy tail curling up behind him on the viewer's left.

The crown must be EXACTLY the attached crown.png: shiny gold, five points each topped with a gold ball (the middle point is the tallest), three red oval gems on the front (the middle gem is the biggest) and a gold band along the bottom. The same shape, colours and gems in every frame. Do not add or change anything on it.

The bag: a plain brown cloth sack, like a burlap sack, round and full, tied shut at the top with a thin rope. It is a bit smaller than his body. Nothing pokes out of it, and it has no writing, patches or symbols. The same bag, the same size and the same colour in every frame.

How he holds things (the same in ALL 8 frames):
- The crown sits on top of his head, between his ears. It never falls off, never covers his eyes, and is about as wide as his head.
- The bag is slung over his left shoulder (on the viewer's right) and hangs down behind his back. His left hand grips the tied top of the bag just above his shoulder.
- His right arm (on the viewer's left) is raised high to the sky, above his head and crown, celebrating. It never covers his face or the crown.
- Keep the bag on the same shoulder and the raised arm on the same side in every frame. Do not mirror or flip him.

Canvas and layout:
- Wide landscape image, 1536 × 1024, with a fully transparent background. If transparency is not possible, use one flat, solid, pure magenta (#FF00FF) background with no gradient or texture.
- 8 frames in a 4 × 2 grid: 4 equal columns and 2 equal rows. One Swappy per frame, centred in his cell, with at least 40 px of empty space around him, his raised hand and the bag. Nothing touches or crosses into the next cell.
- He stands on an invisible floor line near the bottom of the cell, at the same height in every cell: in every frame at least one of his feet rests on that line.
- Swappy is the same size in all 8 frames: his head is the same size in every frame.
- He faces the viewer, turned slightly to the viewer's right.
- He is laughing in every frame: a big open-mouthed laugh, happy eyes (open, or squeezed shut with joy).
- No text, numbers, labels, frame borders, grid lines, motion lines, music notes, sparkles, stars or shadows. No ground, no vine, no background. No other objects.

The 8 frames, left to right, top row first. They are one dance that loops: frame 8 leads straight back into frame 1.
1. Step: weight on one foot, the other foot lifted and tapping, hips swung to one side; raised hand open.
2. Bounce: both feet on the floor, knees bent; raised hand a fist pumping the sky; eyes squeezed shut.
3. Step back: the other knee lifted, hips swung to the other side; raised hand waving.
4. Wiggle: both feet on the floor, body and tail swaying to one side; raised hand with one finger pointing up at the sky; head tilted back.
5. Kick: standing on one foot, the other leg kicking out to the side; raised hand open, fingers spread.
6. Bounce: both feet on the floor, knees bent; raised hand a fist pumping the sky; eyes squeezed shut.
7. Shimmy: both feet on the floor, shoulders and hips wiggling, the bag swinging a little on his back; raised hand waving.
8. Settle: standing on both feet, a small lean, ready to start the dance again; raised hand open.

Before you finish, check: 8 separate frames in a 4 × 2 grid; the same Swappy at the same size in every frame; his feet on the same floor line in every frame; the crown on his head in every frame, exactly like crown.png and the same size; the brown bag over his left shoulder, held by his left hand, in every frame; his right arm raised to the sky in every frame; he is laughing in every frame; the background is transparent; there is no text and nothing else.
```

If something goes wrong (send in the same chat):

- **He hangs from his tail instead of standing:**
  > He must stand on his own feet in every frame, not hang. His tail curls up behind him. Keep the poses, the bag and the crown.
- **The crown falls off, floats or covers his eyes:**
  > In all 8 frames, put the crown right on top of his head, between his ears, with his eyes fully visible. Keep everything else the same.
- **The bag is in front of him, in the wrong hand, or changes side:**
  > In all 8 frames, the brown sack is slung over his left shoulder (viewer's right) and hangs behind his back, with his left hand gripping its tied top above his shoulder. Keep everything else the same.
- **His free hand is not up in the sky:**
  > In all 8 frames, his right arm (viewer's left) is raised high above his head to the sky. Keep the dance poses, the bag and the crown.
- **Things poke out of the bag, or it has writing or patches:**
  > Make the bag a plain brown cloth sack tied at the top with a rope, with nothing coming out of it and no writing or patches. Keep everything else the same.

## The gorilla: 3 sheets

Make the sleep sheet first: the wake and roar sheets attach it, so he stays the same size.

### 9. Gorilla asleep: `art/gorilla/gorilla sleep.png`

Asleep in front of the treasure, breathing and snoring, all through the game. Replaces Grumble's sleep sheet.

**Attach:** `gorilla.png` (the game folder)

```
Create ONE sprite sheet for a cartoon children's math game: a big gorilla, the guard of the treasure, fast asleep on the ground. He is grumpy but lovable: a kids' cartoon, never really scary.

The gorilla must be EXACTLY the character in the attached gorilla.png: a big, strong cartoon silverback gorilla with bright lavender-blue (periwinkle) fur, a big silver-white patch of fur on his back and shoulders, a pale grey face with a heavy brow, small eyes and a big flat nose, pale grey ears, pale grey hands and feet, a tuft of spiky fur on top of his head, huge shoulders and long arms. The same proportions, the same bold dark outline and the same soft painted shading with fine fur texture. Do not redesign him or change his colours: keep his fur this light lavender-blue, never dark navy, black or brown.

Canvas and layout:
- Wide landscape image, 1536 × 1024, with a fully transparent background. If transparency is not possible, use one flat, solid, pure magenta (#FF00FF) background with no gradient or texture.
- 8 frames in a 4 × 2 grid: 4 equal columns and 2 equal rows. One gorilla per frame, centred in his cell, with at least 30 px of empty space around him. Nothing touches or crosses into the next cell.
- In every frame he lies on his tummy (do NOT draw the ground): his arms are folded under his chin like a pillow, his head is on the viewer's right and his body and legs on the viewer's left, with his silver back on top. His head rests on his arms, turned towards the viewer, so we see his sleeping face. Each hand is at the end of its own arm: the near arm (on the viewer's left) ends in a hand whose fingers point right, under his chin; the far arm's hand points left, below it. Never two hands on one arm, never an arm without a hand.
- He lies on an invisible floor line near the bottom of the cell, at the same height in every cell. His body is in the same place and at the same size in all 8 frames, and he fills most of the width of his cell. Only his breathing changes.
- His eyes are closed in every frame, with a peaceful, sleepy face.
- No text or letters (no "Zzz"), no frame borders, grid lines, motion lines, sparkles, stars or shadows. No ground, no background, no other objects.

The 8 frames, left to right, top row first, are two slow breaths:
1. Rest: lying still, his back low.
2. Breathe in: his back and shoulders rise a little.
3. Full breath: his back at its highest, his chest puffed up, nostrils wide.
4. Snore out: his back sinks again, his lips flutter, and a tiny soft white puff of breath comes out of his nose.
5. Rest: like frame 1.
6. Breathe in: like frame 2.
7. Full breath: like frame 3.
8. Snore out: like frame 4, with the puff of breath.

Before you finish, check: 8 separate frames in a 4 × 2 grid; the same gorilla as in gorilla.png, at the same size and in the same place in every frame; he lies on the same floor line in every frame; his eyes are closed in every frame; only his breathing changes; the background is transparent; there are no letters and nothing else.
```

If something goes wrong (send in the same chat):

- **He sits or stands instead of lying down:**
  > He must lie flat on his tummy, his head resting on his folded arms on the viewer's right. Keep the breathing frames.
- **There are Zzz letters:**
  > Remove all letters and every Zzz. Keep the small puff of breath in frames 4 and 8.
- **He moves around between frames:**
  > Keep his body in exactly the same place and at the same size in all 8 frames: only his back rises and falls a little.

### 10. Gorilla waking: `art/gorilla/gorilla wake.png`

A near miss makes him open one eye and fall back asleep; a wrong swap wakes him right up. Replaces Grumble's wake sheet.

**Attach:** `gorilla.png` (the game folder), `gorilla sleep.png` (your sheet from step 9)

```
Create ONE sprite sheet for a cartoon children's math game: the same big gorilla, lying on his tummy, slowly wakes up. He is grumpy but lovable: a kids' cartoon, never really scary.

The gorilla must be EXACTLY the character in the attached gorilla.png: a big, strong cartoon silverback gorilla with bright lavender-blue (periwinkle) fur, a big silver-white patch of fur on his back and shoulders, a pale grey face with a heavy brow, small eyes and a big flat nose, pale grey ears, pale grey hands and feet, a tuft of spiky fur on top of his head, huge shoulders and long arms. The same proportions, the same bold dark outline and the same soft painted shading with fine fur texture. Do not redesign him or change his colours: keep his fur this light lavender-blue, never dark navy, black or brown. He lies exactly as in the attached sheet gorilla sleep.png.

Canvas and layout:
- Wide landscape image, 1536 × 1024, with a fully transparent background. If transparency is not possible, use one flat, solid, pure magenta (#FF00FF) background with no gradient or texture.
- 8 frames in a 4 × 2 grid: 4 equal columns and 2 equal rows. One gorilla per frame, centred in his cell, with at least 30 px of empty space around him. Nothing touches or crosses into the next cell.
- Every frame is frame 1 of gorilla sleep.png: the same lying pose, the same size, in the same place, on the same floor line. Only his face changes, except in frames 7 and 8, where he also lifts his head a little off his arms.
- No text or letters, no exclamation marks, frame borders, grid lines, motion lines, sparkles, stars or shadows. No ground, no background, no other objects.

The 8 frames, left to right, top row first:
1. Asleep: exactly frame 1 of gorilla sleep.png, eyes closed.
2. Twitch: eyes still closed, his brow twitches into a small frown.
3. Peek: one eye opens a tiny slit; the other stays closed.
4. One eye: one eye fully open and grumpy, the other still closed.
5. Groggy: both eyes half open, droopy and grumpy.
6. Awake: both eyes open, frowning, his brow low.
7. Huh?: he lifts his head a little off his arms, eyes wide open.
8. Up!: his head up, eyes wide open, his hands pressing on the ground, about to jump to his feet.

Before you finish, check: 8 separate frames in a 4 × 2 grid; the same gorilla at the same size in every frame; his body exactly as in frame 1 of gorilla sleep.png, on the same floor line, in every frame (only his face changes, and his head lifts a little in frames 7 and 8); the background is transparent; there is no text and nothing else.
```

If something goes wrong (send in the same chat):

- **His body moves or changes between frames:**
  > Keep his body exactly as in frame 1 of gorilla sleep.png in every frame: only his eyes and brow change, and his head lifts a little in frames 7 and 8. Keep everything else the same.

### 11. Gorilla roar: `art/gorilla/gorilla roar.png`

A wrong swap: he jumps up, beats his chest and roars, then yawns and flops back to sleep. Frame 7 also shows, small, in the intro's warning cloud. Replaces Grumble's roar sheet.

**Attach:** `gorilla.png` (the game folder), `gorilla sleep.png` (your sheet from step 9)

```
Create ONE sprite sheet for a cartoon children's math game: the same big gorilla jumps up, beats his chest and ROARS, then yawns sleepily. He is grumpy and loud but funny and lovable: a kids' cartoon, never really scary.

The gorilla must be EXACTLY the character in the attached gorilla.png: a big, strong cartoon silverback gorilla with bright lavender-blue (periwinkle) fur, a big silver-white patch of fur on his back and shoulders, a pale grey face with a heavy brow, small eyes and a big flat nose, pale grey ears, pale grey hands and feet, a tuft of spiky fur on top of his head, huge shoulders and long arms. The same proportions, the same bold dark outline and the same soft painted shading with fine fur texture. Do not redesign him or change his colours: keep his fur this light lavender-blue, never dark navy, black or brown. He is the same size as in the attached sheet gorilla sleep.png: his head is the same size.

Canvas and layout:
- Wide landscape image, 1536 × 1024, with a fully transparent background. If transparency is not possible, use one flat, solid, pure magenta (#FF00FF) background with no gradient or texture.
- 8 frames in a 4 × 2 grid: 4 equal columns and 2 equal rows. One gorilla per frame, centred in his cell, with at least 30 px of empty space around him. Nothing touches or crosses into the next cell.
- In every frame he STANDS upright on his two legs, on an invisible floor line near the bottom of the cell, at the same height in every cell: both feet are on that line in every frame. Nothing is drawn below his feet.
- He faces the viewer, turned slightly to the viewer's right.
- The gorilla is the same size in all 8 frames: his head is the same size in every frame. He fills most of the height of his cell.
- No text or letters (no "ROAR"), no exclamation marks, frame borders, grid lines, motion lines, shake marks, sparkles, stars or shadows. No ground, no background, no other objects.

The 8 frames, left to right, top row first:
1. Stand: standing tall, arms down by his sides, eyes open, a grumpy, sleepy look, mouth closed.
2. Yawn: the same stance, a huge sleepy yawn: mouth wide open, eyes squeezed shut, one fist rubbing an eye.
3. Up!: he has just jumped to his feet: eyes wide open and startled, arms a little out to his sides.
4. Grr: angry brow, a frown, fists clenched at his sides, leaning forward a little.
5. Wind up: knees bent, fists pulled up in front of his chest, teeth showing, angry.
6. Chest beat: beating his chest with both open hands, mouth open in a growl.
7. ROAR: standing tall, head tilted back a little, both fists raised high above his shoulders, mouth wide open in a huge roar, eyes squeezed shut. This is the big moment: it must read clearly even when drawn small.
8. Growl: fists back at his chest, teeth showing in a grumpy growl, glaring at the viewer.

Before you finish, check: 8 separate frames in a 4 × 2 grid; the same gorilla as in gorilla.png, at the same size in every frame; both feet on the same floor line in every frame; grumpy but never scary; the background is transparent; there is no text and nothing else.
```

If something goes wrong (send in the same chat):

- **He looks too scary:**
  > Make him funny and lovable, like a grumpy cartoon gorilla in a children's game: rounder shapes, no sharp fangs, no drool. Keep the poses.
- **He is on all fours, or his feet are at different heights:**
  > He stands upright on his two legs in every frame, with both feet on the same floor line. Keep the poses.
- **There is a ROAR word, or marks round him:**
  > Remove every word, letter, exclamation mark, motion line and shake mark. Keep everything else the same.

## Title screen: 2 pictures

One picture each, not a sheet: the title screen puts them in front of the temple.

### 12. Title: Swappy: `art/ui/title swappy.png`

The title screen: he flies in and catches his vine with one hand. Replaces the title screen's Zippy.

**Attach:** `swappy.png` (the game folder)

```
From the attached picture swappy.png, draw ONLY Swappy, on his own, on a transparent background, for the title screen of a children's game: he has just swung in and caught a vine with one hand.

- Exactly the same Swappy as in swappy.png: the same golden-yellow fur, big round ears with pink insides, big glossy dark-brown eyes, small brown nose, pale cream face and tummy, brown hands and feet, long bushy tail, and the same bold dark-brown outline and soft painted fur.
- His pose: he hangs from his raised right hand (on the viewer's left). That arm goes straight up, and his hand is closed in a fist at the top of the picture, as if it grips a vine. Do NOT draw the vine: the fist is empty. His other arm stretches out to the viewer's right with the hand open. His tail curls out behind him on the viewer's left, his legs are bent as if he is swinging, and he looks at the viewer with a big, open, happy smile.
- Sharp and in focus, with clean crisp outlines. No blur, no glow, no shadow.

Canvas: square, as large as you can (for example 1536 × 1536), with a real transparent background (alpha), not a drawn checkerboard. If transparency is not possible, use one flat pure magenta (#FF00FF) background. Swappy fills most of the canvas, with about 40 px of empty space all round him; nothing touches the edges. No text, no other objects.
```

If something goes wrong (send in the same chat):

- **He holds a vine:**
  > Draw only Swappy, without the vine: his raised hand closed in an empty fist. Keep his pose.
- **He hangs by his tail:**
  > He hangs from his raised fist, not from his tail: his tail curls out behind him. Keep everything else the same.

### 13. Title: the gorilla: `art/ui/title gorilla.png`

The title screen: he rises behind the stone ledge and roars. Replaces the title screen's Grumble.

**Attach:** `gorilla.png` (the game folder)

```
From the attached picture gorilla.png, draw ONLY the gorilla, on his own, on a transparent background, for the title screen of a children's game: the grumpy guard of the treasure.

- Exactly the same gorilla as in gorilla.png: the same bright lavender-blue (periwinkle) fur, never darker, the silver-white patch on his back and shoulders, pale grey face, ears, hands and feet, heavy brow, big flat nose and tuft of fur on his head, with the same bold dark outline and soft painted fur.
- His pose: he stands upright on his two legs, facing the viewer (turned only slightly to the viewer's right), his long arms down by his sides with his hands in loose fists, his chest puffed out. A grumpy, glaring face with a frown, mouth closed. Grumpy but lovable, never scary.
- Draw the whole gorilla, from the top of his head down to his feet. (In the game only his top half shows above a stone ledge, but draw all of him.)
- Sharp and in focus, with clean crisp outlines. No blur, no glow, no shadow.

Canvas: square, as large as you can (for example 1536 × 1536), with a real transparent background (alpha), not a drawn checkerboard. If transparency is not possible, use one flat pure magenta (#FF00FF) background. He fills most of the canvas, with about 40 px of empty space all round him; nothing touches the edges. No text, no other objects.
```

If something goes wrong (send in the same chat):

- **He is on all fours, or turned sideways:**
  > He stands upright on his two legs and faces the viewer. Keep his look and his grumpy face.

## The peek behind the tree: 1 picture

### 14. Swappy peek: `art/swappy/swappy peek.png`

After a wrong swap, and before each new level, Swappy leans out from behind the big tree to check on Cluster, then blinks twice. Until now the game used frame 7 of the idle sheet for this (frame 6 for the blink). That sheet holds 8 frames, so Swappy is only about 226 × 471 px in each one. On a laptop's sharp (Retina) screen the game draws him a little bigger than that, and it tilts him 27° as he leans out. Both soften the picture, so his face looked blurry (user, 2026-12-22). This picture has only 2 frames, so he can be drawn about twice as big, and the game will then shrink it instead of stretching it, which keeps it sharp. Draw no tree: the game hides him behind its own trunk.

**Attach:** `swappy.png` (the game folder) and `swappy-rest.png` (docs/prompts/ref/)

```
Create ONE picture for a cartoon children's math game: two frames of Swappy, the game's hero, side by side. In the game he peeks out from behind a tree and blinks, shown big on screen, so this picture must be LARGE and SHARP.

Swappy must be EXACTLY the character in the attached swappy.png: a small, cute golden-yellow furry animal with a big round head, big round ears with pink insides, big glossy dark-brown eyes with a white shine, a small round brown nose, a pale cream face around his eyes and muzzle, a pale cream tummy, brown hands and feet, and a long, thick, bushy golden tail. The same proportions, the same bold dark-brown outline and the same soft painted shading with fine fur texture. Do not redesign him, change his colours or turn him into a different animal.

His pose, in both frames, is EXACTLY the pose in the attached swappy-rest.png: he hangs by his tail from a vine above him (do NOT draw the vine). His tail rises from the base of his back, up behind him on the viewer's left, to the top of the frame, and ends in one round, open curl, like the top of a question mark. The curl is the highest point: no ear or hand goes above it. His body hangs upright below his tail, head up. Both hands rest loosely together in front of his chest, and his legs dangle, relaxed, in the air. He faces the viewer, turned slightly to the viewer's right.

The 2 frames, left to right:
1. Smile: his eyes open, big and glossy with a white shine, looking at the viewer, with a warm closed-mouth smile.
2. Blink: EXACTLY frame 1, with his eyes closed in happy curves. Nothing else changes: his head, ears, body, hands, legs, tail and smile stay exactly in the same place and at the same size, so frame 2 lies exactly on top of frame 1.

Canvas and layout:
- Wide landscape image, 1536 × 1024, with a fully transparent background (real alpha, not a drawn checkerboard). If transparency is not possible, use one flat, solid, pure magenta (#FF00FF) background with no gradient or texture.
- 2 frames side by side: the left half (768 × 1024) and the right half (768 × 1024). One Swappy in each half, centred, at the same size and the same height in both.
- Draw him as LARGE as possible: from the top of his tail curl down to his toes he fills almost the whole height of his half, about 900 px tall, with about 40 px of empty space around him. Nothing touches the edges or crosses into the other half.
- Sharp and in focus everywhere: clean, crisp, bold dark-brown outlines, clearly drawn fur, crisp white shines in his eyes. No blur, no soft focus, no depth of field, no motion blur, no glow, no grain, no shadow.
- Only Swappy: no tree, no vine, no ground, no background, no text, numbers, labels, frame borders, grid lines, sparkles or any other objects.

Before you finish, check: 2 frames side by side; the same Swappy as in swappy.png, in the pose of swappy-rest.png; he fills almost the whole height of each half, about 900 px tall; his tail curl is at the same height in both frames, with nothing above it; frame 2 differs from frame 1 only in his closed eyes; everything is sharp; the background is transparent; nothing else is drawn.
```

If something goes wrong (send in the same chat):

- **He is small, with lots of empty space round him:**
  > Draw him much bigger: from the top of his tail curl to his toes he fills almost the whole height of his half, about 900 px tall, with about 40 px of space around him. Keep everything else the same.
- **He looks soft or blurry:**
  > Make the picture sharp and crisp: clean bold outlines, clearly drawn fur and crisp eye shines. No blur, soft focus or glow. Keep everything else the same.
- **Frame 2 has moved, changed size or changed pose:**
  > Make frame 2 an exact copy of frame 1, with only his eyes closed in happy curves: the same place, size, pose, tail and smile. Keep frame 1 as it is.
- **He stands on the ground, or a tree or vine is drawn:**
  > He hangs in the air from his tail, as in swappy-rest.png, with nothing else drawn: no tree, vine or ground. Keep everything else the same.

**What happens next:** save it as `art/swappy/swappy peek.png` and tell Claude Code it is there. Claude cuts the 2 frames, lines them up on the tip of his tail, and makes the peek use them in place of the idle sheet's frames 7 and 6, at the same size on screen as now. The idle sheet itself stays as it is: Swappy hanging on his vine still uses it.

## Fixes for any sheet

- **Swappy looks different from swappy.png:**
  > Make Swappy look exactly like the attached swappy.png: the same face, ears, fur colours, hands, feet, tail and outline. Keep everything else the same.
- **The gorilla looks different from gorilla.png, or his fur is too dark:**
  > Make the gorilla look exactly like the attached gorilla.png: the same face, the same bright lavender-blue fur (not dark navy or black), silver back, pale grey hands and feet, and outline. Keep everything else the same.
- **The background is not transparent, or a checkerboard is drawn:**
  > Make the background really transparent, not a drawn checkerboard. If you can't, use one flat pure magenta (#FF00FF). Keep everything else the same.
- **Swappy changes size, or his tail curl moves up and down:**
  > Draw Swappy at the same size in all 8 frames, with his tail curl at the same height in every frame and nothing above it. Keep the poses.
- **The gorilla changes size, or moves up and down:**
  > Draw the gorilla at the same size in all 8 frames, resting on the same floor line in every frame. Keep the poses.
- **Frames touch, or there are extra things:**
  > Keep exactly 8 frames in a 4 × 2 grid with empty space between them. Remove all text, labels, sparkles, motion lines, shadows and anything else.
- **Wrong number of frames, or the wrong layout:**
  > Redraw it as exactly 8 frames, 4 columns and 2 rows, one character in each, in the order I listed. Keep the look and the poses.
- **The picture is square or tall:**
  > Make the picture wide landscape, 1536 × 1024, with the 8 frames in a 4 × 2 grid. Keep everything else the same.

## What happens next

1. Save the sheets with the names on the cards: Swappy's 8 in art/swappy/, the gorilla's 3 in art/gorilla/, and the 2 title pictures in art/ui/ (all in the game folder).
2. Tell Claude Code in VS Code that they're there.
3. Claude cuts each sheet into its 8 frames and lines them up: Swappy on the tip of his tail, the gorilla on his feet.
4. Claude re-measures where his hands, the bar, the crown and his face are in each frame, so the bar's number, the crown and the vine land in the right place.
5. Swappy and the gorilla go into the game in place of Zippy and Grumble, and the old pictures of Zippy and Grumble are removed.
