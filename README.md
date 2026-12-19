# Hand RPG – Situation Builder

A prototype of a held-in-hand story card game with square cards. Each card has a situation on
one side, and on the other side four edges: one named Ally, Enemy, Object and Place.

Equipment is a second deck of square, double-sided cards held in the right hand, beside the
situation stack, fanned in one row in role order, Main to Guard, so each card's upright left half shows. Like Dragons of
Etchingstone, each side has two halves, one level each, here a left and a right half (the right
one upside down): side A has levels 1 and 2, side B has 4 and 3. The upright left half is the
item's level: what it adds
to each approach, and its guard. Going up: turn it round (1→2), flip it over (2→3), turn it
round (3→4). Soaking damage goes back down the same way; a card soaking at level 1 is lost.

The stack sits in your left hand. The front card is the situation. The four cards under it are
fanned upward so only their top edges show, each turned so the four edges are one of each type.
The situation's coloured role blocks then read as those names.

**New run** deals the cast for you: one Ally, Enemy, Object and Place. The Place always sits at
the back of the fan, the top card, so it is easy to swap. **Next situation** keeps the Ally,
Enemy and Object, and brings a new situation in a new Place: the old situation and Place card go
to the bottom, and the next card goes to the back of the fan, turned to show a Place. You can still turn a
fanned card from its corners.

## Running it

Plain HTML and JavaScript, no build step:

```
python tools/serve.py
```

Then go to http://localhost:5175. The page reloads itself when a file changes. Add `?seed=7`
to replay a particular shuffle.

### On a phone, as an app

Open https://ikarisfallen.github.io/hand-rpg/ and add it to your home screen: in Chrome on
Android, menu ⋮ → **Add to Home screen** (or **Install app**); in Safari on iPhone, Share →
**Add to Home Screen**. Started from the home screen it opens full screen with no address bar,
and it plays offline (`manifest.webmanifest`, `sw.js`, `icons/`). When you're online it picks up
the latest version each time it loads.

## A story in acts

Every situation card is marked **Act I**, **Act II** or **Act III**. A game is one story: an Act I,
then an Act II, then an Act III, so a typical game is three situations. For a longer story, play
two or three Act IIs (the setting under the buttons applies to the next run). You move on to the
next situation only after you succeed; succeed at Act III and you win.

**Score.** When you win, your score is twice the levels of the equipment cards you still hold;
leftover upgrade points count for nothing, so spend the last reward too. Cards at Level 3, 3, 2
and 1 score 2 × (3 + 3 + 2 + 1) = 18. In the simulator a winning score is usually 18–22.

## Resolving a situation

1. The cast is already set (turn the fan from its corners if you want a different one).
2. Order your right hand by dragging the cards. Left to right, they are your **Main** (does the work), **Match**
   (if its approach is the one printed by the Main's boosted value, the Main scores that boosted value), **Boost** (adds to the
   approach or to initiative) and **Guard** (held back from the attempt; it soaks 1 more damage).
   You keep the same four cards all game. If one is lost, the roles fill from the left: with
   three cards you have Main, Match and Boost; with two, Main and Match; with one, just Main.
3. Attempt. You don't pick an approach: each equipment card prints one, and you use the Main's.
   It scores the Main's value (+ match bonus) and the Boost, plus 1 for each of the two
   elements the situation marks + whose + corner is the Main's approach (that corner lights up gold on the card). Each escalation names
   one of the other two elements with a −: while that escalation is active, 2 comes off if that
   element's − corner is the Main's approach. No other corners count.
4. Every attempt pays the upgrade points printed on the situation card (⬆️ 2), win or lose.
   Going up a level costs the level the card is at: 1→2 costs 1, 2→3 costs 2, 3→4 costs 3.
   Spend them at once; points you can't spend are lost. Each card prints its level as "Level N".
   - **Success:** the situation is resolved. Move on to the next one.
   - **First failure:** after upgrading, choose one escalation, left or right, to activate. Try again.
   - **Second failure:** after upgrading, the other escalation goes on too. Try again.
   - **Failure with both active:** the game is lost.
5. Hits. Each situation prints its 💥 damage beside its ⏱️ pace; every hit deals that much.
   - **Early hit:** if your initiative (the Main's, plus the Boost if you put it there) is below
     the pace, they act first: one hit before the result, even if you succeed.
   - **Late hit:** when you fail, the escalation you activate hits once more.
   Damage turns your equipment down: click any card to soak its 🛡 and turn it down a
   level, as many as it takes. The **Guard** soaks the 🛡 value in brackets, 1 more than the
   normal one. A card that soaks at level 1
   is lost for the rest of the game. There are no wounds: with damage left and no cards left,
   the game is lost.

6. Your equipment carries over from situation to situation as it is, upgraded or worn: the
   four cards you are dealt at the start are the ones you have all game.

## Card sets

Under the buttons, **Card sets** picks which sets to play: Original, Lord of the Rings, Marvel,
or any mix. Each set has its own 20 situations (5 Act I, 10 Act II, 5 Act III), names and 10
equipment cards. In the themed sets equipment is anything you can bring to bear: gear, spells
or superpowers (a Woodland Bow, Wizard's Fire, Spider-Sense). In a mix the cards are shuffled
together, so Gandalf may face Doctor Doom at Hell's Kitchen. Your choice is remembered.

The themed sets copy the Original set's numbers act for act, and each themed equipment card
shares the numbers of one Original item, so every set and every mix plays at the same balance.
A hand never holds two versions of the same item (say Longsword and Elven Blade).

## Balance

`node tools/sim.js [games]` plays thousands of three-act games with a player who picks the best
order each attempt, and prints how many get through each act. The difficulties are tuned so about
90% get through Act I, 70% through Act II and 50% win. Most situations are difficulty 5 in Act I,
6 in Act II and 6–7 in Act III; a few in each act are one harder. For a set or a mix, add `'{"sets":["lotr","marvel"]}'`. Pass a JSON string as the second
argument to try other numbers, e.g. `node tools/sim.js 20000 '{"diff":[0,1,0]}'` (see the top
of the file).

## Keeping track without markers

Everything a game needs to remember is in how the cards are turned and ordered, so you can fold
both hands up and pick up later:

- The four cards under the situation are the cast; how each is turned shows which element it is.
- Each equipment card's upright left half is its level.
- The card under the situation is the **escalation tracker**. Every situation side has a row of black
  triangles along each outer edge: none, the left half, both halves, or the right half. Tuck it behind the
  situation, slid down just enough that one edge's triangles peek out under the two escalations. Turn it a
  turn so the triangles sit under whichever escalations are active: none, left, right, or both.

## What's where

- `cards.js`: types, colours, icons and approaches, the Original card set (names, situations,
  difficulties, escalations), and `buildCards`, which prints the cards of the sets in play.
- `sets/`: the other card sets, Lord of the Rings and Marvel, each with its own equipment.
- `equipment.js`: the Original equipment, its rule values (start level, hand size, Guard bonus,
  upgrade costs), and `gearFor` / `dealGear` for the sets in play.
- `art.js`, `art-people.js`: a flat vector picture for every element, drawn in code in the
  style of card-rpg (its portraits, plus beasts, objects and places). Each shows in its band
  beside the name. `tools/art-gallery.html` shows them all. The middle of the element side
  names only the card's set and act, so you can pick a situation without seeing it.
- `builder.js`: the stack, the fan, the equipment, scoring approaches, guarding and upgrading.
- `style.css`, `index.html`: the page.
