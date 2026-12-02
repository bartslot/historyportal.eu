/**
 * The event cards' words, in plain English (shown through t()). The effects live on the server
 * (CaravanRules); these texts spell them out so a team knows what each choice costs before it taps.
 * `draft` like the deck itself, until Bart sends his card list. Ids per the game design spec.
 */
export const CARDS = {
  broken_axle: {
    title: 'Broken axle',
    options: {
      a: 'Mend it yourselves. Costs 2 provisions.',
      b: 'Pay a wheelwright. Costs 3 silver.',
      c: 'Leave a bale behind. Lose 1 good.',
    },
  },
  riders_gift: {
    title: 'Riders want a gift',
    options: {
      a: 'Give them silver. Costs 3 silver, or 1 with an interpreter.',
      b: 'Give them goods. Lose 1 good.',
      c: 'Refuse and ride on. Roll the die: 1 to 3 costs 1 heart.',
    },
  },
  lame_animal: {
    title: 'A lame animal',
    options: {
      a: 'Rest and feed it. Costs 2 provisions.',
      b: 'Walk beside it. Lose 1 heart.',
      c: 'Buy a fresh animal. Costs 2 silver.',
    },
  },
  volga: {
    title: 'The Volga',
    options: {
      a: 'Take the ferry. Costs 2 silver.',
      b: 'Wait for a free cargo boat. Costs 2 provisions.',
      c: 'Swim across. Roll the die: 1 or 2 loses 1 good.',
    },
  },
  saray_toll: {
    title: 'The toll at Saray',
    options: {
      a: 'Pay the toll. Costs 3 silver, or 1 with an interpreter.',
      b: 'Give them one good.',
      c: 'Show your pass. Roll the die: 5 or 6 and you are caught.',
    },
  },
  sandstorm: {
    title: 'Sandstorm',
    options: {
      a: 'Shelter and wait. Costs 2 provisions.',
      b: 'Push on through. Lose 1 heart.',
      c: 'Hire a guide. Costs 2 silver.',
    },
  },
  dry_well: {
    title: 'The well is dry',
    options: {
      a: 'Buy water. Costs 2 silver.',
      b: 'Go thirsty. Lose 1 heart.',
      c: 'Dig for water. Roll the die: 1 to 3 costs 1 heart.',
    },
  },
  lost_track: {
    title: 'Lost the track',
    options: {
      a: 'Search for it. Costs 2 provisions.',
      b: 'Ask a herder. Free with an interpreter, else 2 silver.',
      c: 'Guess the way. Roll the die: 1 or 2 costs 2 provisions.',
    },
  },
  snow_pass: {
    title: 'Snow on the pass',
    options: {
      a: 'Wait for the thaw. Costs 2 provisions.',
      b: 'Climb through the snow. Lose 1 heart.',
      c: 'Pay a local guide. Costs 3 silver.',
    },
  },
  rock_slide: {
    title: 'Rock slide',
    options: {
      a: 'Climb over the rocks. Lose 1 heart.',
      b: 'Go the long way round. Costs 2 provisions.',
      c: 'Leave a bale behind. Lose 1 good.',
    },
  },
  herders_apples: {
    title: 'Herders with apples',
    options: {
      a: 'Buy apples. 1 silver for 3 provisions.',
      b: 'Trade one good for 6 provisions.',
      c: 'Thank them and ride on.',
    },
  },
}

/** A card's words, or a plain fallback for an id this file does not know yet. */
export function cardText (id) {
  return CARDS[id] ?? { title: 'On the road', options: { a: 'Option A', b: 'Option B', c: 'Option C' } }
}
