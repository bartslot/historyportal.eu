# The people in the streets

Four light bodies walk, talk, haggle, call out and wait in every town: a man in a short tunic, a man in a long robe, a woman in a gown and a
woman under one great cloth. What they wear on top (turban, cap, tall cap, hood, veil, mantle, beard, hair) and their colours
come from one list per town.

| Step | File |
|---|---|
| Bodies: MakeHuman (CC0), three walks and thirteen ways to stand, sit and lean from the CMU motion capture library (free for all uses; the clips are named in `WALKS` and `STANDS`), clothes laid round them by code | `scripts/city/crowd/build_people.py` -> `public/map-cities/people/` |
| Pack horses, mules and camels, carts, market stalls: the walking horse and camel of the voyage map with fewer corners, a cart and a stall laid out by code; in the same file as the bodies, so they cost no draw call more | `scripts/city/crowd/build_beasts.py`, called by `build_people.py` |
| Where they go: rounds along the streets, clear of walls, trees and water; walkers mostly in twos and threes, few alone, with open road between; knots of two to five that talk, sellers at a wall with their buyers, some who wait; busy corners and empty stretches; stalls in rows with who sells and who buys, animals that wait, animals and carts behind their driver (`MARKET`: how many of each, per town) | `scripts/city/walks.py <city>` -> `public/map-cities/<city>/walks.json` |
| What they wear | `resources/js/timemap/city/dress.js` |
| Drawing them | `resources/js/timemap/city/people.js` |
| The crowd on the seats of the Circus Maximus, up to 22,000 drawn figures (it held far more), the first rows in white for the senators | `resources/js/timemap/city/spectators.js` |

For a new town: add its list to `dress.js`, run `python3 scripts/city/walks.py <city>`. Run it again whenever the plan changes.
Rome is too wide for one sheet: `walks.py` `PARTS` gives it people round the Colosseum and where the Via Appia's view looks.
The two builders need `pip install meshoptimizer numpy scipy shapely pillow`.

About 700 people walk and 300 stand in a town (more in Isfahan, for its great square), more of them round its views. On open ground they stand in clumps, with empty ground between. Where a view opens, at most six stand together, and no stall, cart or waiting animal is right before or behind an awning or a market roof. The front of every picture has its stalls and its people (one to some 20 square metres of ground one sees, forty at the most), with a sale in the middle of a square. Where boats lie on the sand (`dry` ships) somebody works at them, a family looks on and carriers go by; what they do there is our choice. That is what the streets can show, not a count
of the people who lived there.

## Animals, carts and stalls: what is sure and what is our choice

The numbers per town are our choice everywhere, and so are the goods. The rest, to be checked before a lesson says it aloud:

- **Rome**: carts were kept out of the city by day, except those of builders and a few others, so only one or two go; mules and horses carry the rest.
- **Venice**: no animals and no carts: goods go by boat and on foot.
- **Cairo, Baghdad, Isfahan**: camels and mules carry, no carts. Isfahan's great square had its tents and stalls.
- **Hormuz**: horses, because the town shipped them to India.
- **Paris, Florence, Constantinople, Carthage, Alexandria**: horse carts on the wide streets, mules elsewhere (our choice).
- **Córdoba, Babylon**: mules stand for the donkeys of the time; we have no donkey.
- The camel is one model for all towns; its load hides that it has the long hair of a colder land.
- **Patterns in the cloth**: two stripes from the shoulders down on Roman tunics (clavi) are sure. Borders, rings and stripes elsewhere are our choice.

## What lies on the stalls

A stall sells one of four things: fruit in crates, bread, pots or rolls of cloth. Which of them a town has is our choice (`TRADE` in
`dress.js`). No stall is quite like the next: narrow or wide, leaning, its cloth sloping, slack or over a ridge like a tent, or none at all, and a few sell from a mat on the ground. Of stalls near each other no two have the same cloth and goods, if it can be helped.
Which of these a town has is `FORM` in `dress.js`: tents in Isfahan's square are sure, the rest is our choice.
In the start views of Baghdad and Hormuz the stalls stand in rows along a lane (`LANES` in `walks.py`); evenly spread over an open square they looked stamped.

Read on 24 December 2026. A crate is a colour with many small things drawn in it, so it says "fruit", not one sort. No aubergines in
Rome, and no peppers, tomatoes or maize anywhere. That something was eaten does not say it lay on a stall in the street: that is
our choice, except where the source names a shop or a street cry.

| Town | Sure | Our choice |
|---|---|---|
| Rome | Figs, grapes, pomegranates, apples, pears, quinces ([Wikipedia](https://en.wikipedia.org/wiki/Food_in_ancient_Rome)) | Bread |
| Paris | Cried in the streets in the 13th century: apples, pears, onions, turnips, greens, bread ([Paris Food History](https://parisfoodhistory.blogspot.com/2018/01/what-cries-of-paris-tell-us-about.html)) | That it was the same in 1380 |
| Córdoba | Figs, grapes, pomegranates, melons, quinces, peaches in the Calendar of Córdoba, 10th century ([Filaha](https://filaha.org/calendar_of_cordoba_english_translation_revised%20_arib.html)) | |
| Cairo | Apples, quinces and pears from the Levant, sour oranges ([Rawi](https://rawi-publishing.com/articles/medieval_cairo_food)) | Dates, greens. No source found for figs, grapes or pomegranates here, so none are named |
| Alexandria | Dates most of all; figs, pomegranates, apples less ([Rawi](https://rawi-publishing.com/articles/graeco-roman?lang=en), for Egypt) | |
| Baghdad | A tale's fruit shop: apples, quinces, peaches, limes, oranges ([ckbk](https://app.ckbk.com/reference/deli98836f03s001ss012e002/grocery-shopping-in-medieval-baghdad)); it is later than the year 800 | Dates |
| Babylon | Dates, pomegranates, figs, onions ([Facts and Details](https://factsanddetails.com/world/cat56/sub363/item1521.html), for Mesopotamia) | Greens |
| Isfahan | Melons of many sorts, grapes, dates, pomegranates, in Chardin's words ([Iranica](https://www.iranicaonline.org/articles/fruit-)) | Apricots |
| Florence | Figs, pears, apples, peaches, onions, cabbages, from a list of 1305 ([Lochac](https://aneala.lochac.sca.org/arts/food-and-drink/food-in-15th-century-florence)) | That it was the same in 1480 |
| Carthage | Vine and pomegranate on the Tunisian coast early on ([Springer](https://link.springer.com/content/pdf/10.1007/s00334-023-00980-8.pdf)) | Figs, bread |
| Constantinople, Venice, Hormuz | No source with the sorts of fruit found. Hormuz had bread, fish and meat in plenty and no trees ([Yule's Cathay](https://dsr.nii.ac.jp/toyobunko/III-2-F-b-2/V-1/page/0330.html.en)) | All of it |

## What the dress is based on

Read on 23 December 2026. "Sure" is said by the source. "Our choice" is a guess that fits, and should be checked before a
lesson says it aloud. The shares (how many men in turbans, how many women in a great cloth) are our choice everywhere.

| Town | Sure | Our choice |
|---|---|---|
| Rome 210 | Belted tunics to the knee, short sleeves; the toga avoided by most working citizens; women in tunics to the ankle or foot, the great shawl (palla) over them, veiled outdoors; undyed white wool preferred, dyed cloth common ([Wikipedia](https://en.wikipedia.org/wiki/Clothing_in_ancient_Rome)) | No togas; a few men in a long white tunic with a cloak, some in a hooded one; beards as in the emperors' portraits of these years |
| Constantinople 565 | - (the page we wanted did not load) | Tunics to the knee with leggings, a cloak on the shoulder, women in long dresses with a veil. This follows the common picture of the time |
| Córdoba 1000 | A white under-tunic with a robe over it, a turban over a cap for formal wear, mantles and veils for women, veiling was a choice ([Hearthglow](https://hearthglow.atlantia.sca.org/?p=1767), a re-enactment site) | Many men bareheaded or in a cap |
| Paris 1380 | Workers' tunics to the knee or calf, women to the ankle, hoods; townsmen wear the chaperon ([FIT](https://fashionhistory.fitnyc.edu/1350-1399/)) | The colours |
| Alexandria 100 | Tunics, mostly bleached linen, purple-like stripes; wool in many colours; Greek drapes ([Rawi](https://rawi-publishing.com/articles/ptolemaic_fashion)) | No stripes on the tunics yet |
| Cairo 1340 | Shirt, wide trousers, a long wide-sleeved cloak for men of every rank, linen and cotton, women in a wrap outdoors ([Daily life, Mamluk](https://www.ancient-history-sites.com/mamluk/daily-life/clothing/)). A rule of 1301 set blue turbans for Christian men and yellow for Jewish men | Turbans are drawn white. The rule of 1301 is not shown: it needs a lesson's words beside it |
| Carthage -150 | - | Long loose robes without a belt and few cloaks, as Roman comedy mocks them; caps and beards. Weakest of the list |
| Baghdad 800 | Workers' tunics to the knee, wool; black robes for officials at court ([Abbasid studies](https://www.abbasidstudies.org/abbasids/clothing/)) | Turbans and tall caps in the street, women in a great cloth |
| Babylon -570 | A linen tunic to the feet, a wool one over it, a white mantle, long hair under a cap (Herodotus 1.195, a century later) | Women's dress |
| Isfahan 1650 | Fitted robe with a flaring skirt to the calf, bright broad sashes, turbans first white and later coloured ([Iranica](https://www.iranicaonline.org/articles/clothing-x/)). The white cloth for women is given there for the century before | The skirt ends at the knee on our body |
| Venice 1500 | Long dark robes for citizens and nobles (the source speaks of the later 1500s, [Daily life, Venice](https://www.ancient-history-sites.com/venetian/daily-life/clothing/)) | Only some of the robes are drawn dark, so that a crowd does not turn black: the rest is red, blue and plum. Red and black caps, bright hose for boatmen |
| Florence 1480 | Red wool gowns and red caps for leading citizens, brown doublets, hose, women's gowns in red, green and lavender, linen caps and veils ([FIT](https://fashionhistory.fitnyc.edu/1480-1489/)) | - |
| Hormuz 1500 | Very white, long, fine cotton shirts, with silk or scarlet wound round the waist (Duarte Barbosa, [Gutenberg 38253](https://www.gutenberg.org/files/38253/38253-h/38253-h.htm)) | Turbans, women's dress |

One in six of the men in a short tunic has a sack over the shoulder, in every town; Rome's and Alexandria's felt caps, hoods and baskets are a share we chose, so that a street is not all bare heads.

The strip right under the lower edge of every opening picture stays empty (`edge_strip` in `scripts/city/walks.py`): somebody there would be a head without a body. The edge is worked out over the town's own hills, so run the script again when a view moves.

Beyond the light bodies people are flat drawn figures. Those are drawn by the joints of their own body in the same moment (`JOINTS` in `build_people.py`, `FLAT_VERT` in `people.js`), seen from where the class is, with their own mantle, hood, basket, sack and stripes. So nobody changes pose where the one turns into the other. A new clip or body needs no change to them.

Who wears what where: every wash of a list in `dress.js` has its turn before one comes back, each a little lighter or warmer than the last, and `peopleOf` gives each person, out of ten looks, the one least like the people within 12 m or so. The women under one great cloth (Cairo, Baghdad, Isfahan, Hormuz, Córdoba) have a second cloth over the head at times and a coloured gown where the cloth falls open; those gowns and the coloured cloths are our choice, no source was found for them.

`walks.py` still gives six ways to stand; `people.js` (`INSTEAD`) puts one of the four others in their place now and then, and turns everybody who stands a little at the waist. `people.bin` is gzipped by the script and holds steps from frame to frame, not places (`folded`, read by `placesOf`), so it is some 2.5 MB with sixteen clips, the most the code of a person has room for. The last three (`WHEN`) come from `walks.py` itself and are never put in another's place: two sit on a block of wood, which is folded away inside whoever stands, and one leans on both hands, the sellers behind their counter. The skirt of who sits lies over the thighs (`waist` in `fall`).

On top of the captured movement everybody who stands has the weight on one leg, that hip out, that shoulder lower and the head the other way (`stance` in `people.js`). Hormuz: the coloured cloths over the white shirts are our choice, so that the men can be told apart; Barbosa names the shirts and the sashes only.

Where a view opens, two knots keep `APART` metres of empty ground between them (`walks.py`): evenly spread, a crowd reads as a pattern. Heads are lifted (`looking_up` in `build_people.py`; only who stoops still looks down), because the class sees everybody from above and a bent head has no face. Long coats and cloaks fall out to one side (`aslant`). The paving beside a quay is drawn nearer the eye than it lies; `overAt` in `people.js` brings people as much nearer, or it covers their feet.

## Coming into sight

Nobody pops up or away (`goOver` in people.js). Who comes near enough, goes too far, or turns from a flat figure into a light or a full
body does so over 0.8 s: each pixel is either the old or the new. Once shown, somebody stays about 7 percent past the distance where they
came in. Outside the picture people come and go at once, and so they do for whoever asked their device for less movement.
