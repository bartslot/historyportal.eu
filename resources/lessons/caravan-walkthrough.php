<?php

declare(strict_types=1);

/**
 * How to play the caravan game (paper prototype v5, Tana to Almaliq, 1341): two example teams play
 * the road on the map while Grandfather Joe explains the rules. Built into the wizard lesson with
 * `php artisan lessons:compose caravan-walkthrough --lesson=185 --no-publish`.
 *
 * Icons: resources/icons/line-art/Silk Road/Caravan (castle = city). There is no horse icon yet.
 * Coordinates are the real places; stop counts follow the paper board (4 steppe stops, boats to
 * Saraichuk, 5 desert stops to Urgench, 4 to Otrar, 4 mountain stops).
 */
$wps = 2.5;   // Grandfather Joe, ElevenLabs at speed 1.0: about 2.5 spoken words a second

// When a phrase is spoken, in ms from the scene's start: icons pop on the word that names them.
$at = function (string $script, string $phrase) use ($wps): int {
    $pos = strpos($script, $phrase);
    if ($pos === false) {
        throw new InvalidArgumentException("caravan-walkthrough: '{$phrase}' is not in its script.");
    }

    return (int) round(str_word_count(substr($script, 0, $pos)) / $wps * 1000);
};

$CITY = '#fbbf24';
$ANIMAL = '#fdf3dc';
$icon = fn (string $file, array $at, string $tint, array $extra = []): array => $extra + [
    'asset' => 'line-art/Silk Road/Caravan/'.$file, 'kind' => 'figure',
    'anchor' => 'map', 'lng' => $at[0], 'lat' => $at[1],
    'height' => 10, 'tint' => $tint,
];
$castle = fn (array $at, array $extra = []): array => $icon('np_castle_55045_000000', $at, $CITY, ['height' => 9] + $extra);
$ox = fn (array $at, array $extra = []): array => $icon('np_ox_8209293_000000', $at, $ANIMAL, $extra);
$camel = fn (array $at, array $extra = []): array => $icon('np_camel_5503713_000000', $at, $ANIMAL, $extra);
$donkey = fn (array $at, array $extra = []): array => $icon('np_donkey_5931662_000000', $at, $ANIMAL, $extra);
$bridge = fn (array $at, array $extra = []): array => $icon('np_highway-bridge_6909503_000000', $at, $ANIMAL, $extra);
// The player's anim_delay is in seconds (scene/animations.js playEntrance); timings here are ms.
$pop = fn (int $ms, array $more = []): array => ['anim' => 'pop', 'anim_delay' => round($ms / 1000, 2)] + $more;

// A frosted card on the screen (TextOverlayLayer); the narration says it too.
$box = fn (string $id, string $text, float $x, float $y, float $w = 30, array $extra = []): array => $extra + [
    'id' => $id, 'text' => $text, 'x' => $x, 'y' => $y, 'w' => $w,
    'font' => 'sans', 'size' => 'md', 'bg' => 'glass', 'bgOpacity' => 0.6, 'anchor' => 'screen',
];

// The places, [lng, lat].
$P = [
    'tana' => [39.42, 47.11], 'astrakhan' => [48.03, 46.35], 'saray' => [47.40, 47.15],
    'saraichuk' => [51.73, 47.47], 'urgench' => [59.16, 42.33], 'otrar' => [68.30, 42.85],
    'almaliq' => [80.85, 44.05],
    'q1' => [41.6, 46.95], 'village1' => [44.0, 46.65], 'volga' => [47.6, 46.45],
    'ural' => [52.1, 47.15], 'emba' => [53.9, 46.3], 'q2' => [55.5, 45.2], 'dunes' => [56.4, 44.4],
    'well' => [57.3, 43.9], 'q4' => [71.5, 42.9], 'village3' => [74.6, 43.1], 'q5' => [77.5, 43.6],
];
// The road, leg by leg, as the board draws it.
$STEPPE = ['tana', 'q1', 'village1', 'volga', 'astrakhan'];
$RIVER = ['astrakhan', 'saray', 'saraichuk'];
$DESERT = ['saraichuk', 'ural', 'emba', 'q2', 'dunes', 'well', 'urgench'];
$ROAD = ['urgench', 'otrar'];
$MOUNTAINS = ['otrar', 'q4', 'village3', 'q5', 'almaliq'];
$ALL = array_values(array_unique([...$STEPPE, ...$RIVER, ...$DESERT, ...$ROAD, ...$MOUNTAINS]));
// The journey's waypoints: the whole road, the desert with its dunes and well.
$ROUTE = $ALL;
// Its legs: [depart, arrive, transport, from, to]. Days follow Pegolotti's handbook.
$LEGS = [
    ['1341-04-01', '1341-04-25', 'horse', 'tana', 'astrakhan'],
    ['1341-04-28', '1341-04-29', 'sea', 'astrakhan', 'saray'],
    ['1341-05-01', '1341-05-09', 'horse', 'saray', 'saraichuk'],
    ['1341-05-12', '1341-05-20', 'camel', 'saraichuk', 'q2'],
    ['1341-05-20', '1341-05-23', 'camel', 'q2', 'dunes'],
    ['1341-05-23', '1341-06-01', 'camel', 'dunes', 'urgench'],
    ['1341-06-10', '1341-07-18', 'camel', 'urgench', 'otrar'],
    ['1341-07-25', '1341-09-08', 'horse', 'otrar', 'almaliq'],
];
// Where each leg lands, as the journey names it on the map and in its date chip.
$landfall = fn (string $k): string => ['q2' => 'The desert'][$k] ?? ucfirst($k);
$label = fn (string $name, string $key): array => ['text' => $name, 'lng' => $P[$key][0], 'lat' => $P[$key][1]];
$cityLabels = fn (string ...$keys): array => array_map(fn ($k) => $label(ucfirst($k), $k), $keys);

$s = [];

$s['intro'] = 'In 1341 Özbeg, khan of the Golden Horde, died. A merchant from Florence, Francesco Pegolotti, wrote in his handbook that when a khan dies, the road east is unsafe until the next one is proclaimed. Your team is about to travel that road. You set out from Tana, a trading town on the Sea of Azov, and you have to reach Almaliq, in the mountains of Central Asia. There are seven cities on the way, with steppe, desert and mountains between them.';
$s['teams'] = 'Two teams will play the road first, so you can see how the game works. The Red team travels light and fast. The Blue team carries as much as it can. Both teams make mistakes on the way. Watch for them, because your team will face the same choices.';
$s['start'] = 'Every team starts at Tana with forty silver coins, five health points and no provisions. Provisions are your food. At the end you score your silver plus what your goods are worth in Almaliq, so you want to arrive with a heavy purse and a full bag.';
$s['rounds'] = 'The game is played in rounds. One round is the road from one city to the next. Every round starts in a city, where you shop. After that you choose how fast you travel and how much you eat, and you set off, one stop each turn, until you reach the next city and the next round begins.';
$s['animals'] = 'The first thing to buy is animals, and they decide most of the game. An ox-cart is cheap and carries seven goods. Oxen are slow, though, so they eat a lot of provisions, and a cart cannot climb into the mountains. Horses carry only four goods, but on the open steppe they need very little food. Camels carry six and do best in the desert. Donkeys carry five, and in the mountains they are the animal you want.';
$s['shop'] = 'The Red team bought horses for six silver. They paid four more for an interpreter, a dragoman who speaks the languages along the road. Eight provisions and three bales of cloth almost filled their small bag. The Blue team bought an ox-cart for two silver, and with the money they saved they bought fourteen provisions and five bales of linen.';
$s['turn'] = 'On your turn you move one stop and pay provisions for it. The colour of the dots on the board shows the land, and the table on your tracker shows what your animals eat there. On the steppe horses eat one provision a stop. Oxen eat three. The four stops to Astrakhan cost the Red team four provisions and the Blue team twelve.';
$s['event'] = 'Some stops have a question mark. When you land on one, you draw a card from the deck for that land, read it out and choose A, B or C. The Blue team drew Broken axle. They could repair it themselves for two provisions, pay a passing cart three silver, or leave a bale behind. They paid the three silver. A spare axle costs two silver at Tana, and with one on the cart this card does nothing.';
$s['interpreter'] = 'The Red team drew a card too: riders on the steppe wanted a gift. It cost three silver, or one if your interpreter does the talking. Red\'s interpreter talked. At Saray he would save them two silver again, and by then he had paid for himself.';
$s['rivers'] = 'Rivers have cards of their own. At the Volga you can pay the ferryman two silver, wait for a free cargo boat and lose two provisions, or swim your animals across and risk losing a bale. Villages are simpler. There you can buy provisions for two silver each, or sell any good for three.';
$s['city'] = 'In a city your health goes back to five, because there is an inn and a hot meal. You read the city card and choose A, B or C, and then the next round starts with shopping. Cities are where you change animals. You sell yours for half of what the city charges for them and buy the ones that suit the land ahead.';
$s['dials'] = 'Before you leave a city, you make two choices on your tracker. Pace first: travel fast and every stretch costs one provision less, but you lose a health point. Then rations: eat half and you pay half the provisions, but that costs a health point too. If your provisions or your health ever reach zero, you are caught.';
$s['caught'] = 'From Astrakhan both teams went up the river by boat. On a boat every animal eats one provision a stop, and raiders cannot reach you. At Saray the khan\'s official asked for a toll. The Blue team showed their pass instead of paying and rolled a five, so they were caught. Someone from the team stood up, walked to the teacher and came back with a pass card written in the Mongol script. They found the same letters on the guard\'s keypad and typed them in. A caught team goes free at the last city it passed, but it loses one good, and its provisions go to three and its health to two.';
$s['bridge'] = 'Just past Saraichuk the road crosses the Ural river. The traveller Ibn Battuta saw a bridge of boats here around 1333, and in the game you pay a toll to use it. East of the river the desert begins. The Red team sold their horses for three silver and bought camels for four. The Blue team wanted to keep their silver, so they kept the ox-cart.';
$s['raiders'] = 'Halfway across the desert the teacher, playing the scout, called out: raiders in the desert! Every team with a pawn in that land has to reach shelter straight away. Shelter is a city, a forest, dunes, rocks or a boat. How far you can run depends on your animals. Horses run two stops and camels one. Donkeys run one, unless you roll a one and they refuse to move. An ox-cart runs one, but on a one or a two it is too slow.';
$s['raid'] = 'The Red team\'s camels reached the dunes, and waiting out the raid cost them one provision. The Blue team rolled a two, so their cart was too slow. Out in the open they had to roll again. One to four means the raiders take half your silver and half your goods, and your driver does not survive. Five or six means they take everything and you are caught. Blue rolled a three. They lost half of what they had and crossed out their driver\'s name.';
$s['urgench'] = 'Pegolotti wrote that goods sell readily in Urgench. Linen that cost three silver at Tana sells for eight here. You can sell everything and travel light, or keep your goods for Almaliq, where most of them are worth more.';
$s['otrar'] = 'At Otrar the carts stay behind, because they cannot climb. Pegolotti says merchants loaded pack donkeys here. The Blue team left their cart for nothing and bought donkeys. The Red team sold their camels and did the same. In the mountains donkeys eat one provision a stop, and when snow covers the pass, they find the path.';
$s['almaliq'] = 'At Almaliq you sell what is left in your bag and count your silver, and that number is your score. Almaliq means the apple place. The Red team finished far ahead of the Blue team. Before the next game, each team tells the class one thing it would buy differently.';
$s['tips'] = 'Five tips before you play. Look at the land ahead before you shop. Count the stops to the next city and work out what your animals will eat before you buy provisions. Hire the interpreter at Tana; Pegolotti told merchants not to save money on a good one. Change animals in the cities, even at half price. And whenever the road is dangerous, know where the nearest shelter is.';

$allCities = ['tana', 'astrakhan', 'saray', 'saraichuk', 'urgench', 'otrar', 'almaliq'];
$castles = fn (array $keys, int $from, int $step = 350): array => array_map(
    fn ($k, $i) => $castle($P[$k], $pop($from + $i * $step)),
    $keys, array_keys($keys),
);
$redBlue = fn (string $red, string $blue): array => [
    $box('red', $red, 4, 50, 28, ['color' => '#fca5a5']),
    $box('blue', $blue, 68, 14, 28, ['color' => '#93c5fd']),
];

// A team's hearts and silver over the stage (resources/js/scene/TeamHud.js). Steps land on the word
// that says so. Silver left out = hearts only, for a scene that explains a health rule.
$hud = fn (string $script, ?int $health, ?int $silver, array $steps = []): array => array_filter([
    'health' => $health,
    'silver' => $silver,
    'steps' => array_map(fn (array $st) => ['at' => round($at($script, $st[0]) / 1000, 2)] + $st[1], $steps),
], fn ($v) => $v !== null && $v !== []);

// By chapter. The Red team's purse follows the boxes (Silver left 11) up to the interpreter; after
// that the script never says which boat, ferry or toll Red paid, so the purse stops there.
$HUD = [
    'What you start with' => $hud($s['start'], 5, 40),
    'Shopping at Tana' => $hud($s['shop'], 5, 40, [
        ['six silver', ['silver' => 34]], ['four more', ['silver' => 30]],
        ['Eight provisions', ['silver' => 22]], ['three bales of cloth', ['silver' => 11]],
    ]),
    'One stop each turn' => $hud($s['turn'], 5, 11),
    'The interpreter' => $hud($s['interpreter'], 5, 11, [['interpreter talked', ['silver' => 10]]]),
    'In a city' => $hud($s['city'], 3, null, [['goes back to five', ['health' => 5]]]),
    'Pace and rations' => $hud($s['dials'], 5, null, [
        ['but you lose a health point', ['health' => 4]], ['costs a health point too', ['health' => 3]],
        ['reach zero', ['health' => 0]],
    ]),
    'Caught at Saray' => $hud($s['caught'], 5, null, [['its health to two', ['health' => 2]]]),
];

$spec = [
    'key' => 'caravan-walkthrough',
    'title' => 'How to play the caravan game',
    // A part of the caravan lesson, opened from it by code: never in the lesson lists.
    'visibility' => 'unlisted',
    'details' => 'Two teams play the road from Tana to Almaliq in 1341, so your class knows the rules before its own first round.',
    'subject' => 'history',
    'language' => 'en',
    'grade_level' => '7',
    'avatar' => 'grandfather-joe',

    // The Red team's journey, played leg by leg by the travel scenes: the 3D horse, the galley up the
    // Volga, the camel across the desert (resources/js/timemap/transports.json). There is no ox or
    // donkey model yet, so the Blue team's cart and the mountain donkeys stay drawn icons, and the
    // last leg (donkeys, Otrar to Almaliq) is never played. Days follow Pegolotti's handbook.
    'game_config' => [
        'voyage' => 'caravan-1341',
        'voyage_map' => ['cities' => false, 'borders' => false, 'ship_scale' => 2.5, 'ocean_zoom' => 20],
        'voyage_def' => [
            'id' => 'caravan-1341',
            'name' => 'Tana to Almaliq',
            'years' => '1341',
            'year_start' => 1341,
            'year_end' => 1341,
            'show_from' => 1300,
            'show_to' => 1400,
            'label_at' => 0,
            'waypoints' => array_map(fn (string $k) => $P[$k], $ROUTE),
            'fleet' => [['name' => 'Red team', 'masts' => 2, 'flagship' => true]],
            'legs' => array_map(fn (array $l) => [
                'depart' => $l[0], 'arrive' => $l[1], 'transport' => $l[2],
                'wp' => [array_search($l[3], $ROUTE, true), array_search($l[4], $ROUTE, true)],
                'title' => $landfall($l[4]),
            ], $LEGS),
        ],
    ],

    'scenes' => [
        [
            'type' => 'map', 'chapter' => 'The road to Almaliq', 'location' => 'Tana to Almaliq', 'year' => 1341,
            'labels' => $cityLabels(...$allCities),
            'route' => $ALL,
            'script' => $s['intro'],
            'layers' => $castles($allCities, $at($s['intro'], 'seven cities')),
        ],
        [
            'type' => 'map', 'chapter' => 'Two teams', 'location' => 'Tana', 'year' => 1341,
            'labels' => $cityLabels('tana', 'astrakhan'),
            'route' => $STEPPE,
            'script' => $s['teams'],
            'layers' => [$castle($P['tana']), $castle($P['astrakhan'])],
            'extra_config' => ['texts' => $redBlue("Red team\nLight and fast", "Blue team\nCarries a lot")],
        ],
        [
            'type' => 'map', 'chapter' => 'What you start with', 'location' => 'Tana', 'year' => 1341,
            'labels' => $cityLabels('tana', 'astrakhan'),
            'route' => $STEPPE,
            'script' => $s['start'],
            'layers' => [$castle($P['tana'])],
            'extra_config' => ['texts' => [
                $box('start', "Every team starts with\n40 silver\n5 health\n0 provisions", 4, 48, 28),
                $box('score', "Score at Almaliq\nsilver + what your goods are worth", 64, 14, 32),
            ]],
        ],
        [
            'type' => 'map', 'chapter' => 'How a round works', 'location' => 'Tana to Astrakhan', 'year' => 1341,
            'labels' => $cityLabels('tana', 'astrakhan'),
            'route' => $STEPPE,
            'script' => $s['rounds'],
            'layers' => [$castle($P['tana']), $castle($P['astrakhan'], $pop($at($s['rounds'], 'until you reach')))],
            'extra_config' => ['texts' => [
                $box('round', "Shop in the city\nChoose your pace and rations\nTravel, one stop each turn", 4, 52, 30, ['list' => 'number']),
            ]],
        ],
        [
            'type' => 'map', 'chapter' => 'Four kinds of animals', 'location' => 'Tana to Almaliq', 'year' => 1341,
            'labels' => $cityLabels(...$allCities),
            'route' => $ALL,
            'script' => $s['animals'],
            'layers' => [
                ...$castles($allCities, 0, 0),
                $ox([44.0, 47.4], $pop($at($s['animals'], 'An ox-cart'), ['ambient' => 'bob'])),
                $camel([56.0, 44.8], $pop($at($s['animals'], 'Camels carry'), ['ambient' => 'bob'])),
                $donkey([75.5, 43.9], $pop($at($s['animals'], 'Donkeys carry'), ['ambient' => 'bob'])),
            ],
            'extra_config' => ['texts' => [
                $box('bag', "Bag slots\nHorses 4\nDonkeys 5\nCamels 6\nOx-cart 7", 74, 14, 22),
            ]],
        ],
        [
            'type' => 'predict', 'chapter' => 'Your turn: pick animals', 'location' => 'Tana', 'year' => 1341,
            'script' => 'The first stretch, from Tana to Astrakhan, is all steppe. Talk it over with your team. Which animals would you buy at Tana, and why?',
            'question' => 'Which animals would your team buy at Tana for the steppe, and why?',
            'outcome' => 'The Red team bought horses. The Blue team bought an ox-cart.',
            'debrief' => 'Why did horses cost the Red team less food on the steppe?',
            'mode' => 'paper', 'seconds' => 60,
            'rubric' => [
                'key_cause' => 'On the steppe horses eat 1 provision a stop and oxen eat 3, because oxen are slow.',
                'concepts' => ['horses eat less on the steppe', 'oxen are slow', 'provisions per stop', 'bag slots'],
                'misconceptions' => ['The biggest bag is always best.'],
            ],
        ],
        [
            'type' => 'map', 'chapter' => 'Shopping at Tana', 'location' => 'Tana', 'year' => 1341,
            'labels' => $cityLabels('tana', 'astrakhan'),
            'route' => $STEPPE,
            'script' => $s['shop'],
            'layers' => [$castle($P['tana']), $ox([41.0, 47.5], $pop($at($s['shop'], 'an ox-cart')))],
            'extra_config' => ['texts' => $redBlue(
                "Red team\nHorses 6\nInterpreter 4\n8 provisions 8\n3 cloth 11\nSilver left 11",
                "Blue team\nOx-cart 2\n14 provisions 14\n5 linen 15\nSilver left 9",
            )],
        ],
        [
            'type' => 'map', 'chapter' => 'One stop each turn', 'location' => 'The steppe', 'year' => 1341,
            'leg' => [0, 1, 24],
            'labels' => [...$cityLabels('tana', 'astrakhan'), $label('Village', 'village1'), $label('Volga ferry', 'volga')],
            'route' => $STEPPE,
            'script' => $s['turn'],
            // The Red team's horse rides the leg; the Blue team's slow ox-cart is still on the road.
            // (Timed pops do not wait on a journey scene, so the cart does not hop stop to stop here.)
            'layers' => [
                $castle($P['tana']), $castle($P['astrakhan']),
                $ox($P['village1'], ['ambient' => 'bob']),
            ],
            'extra_config' => ['texts' => [
                $box('cost', "Provisions per stop, steppe\nHorses 1\nDonkeys 2\nCamels 2\nOx-cart 3", 4, 52, 38, ['size' => 'sm']),
            ]],
        ],
        [
            'type' => 'map', 'chapter' => 'Road events', 'location' => 'The steppe', 'year' => 1341,
            'labels' => [...$cityLabels('tana', 'astrakhan'), $label('?', 'q1')],
            'route' => $STEPPE,
            'script' => $s['event'],
            'layers' => [$castle($P['tana']), $ox($P['q1'], ['ambient' => 'bob'])],
            'extra_config' => ['texts' => [
                $box('card', "Broken axle\nA  Repair it yourselves: provisions -2\nB  Pay a passing cart: 3 silver\nC  Leave one good behind", 4, 52, 38, ['size' => 'sm']),
            ]],
        ],
        [
            'type' => 'map', 'chapter' => 'The interpreter', 'location' => 'The steppe', 'year' => 1341,
            'labels' => [...$cityLabels('tana', 'astrakhan'), $label('?', 'q1')],
            'route' => $STEPPE,
            'script' => $s['interpreter'],
            'layers' => [$castle($P['tana']), $castle($P['astrakhan'])],
            'extra_config' => ['texts' => [
                $box('card', "Riders demand a gift\nA  Give 3 silver (1 if your interpreter talks)\nB  Show your pass and roll: 1 to 4 they leave, 5 or 6 you are caught\nC  Give them one good instead", 4, 52, 38, ['size' => 'sm']),
            ]],
        ],
        [
            'type' => 'map', 'chapter' => 'Rivers and villages', 'location' => 'The Volga', 'year' => 1341,
            'labels' => [$label('Village', 'village1'), $label('Volga ferry', 'volga'), ...$cityLabels('astrakhan')],
            'route' => $STEPPE,
            'script' => $s['rivers'],
            'layers' => [$castle($P['astrakhan'])],
            'extra_config' => ['texts' => [
                $box('volga', "The Volga ferry\nA  Pay the ferryman: 2 silver\nB  Wait for a free cargo boat: provisions -2\nC  Swim the animals across and roll: 5 or 6 loses a good", 4, 14, 38, ['size' => 'sm']),
                $box('village', "Village\nProvisions 2 silver each\nSell any good for 3", 4, 62, 24),
            ]],
        ],
        [
            'type' => 'map', 'chapter' => 'In a city', 'location' => 'Astrakhan', 'year' => 1341,
            'labels' => $cityLabels('astrakhan', 'saray'),
            'route' => $RIVER,
            'script' => $s['city'],
            'layers' => [$castle($P['astrakhan'], $pop(300))],
            'extra_config' => ['texts' => [
                $box('city', "In a city\nHealth back to 5\nRead the city card: A, B or C\nShop: buy, sell, change animals\nYour animals sell for half price", 4, 14, 38, ['size' => 'sm']),
            ]],
        ],
        [
            'type' => 'map', 'chapter' => 'Pace and rations', 'location' => 'Astrakhan', 'year' => 1341,
            'labels' => $cityLabels('astrakhan', 'saray'),
            'route' => $RIVER,
            'script' => $s['dials'],
            'layers' => [$castle($P['astrakhan'])],
            'extra_config' => ['texts' => [
                $box('pace', "Pace\nSteady: pay what the table says\nFast: 1 provision less, health -1", 4, 14, 38, ['size' => 'sm']),
                $box('rations', "Rations\nFull: pay in full\nHalf: pay half, health -1", 4, 44, 38, ['size' => 'sm']),
                $box('zero', 'Provisions or health at 0: caught', 4, 70, 38, ['size' => 'sm']),
            ]],
        ],
        [
            'type' => 'map', 'chapter' => 'Caught at Saray', 'location' => 'Saray', 'year' => 1341,
            'leg' => [1, 1, $at($s['caught'], 'At Saray') / 1000],
            'labels' => $cityLabels('astrakhan', 'saray', 'saraichuk'),
            'route' => $RIVER,
            'script' => $s['caught'],
            'layers' => [
                $castle($P['astrakhan']),
                $castle($P['saray'], $pop($at($s['caught'], 'At Saray'))),
                $castle($P['saraichuk'], $pop($at($s['caught'], 'A caught team'))),
            ],
            'extra_config' => ['texts' => [
                $box('caught', "Caught\n1. Walk to the teacher for a pass card\n2. Type its letters on the guard's keypad\n3. Free at the last city: lose 1 good, provisions 3, health 2", 4, 14, 38, ['size' => 'sm']),
            ]],
        ],
        [
            'type' => 'map', 'chapter' => 'The bridge of boats', 'location' => 'Saraichuk', 'year' => 1341,
            'leg' => [2, 0.5, 5],
            'labels' => [...$cityLabels('saraichuk'), $label('Ural bridge', 'ural'), ...$cityLabels('urgench')],
            'route' => $DESERT,
            'script' => $s['bridge'],
            'layers' => [
                $castle($P['saraichuk']),
                $bridge($P['ural'], $pop($at($s['bridge'], 'a bridge of boats'))),
                $camel($P['emba'], $pop($at($s['bridge'], 'bought camels'), ['ambient' => 'bob'])),
                $ox([52.6, 47.9], $pop($at($s['bridge'], 'kept the ox-cart'))),
            ],
            'extra_config' => ['texts' => $redBlue(
                "Red team\nSells horses for 3\nBuys camels for 4",
                "Blue team\nKeeps the ox-cart",
            )],
        ],
        [
            'type' => 'predict', 'chapter' => 'Your turn: why change?', 'location' => 'Saraichuk', 'year' => 1341,
            'script' => 'In the desert, horses and oxen eat three provisions a stop. Camels eat one. Why would a merchant sell good horses for half their price?',
            'question' => 'Why would a merchant sell good horses for half their price before the desert?',
            'outcome' => 'The Red team changed to camels. The Blue team kept the ox-cart.',
            'debrief' => 'Why did changing animals pay off for the Red team?',
            'mode' => 'paper', 'seconds' => 60,
            'rubric' => [
                'key_cause' => 'The land ahead decides which animal eats least: in the desert camels eat 1 provision a stop and horses or oxen 3, so the swap saves more than the sale loses.',
                'concepts' => ['camels eat less in the desert', 'the land ahead decides', 'five desert stops to Urgench', 'half price is still worth it'],
                'misconceptions' => ['Horses are always the best animal.', 'Selling at half price is always a loss.'],
            ],
        ],
        [
            'type' => 'map', 'chapter' => 'Raiders', 'location' => 'The desert', 'year' => 1341,
            'leg' => [3, 0.5, 7],
            'labels' => [...$cityLabels('saraichuk', 'urgench'), $label('Dunes', 'dunes')],
            'route' => $DESERT,
            'script' => $s['raiders'],
            'layers' => [
                $castle($P['saraichuk']), $castle($P['urgench']),
                $ox([54.6, 45.7]),
            ],
            'extra_config' => ['texts' => [
                $box('run', "Run for shelter\nHorses: 2 stops\nCamels: 1 stop\nDonkeys: 1 stop, on a 1 they refuse\nOx-cart: 1 stop, on a 1 or 2 too slow", 4, 14, 38, ['size' => 'sm']),
                $box('shelter', "Shelter\nA city, forest, dunes, rocks or a boat", 4, 66, 32),
            ]],
        ],
        [
            'type' => 'map', 'chapter' => 'Out in the open', 'location' => 'The desert', 'year' => 1341,
            'leg' => [4, 0.5, 4],
            'labels' => [...$cityLabels('saraichuk', 'urgench'), $label('Dunes', 'dunes')],
            'route' => $DESERT,
            'script' => $s['raid'],
            'layers' => [
                $castle($P['saraichuk']), $castle($P['urgench']),
                $ox([54.6, 45.7], ['anim_out' => 'fade', 'anim_until' => (int) ceil($at($s['raid'], 'Blue rolled a three') / 1000) + 3]),
            ],
            'extra_config' => ['texts' => [
                $box('roll', "Not in shelter? Roll\n1 to 4: lose half your silver and goods, and your driver\n5 or 6: they take everything, you are caught", 4, 14, 38, ['size' => 'sm']),
            ]],
        ],
        [
            'type' => 'map', 'chapter' => 'The great market', 'location' => 'Urgench', 'year' => 1341,
            'leg' => [5, 0.5, 8],
            'labels' => $cityLabels('urgench', 'otrar'),
            'route' => $ROAD,
            'script' => $s['urgench'],
            'layers' => [$castle($P['urgench'], $pop(300))],
            'extra_config' => ['texts' => [
                $box('linen', "Linen, one bale\nTana 3\nUrgench 8\nAlmaliq 9", 4, 14, 22),
            ]],
        ],
        [
            'type' => 'map', 'chapter' => 'Into the mountains', 'location' => 'Otrar', 'year' => 1341,
            'leg' => [6, 0.5, 6],
            'labels' => $cityLabels('otrar', 'almaliq'),
            'route' => $MOUNTAINS,
            'script' => $s['otrar'],
            'layers' => [
                $castle($P['otrar'], $pop(300)), $castle($P['almaliq']),
                $donkey($P['q4'], $pop($at($s['otrar'], 'pack donkeys'), ['ambient' => 'bob'])),
                $donkey($P['village3'], $pop($at($s['otrar'], 'In the mountains'), ['ambient' => 'bob'])),
                $donkey($P['q5'], $pop($at($s['otrar'], 'they find the path'), ['ambient' => 'bob'])),
            ],
            'extra_config' => ['texts' => [
                $box('mount', "Provisions per stop, mountains\nDonkeys 1\nHorses 2\nCamels 3\nOx-cart: cannot climb", 4, 14, 38, ['size' => 'sm']),
            ]],
        ],
        [
            'type' => 'map', 'chapter' => 'Almaliq', 'location' => 'Almaliq', 'year' => 1341,
            'labels' => $cityLabels('otrar', 'almaliq'),
            'route' => $MOUNTAINS,
            'script' => $s['almaliq'],
            'layers' => [$castle($P['otrar']), $castle($P['almaliq'], $pop(300))],
            'extra_config' => ['texts' => [
                $box('score', "Your score\nsilver + the Almaliq price of every good in your bag", 4, 14, 30),
            ]],
        ],
        [
            'type' => 'map', 'chapter' => 'Five tips', 'location' => 'Tana to Almaliq', 'year' => 1341,
            'labels' => $cityLabels(...$allCities),
            'route' => $ALL,
            'script' => $s['tips'],
            'layers' => [
                ...$castles($allCities, 0, 0),
                $ox([44.0, 47.4]), $camel([56.0, 44.8]), $donkey([75.5, 43.9]),
                $bridge($P['ural']),
            ],
            'extra_config' => ['texts' => [
                $box('tips', "Look at the land ahead before you shop\nCount the stops before you buy provisions\nHire the interpreter at Tana\nChange animals in the cities\nKnow where the nearest shelter is", 62, 14, 34, ['list' => 'number']),
            ]],
        ],
        [
            'type' => 'predict', 'chapter' => 'Your plan', 'location' => 'Tana', 'year' => 1341,
            'script' => 'Now it is your turn. Your team stands at Tana with forty silver. Make your plan.',
            'question' => 'Your team is at Tana with 40 silver. What do you buy, and why?',
            // No outcome or debrief: the round they play next is what happens (Bart, 2026-12-02).
            'mode' => 'paper', 'seconds' => 120,
            'rubric' => [
                'key_cause' => 'Buy for the land ahead: horses for the steppe, and enough provisions for the stops times what the animals eat there.',
                'concepts' => ['the land ahead', 'provisions per stop', 'interpreter', 'bag slots', 'changing animals'],
                'misconceptions' => ['Buy as many goods as possible and worry about food later.'],
            ],
        ],
        [
            // The game itself on the teams' devices (App\Services\Caravan); the board shows the map.
            'type' => 'caravan', 'chapter' => 'Play the road', 'title' => 'Tana to Almaliq',
            'location' => 'Tana', 'year' => 1341,
            'script' => 'Every team is a merchant family now. Scan the code, pick your family\'s flag, and wait at Tana for the start.',
        ],
    ],
];

// Map scenes hold still on their stretch of road: the names and the route are drawn on the map
// (focus pins would send the camera on a tour away from the icons), and each scene moves on when
// Grandfather Joe has finished it.
// A travel scene plays one leg of the journey instead: the traveller sets off at the first number
// (seconds into the narration) and arrives at the second. The journey map draws no place names of
// its own, so the scene's names ride along as small labels pinned to the map.
$journey = function (array $scene) use ($LEGS, $landfall): array {
    [$leg, $from, $to] = $scene['leg'];
    // The journey names the place a leg lands on itself; a second label would draw it twice.
    $arrives = $landfall($LEGS[$leg][4]);
    $scene['labels'] = array_values(array_filter($scene['labels'], fn (array $l) => $l['text'] !== $arrives));
    $names = array_map(fn (array $l, int $i) => [
        'id' => "place-{$i}", 'text' => $l['text'], 'lng' => $l['lng'], 'lat' => $l['lat'], 'anchor' => 'map',
        'x' => 0, 'y' => 0, 'w' => 14, 'font' => 'sans', 'size' => 'sm',
    ], $scene['labels'], array_keys($scene['labels']));
    $extra = (array) ($scene['extra_config'] ?? []);
    $extra['texts'] = [...($extra['texts'] ?? []), ...$names];
    $extra['timeline'] = ['sail' => ['start' => round($from, 2), 'end' => round($to, 2)]];
    unset($scene['labels'], $scene['route']);

    // An empty title keeps the landfall from opening a gallery card over the map.
    return ['type' => 'voyage', 'voyage' => 'caravan-1341', 'leg' => $leg, 'title' => '', 'extra_config' => $extra] + $scene;
};

$chapters = array_column($spec['scenes'], 'chapter');
foreach (array_keys($HUD) as $chapter) {
    if (! in_array($chapter, $chapters, true)) {
        throw new InvalidArgumentException("caravan-walkthrough: no scene has the chapter '{$chapter}' for its hud.");
    }
}

$spec['scenes'] = array_map(function (array $scene) use ($P, $journey, $HUD): array {
    if (isset($HUD[$scene['chapter'] ?? ''])) {
        $scene['extra_config'] = ['hud' => $HUD[$scene['chapter']]] + ($scene['extra_config'] ?? []);
    }
    if (isset($scene['leg'])) {
        return $journey($scene);
    }
    if ($scene['type'] !== 'map') {
        return $scene;
    }
    $map = [
        'labels' => $scene['labels'],
        'route' => array_map(fn (string $k) => $P[$k], $scene['route']),
        'fit' => 'labels',
        'playback_mode' => 'timed',
    ];
    unset($scene['labels'], $scene['route']);
    $scene['extra_config'] = $map + ($scene['extra_config'] ?? []);

    return $scene;
}, $spec['scenes']);

return $spec;
