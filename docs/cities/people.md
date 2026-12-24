# The people in the streets

Four light bodies walk, talk, haggle, call out and wait in every town: a man in a short tunic, a man in a long robe, a woman in a gown and a
woman under one great cloth. What they wear on top (turban, cap, tall cap, hood, veil, mantle, beard, hair) and their colours
come from one list per town.

| Step | File |
|---|---|
| Bodies: MakeHuman (CC0), two walks and five ways to stand from the CMU motion capture library (free for all uses; the clips are named in `WALKS` and `STANDS`), clothes laid round them by code | `scripts/city/crowd/build_people.py` -> `public/map-cities/people/` |
| Where they go: rounds along the streets, clear of walls, trees and water; walkers alone, in twos and threes with open road between; knots of two to five that talk, sellers at a wall with their buyers, some who wait; busy corners and empty stretches | `scripts/city/walks.py <city>` -> `public/map-cities/<city>/walks.json` |
| What they wear | `resources/js/timemap/city/dress.js` |
| Drawing them | `resources/js/timemap/city/people.js` |
| The crowd on the seats of the Circus Maximus, up to 22,000 drawn figures (it held far more), the first rows in white for the senators | `resources/js/timemap/city/spectators.js` |

For a new town: add its list to `dress.js`, run `python3 scripts/city/walks.py <city>`. Run it again whenever the plan changes.
Rome is too wide for one sheet: `walks.py` `PARTS` gives it people round the Colosseum and where the Via Appia's view looks.
The two builders need `pip install meshoptimizer numpy scipy shapely pillow`.

About 700 people walk and 300 stand in a town (twice as many in Isfahan, for its great square), more of them round its views. That is what the streets can show, not a count
of the people who lived there.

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
| Venice 1500 | Long dark robes for citizens and nobles (the source speaks of the later 1500s, [Daily life, Venice](https://www.ancient-history-sites.com/venetian/daily-life/clothing/)) | Red and black caps, bright hose for boatmen |
| Florence 1480 | Red wool gowns and red caps for leading citizens, brown doublets, hose, women's gowns in red, green and lavender, linen caps and veils ([FIT](https://fashionhistory.fitnyc.edu/1480-1489/)) | - |
| Hormuz 1500 | Very white, long, fine cotton shirts, with silk or scarlet wound round the waist (Duarte Barbosa, [Gutenberg 38253](https://www.gutenberg.org/files/38253/38253-h/38253-h.htm)) | Turbans, women's dress |
