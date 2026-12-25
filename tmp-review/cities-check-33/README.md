# City look, check 33

Build `de7f30739`. MacBook M3 Pro (12 cores), headless, muted, 1400x788, real graphics chip, first visit: a fresh page for every flight, started about 10 s or more after it was ready. No repo file changed.

| Question | Answer |
|---|---|
| Town ready before landing? | Yes, in all 9 flights: visible 1.1 to 3.8 s before |
| Paris work, new against `1ba3c97a2` | 1.4, 3.0, 2.5 s against 5.6, 4.8 s |
| Stops | Not better. Longest per flight 90-228 ms; most fall after the town is shown |
| Page errors | None. Only the known "far roof" note in Florence and one 404 |
| Astra | 80 for 13 towns, with a **stricter question**, not comparable with 95 |

## Flights

Seconds after the click. "Heights": the ground's heights are in and the work can start. "Work": from there until every share is back. "Built": the group exists. Memory: highest page process, looked at every 0.7 s. "Idle": spare processor just before the start; it jumps, the Mac was in normal use.

| Flight | Idle | Heights | Work | Built | Visible | Landing | Memory |
|---|---|---|---|---|---|---|---|
| Paris Chrome 1 | 38 % | 0.92 | 1.42 | 2.89 | 3.23, z15.1 | 7.04 | 1.9 GB |
| Paris Chrome 2 | 71 % | 1.27 | 2.96 | 5.36 | 5.88, z18.8 | 7.07 | 1.5 GB |
| Paris Chrome 3 | 78 % | 1.38 | 2.54 | 4.73 | 5.19, z18.4 | 7.07 | 1.7 GB |
| Paris Brave 1 | 83 % | 0.92 | 1.91 | 3.36 | 3.80, z16.5 | 7.07 | 1.7 GB |
| Paris Brave 2 | 81 % | 0.94 | 2.30 | 3.93 | 4.39, z17.4 | 7.07 | 1.7 GB |
| Florence 1 | 56 % | 1.13 | 2.77 | 4.58 | 4.80, z17.7 | 7.06 | 1.8 GB |
| Florence 2 | 60 % | 1.14 | 2.25 | 4.04 | 4.29, z17.0 | 7.07 | 1.9 GB |
| Venice 1 | 82 % | 2.37 | 2.13 | 5.65 | 5.95, z19.0 | 7.09 | 1.5 GB |
| Venice 2 | 77 % | 1.21 | 1.66 | 3.48 | 3.92, z16.7 | 7.10 | 1.7 GB |
| **Old** Paris 1 | 79 % | 1.25 | 5.59 | 7.53 | 7.87, after landing | 7.15 | 1.3 GB |
| **Old** Paris 2 | 68 % | 0.60 | 4.79 | 6.18 | 6.62, z19.1 | 7.10 | 1.6 GB |

The old and new Paris flights in Chrome took turns within the same minutes (new, old, new, old, new).

**Workers:** Chrome reports 12 cores, so five share the town. **Brave reported 7** on the same Mac, so only three did. Brave gives made-up core counts to protect privacy. It still worked well.

### Stops of 50 ms and more, by moment

| Flight | Before the work | During the work | Building the group | After it is built |
|---|---|---|---|---|
| Paris Chrome 1 | | 74 | | 130 (z14.9), 73, 92, 64, 97, 53 |
| Paris Chrome 2 | 83 | 105, **228 (z12.0)**, 57 | 50, 58, 61 | 53, 174 (z18.7), 87, 92, 50 |
| Paris Chrome 3 | 77 | 86, 85 | | 155 (z18.2), 74, 57, 84, 87, 77 |
| Paris Brave 1 | 82 | | | 146 (z16.1), 69, 60, 65, 87, 86, 79, 82, 59 |
| Paris Brave 2 | 55 | 75, 52 | | 147 (z17.2), 67, 75, 52, 142 (z18.2), 52 |
| Florence 1 | 56 | 50, 131 (z11.3), 58, 69, 57, 60 | 61, 50, 54 | 53, 62, 50, 70 |
| Florence 2 | 65 | | 57, 53, 58 | 90 (z17.0) |
| Venice 1 | 117 | 123 (z14.4), 71, 100, 105, 66, 57, 92, 70 | 68, 58 | 92, 58, 72 |
| Venice 2 | 98 | 61, 78 | | 93, 82, 137 (z16.7), 96, 69, 51, 61, 54, 58, 60 |
| Old Paris 1 | 173 | 64 | 63 | landed; then 143 and 62 |
| Old Paris 2 | 112 | 87 | 60 | 150, 57 |

1. **The big one comes right after the town is built, every time in Paris** (130-174 ms), old and new, in both browsers. That is the first sending and drawing, not the working out. The packing in fours did not take it away.
2. **More stops while the workers work** than with one worker. A likely cause, not proven: `askShares` calls `askTown` once per worker, and each call copies all height tiles again, five times about 20 MB on the main thread. Copy them once into a `SharedArrayBuffer` where allowed, or let one worker hand them on, or send each worker only the tiles its houses need.
3. To soften 1: show the tiles that are already sent, nearest first, instead of the whole town in one frame.

## Astra

One picture per chat, nothing told about changes. This time she had to name three faults, not one. As a control I gave her four **earlier** pictures with the same new question:

| Town | Earlier picture, old question | Earlier picture, new question | Round 33, new question |
|---|---|---|---|
| Alexandria | 7 | 6 | 6 |
| Carthage | 8 | 7 | 6 |
| Florence | 8 | 7 | 6 |
| Venice | 8 | 7 | 6 |

So about one point of the drop is the question. Another point in three towns may be the new, busier squares or chance; one mark each cannot tell. (Florence and Venice "old question" marks are from check 31, the earlier pictures from check 32.)

| Town | Mark | Three things, biggest first (percent from the left / top) |
|---|---|---|
| Alexandria | 6 | lighthouse windows alike 52/42; sea stripes 78/39; street figures muddy 51/61 |
| Babylon | 6 | tower blocks 70/42 (really at about 45/20); palms alike 82/35; figures too sharp 55/65 |
| Baghdad | 7 | wall brick bands 50/28; market figures unclear 62/72; bridge arches and rails 62/53 |
| Cairo | 6 | street and people blur 55/48; roofs and parapets even 78/58; towers and domes too clean 48/31 |
| Carthage | 6 | harbour sheds 55/34; people, animals, carts stiff 60/78; buildings in neat bands 48/42 |
| Constantinople | 7 | roof tiles 8/55; figures alike and grown together 52/58; masonry too clean 78/42 |
| Cordoba | 6 | mosque arches 35/42; roof tiles 55/68; tower blocks 64/49 |
| Florence | 6 | tiles, paving, masonry 15-88/42-88; windows 5-96/28-76; stalls, carts, figures stiff 28-94/66-96 |
| Hormuz | 6 | crowd alike 62/52; windows and rooflines 78/36; sails alike 35/43 |
| Isfahan | 6 | trees alike 72/30; stiff people 58/67; palace windows 87/17 |
| Paris | 6 | paving 55-85/60-95; windows and roofs 65-98/15-60; people alike 35-85/45-82 |
| Rome | 6 | roof tiles 20/23; stiff walkers 62/51; Colosseum arches 69/14 |
| Venice | 6 | windows, chimneys, tiles 75/40; bridge beams tangle 48/43; water strokes 45/70 |

**People are now named in ten of the 13 towns.** Close up: muddy limbs, straight legs, no gesture. Fewer figures with clearer outlines would do more than extra ones.

## My own look

All 13 land and stand still. No black parts, no missing houses seen, no animals in walls, nothing floating.

| Where | What |
|---|---|
| Alexandria 19/97 | **The stall and a woman at it are cut off by the lower edge**; the rule for that missed this one |
| Isfahan 21/58 | Two people stand exactly behind a tent's point and seem to stand on it |
| Baghdad 76/87 | A sliver of a person sticks out from behind the house corner |
| Florence 11/93 | A lone woman without any ink line, reads as a post |
| Florence 8/5-45 | The tower still leans at pitch 80, and is large |
| Constantinople 37/85 | Many people and a stall grown into one clump |
| Carthage | Empty wooden stands beside the full stalls, each with a brown ring |
| Paris 0/81 | A person half cut by the left edge |

Good: the carts and donkeys sit well on the ground with the right size and shadow. Paris is no longer empty in front. The striped tents make Isfahan lively.
