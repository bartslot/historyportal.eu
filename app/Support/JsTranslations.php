<?php

declare(strict_types=1);

namespace App\Support;

/**
 * The strings the player's JavaScript renders, handed to the browser already translated.
 *
 * `php artisan lang:audit` finds `__()` in PHP and Blade only, so anything a JS module built by
 * hand was invisible to it: five languages reported 100% while a French class answered a quiz that
 * praised them in English. Listing the strings HERE puts them back inside the audit, and inside
 * the test that fails the build when a language falls behind.
 *
 * Keyed by the English source, matching Laravel's JSON translations, so `t()` in the browser reads
 * the same way `__()` does on the server and an untranslated language degrades to English.
 *
 * WRITE EVERY ENTRY OUT IN FULL: the English as the array key, and the same English again inside
 * the translation call. Never build either side from a variable, a loop or a constant.
 *
 * The repetition is the point. The audit extracts strings by matching the translation helper
 * against a literal, the way every gettext-style extractor has to — it cannot run the code, so it
 * cannot see a string that arrives in a variable. An earlier version of this file looped over an
 * array and translated each entry in turn, which read better and quietly undid the whole exercise:
 * not one of these strings reached the catalogue, all of them were reported as UNUSED keys, and
 * `lang:audit --prune` would have deleted the lot. A loop here is not a refactor, it is the bug.
 *
 * (Nor may an example of the right shape be written out in this comment. The extractor reads the
 * whole file, comments included, and would add the example itself to the catalogue — leaving every
 * language permanently one string short of complete. It did.)
 *
 * @see resources/js/i18n.js
 */
final class JsTranslations
{
    /** @return array<string, string> */
    public static function forBrowser(): array
    {
        return array_merge(self::quiz(), self::storyGame(), self::player(), self::editor(), self::teamGame(), self::powerMeter(), self::predict(), self::testSession(), self::caravan());
    }

    /**
     * The story game's choice card, game-over card and summary (scene/StoryGameEngine.js).
     * They were written in Dutch, so an English class read Dutch (pair test round 4).
     *
     * @return array<string, string>
     */
    private static function storyGame(): array
    {
        return [
            'Option A' => __('Option A'),
            'Option B' => __('Option B'),
            'What do you do?' => __('What do you do?'),
            'History nearly went differently…' => __('History nearly went differently…'),
            'What really happened' => __('What really happened'),
            'Start again from this choice' => __('Start again from this choice'),
            'Carry on anyway (teacher)' => __('Carry on anyway (teacher)'),
            'Your story' => __('Your story'),
            'Survived!' => __('Survived!'),
            'Did not survive' => __('Did not survive'),
            ':outcome · tried again :count×' => __(':outcome · tried again :count×'),
        ];
    }

    /**
     * The predict moment (scene/PredictMoment.js) and the board's "Devices in class?" question.
     *
     * @return array<string, string>
     */
    private static function predict(): array
    {
        return [
            'Whole class' => __('Whole class'),
            'Why did it happen?' => __('Why did it happen?'),
            'What will happen?' => __('What will happen?'),
            'You thought' => __('You thought'),
            ':name thought' => __(':name thought'),
            'What happened' => __('What happened'),
            'Your prediction is saved.' => __('Your prediction is saved.'),
            'Show what happened' => __('Show what happened'),
            'Send my answer' => __('Send my answer'),
            'Save my prediction' => __('Save my prediction'),
            'Everyone answers on their own device.' => __('Everyone answers on their own device.'),
            'Write your answer on paper.' => __('Write your answer on paper.'),
            'The class\'s answer' => __('The class\'s answer'),
            'Who answers' => __('Who answers'),
            'Save answer' => __('Save answer'),
            'Type the class\'s answer' => __('Type the class\'s answer'),
            'Reading your answer…' => __('Reading your answer…'),
            'We could not save it. You can go on.' => __('We could not save it. You can go on.'),
            'Saved. Your teacher will look at it.' => __('Saved. Your teacher will look at it.'),
            'No devices' => __('No devices'),
            'Own devices' => __('Own devices'),
            'Children write on paper. You can type the class\'s answer.' => __('Children write on paper. You can type the class\'s answer.'),
            'Every child plays on their own device.' => __('Every child plays on their own device.'),
            'Devices in class?' => __('Devices in class?'),
            'Class' => __('Class'),
        ];
    }

    /**
     * The opt-in test-session recorder (resources/js/test-session/recorder.js).
     *
     * @return array<string, string>
     */
    private static function testSession(): array
    {
        return [
            'Test session' => __('Test session'),
            'This test is recorded: clicks and screen, no typing. Stop at any time.' => __('This test is recorded: clicks and screen, no typing. Stop at any time.'),
            'Start recording' => __('Start recording'),
            'Not now' => __('Not now'),
            'Close' => __('Close'),
            'Recording' => __('Recording'),
            'Stop recording' => __('Stop recording'),
            'This test session has ended or does not exist.' => __('This test session has ended or does not exist.'),
        ];
    }

    /**
     * The power-meter moment on a story panel (resources/js/scene/PowerMeter.js).
     *
     * @return array<string, string>
     */
    private static function powerMeter(): array
    {
        return [
            'Power meter' => __('Power meter'),
            'Turn' => __('Turn'),
            'Listening to the room' => __('Listening to the room'),
            'No microphone. Tap instead.' => __('No microphone. Tap instead.'),
            'Louder!' => __('Louder!'),
            'Blow!' => __('Blow!'),
            'Quiet now' => __('Quiet now'),
            'Sound level' => __('Sound level'),
            'The microphone only listens to loud and soft. Nothing is recorded.' => __('The microphone only listens to loud and soft. Nothing is recorded.'),
            'Tap to fill' => __('Tap to fill'),
            'Clap in time!' => __('Clap in time!'),
            'Shake!' => __('Shake!'),
            'Tilt!' => __('Tilt!'),
            'Move the phone' => __('Move the phone'),
            'Move the phone to fill the meter' => __('Move the phone to fill the meter'),
            'No motion sensor. Tap instead.' => __('No motion sensor. Tap instead.'),
            "Shaking works on a pupil's own phone. Tap instead." => __("Shaking works on a pupil's own phone. Tap instead."),
            'Use the motion sensor' => __('Use the motion sensor'),
            'The 1642 fleet' => __('The 1642 fleet'),
            'End the race' => __('End the race'),
            'you' => __('you'),
            'the crew' => __('the crew'),
            'Your best: :seconds s' => __('Your best: :seconds s'),
            'Which team are you in?' => __('Which team are you in?'),
            'That did not work. Try again.' => __('That did not work. Try again.'),
            'This race has ended. Look at the class screen.' => __('This race has ended. Look at the class screen.'),
            'Wait for your teacher to start the race.' => __('Wait for your teacher to start the race.'),
            'Your team crews the Heemskerck!' => __('Your team crews the Heemskerck!'),
            'Your team crews the Zeehaen!' => __('Your team crews the Zeehaen!'),
            'The race is over. Look at the class screen.' => __('The race is over. Look at the class screen.'),
            'Play on phones' => __('Play on phones'),
            'The race could not be opened. Play it on this screen.' => __('The race could not be opened. Play it on this screen.'),
            'Race QR code' => __('Race QR code'),
            'Teams join on their phones' => __('Teams join on their phones'),
            'Add team' => __('Add team'),
            'Remove team' => __('Remove team'),
            'Start the race' => __('Start the race'),
            'The teams are racing on their phones' => __('The teams are racing on their phones'),
            'Joined' => __('Joined'),
            'No signal' => __('No signal'),
            'Not joined yet' => __('Not joined yet'),
            'Your team is through! Wait for the others.' => __('Your team is through! Wait for the others.'),
            'Movement' => __('Movement'),
            // Audio & Subtitles panel (scene/caption-panel.js)
            'Off' => __('Off'),
            'Translating…' => __('Translating…'),
        ];
    }

    /**
     * The team game on the class screen (TeamGame.js): setup, loading, votes, reveal.
     *
     * @return array<string, string>
     */
    private static function teamGame(): array
    {
        return [
            'Team :number' => __('Team :number'),
            'You' => __('You'),
            'Choose' => __('Choose'),
            'Your choice' => __('Your choice'),
            'Your answer' => __('Your answer'),
            'Only you see this answer. It is not sent anywhere.' => __('Only you see this answer. It is not sent anywhere.'),
            'Too heavy: that would be :load of :capacity points. Leave something behind first.' => __('Too heavy: that would be :load of :capacity points. Leave something behind first.'),
            'Time is up' => __('Time is up'),
            'Pause' => __('Pause'),
            'Resume' => __('Resume'),
            '+1 minute' => __('+1 minute'),
            'Team game' => __('Team game'),
            'Roles in each team' => __('Roles in each team'),
            'Teams' => __('Teams'),
            'Fewer teams' => __('Fewer teams'),
            'More teams' => __('More teams'),
            'Start' => __('Start'),
            ':load of :capacity points loaded' => __(':load of :capacity points loaded'),
            'Always on board' => __('Always on board'),
            'Back' => __('Back'),
            'Reveal' => __('Reveal'),
            'Too heavy: :team would carry :load of :capacity points. Leave something behind first.' => __('Too heavy: :team would carry :load of :capacity points. Leave something behind first.'),
            'What later scenes need' => __('What later scenes need'),
            'Cargo' => __('Cargo'),
            'On board' => __('On board'),
            'Loaded' => __('Loaded'),
            'Points' => __('Points'),
            'Take out: :item' => __('Take out: :item'),
            'Results' => __('Results'),
            'Not loaded' => __('Not loaded'),
            'Are you ready?' => __('Are you ready?'),
            'Does it still fit?' => __('Does it still fit?'),
            'Why did you choose this?' => __('Why did you choose this?'),
            'Swap or keep as it is?' => __('Swap or keep as it is?'),
            'What could go wrong?' => __('What could go wrong?'),
            'Number :n, :role: are you ready?' => __('Number :n, :role: are you ready?'),
            'Number :n, :role: does it still fit?' => __('Number :n, :role: does it still fit?'),
            'Number :n, :role: why did you choose this?' => __('Number :n, :role: why did you choose this?'),
            'Number :n, :role: swap or keep as it is?' => __('Number :n, :role: swap or keep as it is?'),
            'Number :n, :role: what could go wrong?' => __('Number :n, :role: what could go wrong?'),
            'Choose within your team who is 1, 2, 3 and 4.' => __('Choose within your team who is 1, 2, 3 and 4.'),
            'Next turn' => __('Next turn'),
            'Next: :name' => __('Next: :name'),
            'Team size' => __('Team size'),
            'Ready' => __('Ready'),
            'Not yet confirmed' => __('Not yet confirmed'),
            ':count of :total ready' => __(':count of :total ready'),
            'Reopen' => __('Reopen'),
            'You still have points left. Ready anyway?' => __('You still have points left. Ready anyway?'),
            'Ready anyway' => __('Ready anyway'),
            'Not enough points. Take something out first.' => __('Not enough points. Take something out first.'),
            ':load of :capacity places full' => __(':load of :capacity places full'),
            ':count place free|:count places free' => __(':count place free|:count places free'),
            ':item, costs :count point|:item, costs :count points' => __(':item, costs :count point|:item, costs :count points'),
            'Only this ship' => __('Only this ship'),
            'This swap does not fit: first free up :count place|This swap does not fit: first free up :count places' => __('This swap does not fit: first free up :count place|This swap does not fit: first free up :count places'),
            'after the swap: :count place free|after the swap: :count places free' => __('after the swap: :count place free|after the swap: :count places free'),
            'Children per team' => __('Children per team'),
            'Load the ship' => __('Load the ship'),
            'To the results' => __('To the results'),
            'All ships' => __('All ships'),
            'Ships :from to :to' => __('Ships :from to :to'),
            'What would you still take?' => __('What would you still take?'),
            'Which choice stands out to you?' => __('Which choice stands out to you?'),
            'Last chance' => __('Last chance'),
            'What would you still change?' => __('What would you still change?'),
            'Swap out: :item' => __('Swap out: :item'),
            'Undo the swap' => __('Undo the swap'),
            'Keep as it is' => __('Keep as it is'),
            'Swap' => __('Swap'),
            'Ready to set sail?' => __('Ready to set sail?'),
            'Swapped' => __('Swapped'),
            'Kept as it is' => __('Kept as it is'),
            'Can still swap one thing' => __('Can still swap one thing'),
            'Your choices come back later in the story.' => __('Your choices come back later in the story.'),
            'Set sail' => __('Set sail'),
            'Continue the lesson' => __('Continue the lesson'),
            'But' => __('But'),
            'Teams choose' => __('Teams choose'),
            'Map of the options' => __('Map of the options'),
            'Real decision' => __('Real decision'),
            'Teams still to choose: :count' => __('Teams still to choose: :count'),
            'Close the discussion' => __('Close the discussion'),
        ];
    }

    /**
     * The quiz as the teacher edits it on the stage (QuizEditorSlides.js).
     *
     * @return array<string, string>
     */
    private static function editor(): array
    {
        return [
            'Correct answer' => __('Correct answer'),
            'Answer' => __('Answer'),
            'Type the question' => __('Type the question'),
            'Generate questions and answers' => __('Generate questions and answers'),
            'This is the correct answer. Editing it changes what counts as right.' => __('This is the correct answer. Editing it changes what counts as right.'),
            'Previous question' => __('Previous question'),
            'Next question' => __('Next question'),
            // A new text object's starting name (scene/TextOverlayLayer.js addText).
            'Title' => __('Title'),
            'Text' => __('Text'),
            // Editor handles and hints built in JS (TextOverlayLayer, SplitStage, ArtworkOverlay, voyage-tour).
            'Type…' => __('Type…'),
            'Split position' => __('Split position'),
            'Drag to rotate · hold Shift for 15°' => __('Drag to rotate · hold Shift for 15°'),
            'Drag to resize' => __('Drag to resize'),
            'Drag to crop' => __('Drag to crop'),
            'Drag to bend the route around land' => __('Drag to bend the route around land'),
            // Voyage checkpoints (voyage-checkpoints.js, voyage-tour.js).
            'Checkpoint' => __('Checkpoint'),
            'Have a look' => __('Have a look'),
            'Checkpoint: click to show, drag to move' => __('Checkpoint: click to show, drag to move'),
            'Click to add a checkpoint, drag to bend the route' => __('Click to add a checkpoint, drag to bend the route'),
            "Drag to set this leg's destination" => __("Drag to set this leg's destination"),
            'Drag to move · double-click to delete' => __('Drag to move · double-click to delete'),
            'Drag to move this bend' => __('Drag to move this bend'),
            'Drag to move the start' => __('Drag to move the start'),
            'Drag to move the end' => __('Drag to move the end'),
            'Drag to bend the arrow' => __('Drag to bend the arrow'),
            'Drag to change the width' => __('Drag to change the width'),
            'Drag to change the head size' => __('Drag to change the head size'),
            // MapLibre's own control labels (resources/js/map-locale.js).
            'Map' => __('Map'),
            'Map marker' => __('Map marker'),
            'Drag to rotate map, click to reset north' => __('Drag to rotate map, click to reset north'),
            'Zoom in' => __('Zoom in'),
            'Zoom out' => __('Zoom out'),
            'Enable globe' => __('Enable globe'),
            'Disable globe' => __('Disable globe'),
            // Carousel arrows (resources/js/carousel.js).
            'Previous' => __('Previous'),
            'Next' => __('Next'),
        ];
    }

    /**
     * The quiz card: the classroom sign-in, the score card and the leaderboard behind it.
     *
     * The praise ("Nice!", "Almost!") and the read-gate sentence were here until the card was
     * reworked to say all of that with motion instead — see resources/js/scene/QuizOverlay.js.
     *
     * @return array<string, string>
     */
    private static function quiz(): array
    {
        return [
            'Continue' => __('Continue'),

            // Open questions: the class types its own answer.
            'Type your answer' => __('Type your answer'),
            'A good answer' => __('A good answer'),
            'No answer' => __('No answer'),
            'Add your name so your teacher can read your answers.' => __('Add your name so your teacher can read your answers.'),
            'Your class types its answer here' => __('Your class types its answer here'),
            'Model answer' => __('Model answer'),
            'Optional, shown after answering' => __('Optional, shown after answering'),

            // Joining a classroom leaderboard.
            'Join the leaderboard' => __('Join the leaderboard'),
            'Class code…' => __('Class code…'),
            'Your name…' => __('Your name…'),
            'Submit' => __('Submit'),
            'Pick a name (at least 2 letters).' => __('Pick a name (at least 2 letters).'),
            'Check the class code, ask your teacher.' => __('Check the class code, ask your teacher.'),
            'Could not submit, try again.' => __('Could not submit, try again.'),

            // The score card.
            ':correct of :total correct' => __(':correct of :total correct'),
            'Skip' => __('Skip'),

            // …and the leaderboard behind it. `t()` is a lookup, not `trans_choice`, so a count of
            // one and a count of many are two separate keys.
            'Leaderboard' => __('Leaderboard'),
            ':count player' => __(':count player'),
            ':count players' => __(':count players'),
            'No scores yet. You could be first!' => __('No scores yet. You could be first!'),
            'You are #:rank of :players. Keep climbing!' => __('You are #:rank of :players. Keep climbing!'),
            // Marks the reader's own row in the list.
            'you' => __('you'),

            // Both end screens hand the lesson back on their own, and say so while they do.
            'Lesson starts in :count' => __('Lesson starts in :count'),
        ];
    }

    /**
     * Player chrome that JavaScript writes rather than Blade.
     *
     * @return array<string, string>
     */
    private static function player(): array
    {
        return [
            // A team's hearts and silver over the stage (resources/js/scene/TeamHud.js).
            'Health' => __('Health'),
            'Silver' => __('Silver'),
            // Leaving the tab mid-quiz pauses it behind a veil.
            'Quiz paused' => __('Quiz paused'),
            'Stay with the story. Tap to continue.' => __('Stay with the story. Tap to continue.'),

            // The chapter list's fallback for a scene with no name of its own. On a Dutch lesson
            // this was the one English phrase on screen.
            'Chapter :number' => __('Chapter :number'),

            // The chapter bar's tooltip and list name each scene's type; a played game says so.
            'Story' => __('Story'),
            'Quiz' => __('Quiz'),
            'Game' => __('Game'),
            'Map' => __('Map'),
            'Gallery' => __('Gallery'),
            'Video' => __('Video'),
            'Voyage' => __('Voyage'),
            'Played' => __('Played'),

            // Going back to a finished quiz shows it read-only, paged with these.
            'Previous' => __('Previous'),
            'Next' => __('Next'),
        ];
    }

    /**
     * The caravan game: the team's tablet (caravan-device.js, caravan/device/), the event cards
     * (caravan/shared/cards.js), the land, goods and animal names (caravan/shared/format.js), the
     * class board (caravan/board/), and the server's refusals (CaravanRefused), which the devices show
     * through t() on the message they get back.
     *
     * @return array<string, string>
     */
    private static function caravan(): array
    {
        return [
            // Class screen round: team names, the Kahoot lobby, the team cards, names in the toasts.
            'Another team already has that name.' => __('Another team already has that name.'),
            'Name your team' => __('Name your team'),
            'Join at :url' => __('Join at :url'),
            'Waiting for teams' => __('Waiting for teams'),
            'Reset name' => __('Reset name'),
            'In :city' => __('In :city'),
            'Road to :city, :n of :m' => __('Road to :city, :n of :m'),
            ':card: choosing' => __(':card: choosing'),
            'Home in :city' => __('Home in :city'),
            'Waiting for a tablet' => __('Waiting for a tablet'),
            'The :team team delivered :count :item to :city.' => __('The :team team delivered :count :item to :city.'),
            ':team can join again on a new tablet.' => __(':team can join again on a new tablet.'),
            ':team was caught.' => __(':team was caught.'),
            ':team reached :city.' => __(':team reached :city.'),
            ':team finished.' => __(':team finished.'),
            'Go' => __('Go'),
            'In :city they pay 3 more for :item.' => __('In :city they pay 3 more for :item.'),
            'Your family sent :count silver. Buy provisions for the road.' => __('Your family sent :count silver. Buy provisions for the road.'),
            'In :city: :price' => __('In :city: :price'),
            '+:count each' => __('+:count each'),
            'Not enough provisions for this road. Leave anyway?' => __('Not enough provisions for this road. Leave anyway?'),
            'Buy provisions' => __('Buy provisions'),
            'Leave anyway' => __('Leave anyway'),
            'Each stop to the next city costs 1 more provision.' => __('Each stop to the next city costs 1 more provision.'),
            'Each stop to the next city costs 1 less provision.' => __('Each stop to the next city costs 1 less provision.'),
            ':item costs 2 less here.' => __(':item costs 2 less here.'),
            'Leaving costs 1 silver for every good you carry.' => __('Leaving costs 1 silver for every good you carry.'),
            'No camels for sale here.' => __('No camels for sale here.'),
            'linen' => __('linen'),
            'cloth' => __('cloth'),
            'furs' => __('furs'),
            'The price went up.' => __('The price went up.'),
            'The price went down.' => __('The price went down.'),
            'Dry wells on the road ahead.' => __('Dry wells on the road ahead.'),
            'Good grass on the road ahead.' => __('Good grass on the road ahead.'),
            'A horse fair in town.' => __('A horse fair in town.'),
            'Animals cost half here (rounded up).' => __('Animals cost half here (rounded up).'),
            'Too much :item in town.' => __('Too much :item in town.'),
            'Merchants in :city want :item.' => __('Merchants in :city want :item.'),
            'The khan\'s tax collectors are at the gate.' => __('The khan\'s tax collectors are at the gate.'),
            'Sickness among the camels.' => __('Sickness among the camels.'),
            'You carry :have provisions. With :animals this road needs :need.' => __('You carry :have provisions. With :animals this road needs :need.'),
            'The road to :city' => __('The road to :city'),
            'Shelter' => __('Shelter'),
            'Toll :count' => __('Toll :count'),
            'Toll on this road: :count silver.' => __('Toll on this road: :count silver.'),
            'Provisions for this road' => __('Provisions for this road'),
            'Cannot go' => __('Cannot go'),
            'Orders' => __('Orders'),
            'Orders in :city' => __('Orders in :city'),
            'Your orders' => __('Your orders'),
            ':count :item to :city' => __(':count :item to :city'),
            'Reward: :count silver' => __('Reward: :count silver'),
            'Deposit: :count silver, back when you deliver.' => __('Deposit: :count silver, back when you deliver.'),
            'Take the order' => __('Take the order'),
            'Taken' => __('Taken'),
            'Deliver' => __('Deliver'),
            'Drop' => __('Drop'),
            'You have :have of :count.' => __('You have :have of :count.'),
            'Dropping it loses your :count silver deposit.' => __('Dropping it loses your :count silver deposit.'),
            'You carry no orders yet. You can carry two.' => __('You carry no orders yet. You can carry two.'),
            'Bring the goods to the city on the order. You pay a deposit now and get it back with the reward.' => __('Bring the goods to the city on the order. You pay a deposit now and get it back with the reward.'),
            'Leaving now loses your order for :count :item.' => __('Leaving now loses your order for :count :item.'),
            'Your order for :count :item is lost.' => __('Your order for :count :item is lost.'),
            'Order delivered: :count silver.' => __('Order delivered: :count silver.'),
            'The khan\'s tax collectors took :count silver.' => __('The khan\'s tax collectors took :count silver.'),
            'The khan\'s tax collectors take :count silver when you leave.' => __('The khan\'s tax collectors take :count silver when you leave.'),
            'You already carry two orders.' => __('You already carry two orders.'),
            'That move already happened.' => __('That move already happened.'),
            'The :family family reached Almaliq.' => __('The :family family reached Almaliq.'),
            'Steppe' => __('Steppe'),
            'River' => __('River'),
            'Desert' => __('Desert'),
            'Road' => __('Road'),
            'Mountains' => __('Mountains'),
            'Raiders in the :land!' => __('Raiders in the :land!'),
            'Raiders! Your caravan ran for shelter at :stop.' => __('Raiders! Your caravan ran for shelter at :stop.'),
            'Raiders took half your silver and half your goods.' => __('Raiders took half your silver and half your goods.'),
            'Raiders in the :land, but your caravan got away safely.' => __('Raiders in the :land, but your caravan got away safely.'),
            'This tablet left the game. Choose your flag again.' => __('This tablet left the game. Choose your flag again.'),
            'You reached :city.' => __('You reached :city.'),
            'Another team took this flag.' => __('Another team took this flag.'),
            'Not enough silver.' => __('Not enough silver.'),
            'Your animals cannot carry more.' => __('Your animals cannot carry more.'),
            'Buy animals at the stable first.' => __('Buy animals at the stable first.'),
            'That is not sold here.' => __('That is not sold here.'),
            'Choose what to do first.' => __('Choose what to do first.'),
            'The game has not started yet.' => __('The game has not started yet.'),
            'You have none of that.' => __('You have none of that.'),
            'An ox-cart cannot climb into the mountains.' => __('An ox-cart cannot climb into the mountains.'),
            'That flag is already taken.' => __('That flag is already taken.'),
            'The game is full.' => __('The game is full.'),
            'This game has ended.' => __('This game has ended.'),
            'Pick your flag first.' => __('Pick your flag first.'),
            'This scene has no caravan game.' => __('This scene has no caravan game.'),
            'Linen' => __('Linen'),
            'Cloth' => __('Cloth'),
            'Furs' => __('Furs'),
            'Provisions' => __('Provisions'),
            'No animals' => __('No animals'),
            'Ox-cart' => __('Ox-cart'),
            'Horses' => __('Horses'),
            'Camels' => __('Camels'),
            'Donkeys' => __('Donkeys'),
            'Broken axle' => __('Broken axle'),
            'Mend it yourselves. Costs 2 provisions.' => __('Mend it yourselves. Costs 2 provisions.'),
            'Pay a wheelwright. Costs 3 silver.' => __('Pay a wheelwright. Costs 3 silver.'),
            'Leave a bale behind. Lose 1 good.' => __('Leave a bale behind. Lose 1 good.'),
            'Riders want a gift' => __('Riders want a gift'),
            'Give them silver. Costs 3 silver, or 1 with an interpreter.' => __('Give them silver. Costs 3 silver, or 1 with an interpreter.'),
            'Give them goods. Lose 1 good.' => __('Give them goods. Lose 1 good.'),
            'Refuse and ride on. Roll the die: 1 to 3 costs 1 heart.' => __('Refuse and ride on. Roll the die: 1 to 3 costs 1 heart.'),
            'A lame animal' => __('A lame animal'),
            'Rest and feed it. Costs 2 provisions.' => __('Rest and feed it. Costs 2 provisions.'),
            'Walk beside it. Lose 1 heart.' => __('Walk beside it. Lose 1 heart.'),
            'Buy a fresh animal. Costs 2 silver.' => __('Buy a fresh animal. Costs 2 silver.'),
            'The Volga' => __('The Volga'),
            'Take the ferry. Costs 2 silver.' => __('Take the ferry. Costs 2 silver.'),
            'Wait for a free cargo boat. Costs 2 provisions.' => __('Wait for a free cargo boat. Costs 2 provisions.'),
            'Swim across. Roll the die: 1 or 2 loses 1 good.' => __('Swim across. Roll the die: 1 or 2 loses 1 good.'),
            'The toll at Saray' => __('The toll at Saray'),
            'Pay the toll. Costs 3 silver, or 1 with an interpreter.' => __('Pay the toll. Costs 3 silver, or 1 with an interpreter.'),
            'Give them one good.' => __('Give them one good.'),
            'Show your pass. Roll the die: 5 or 6 and you are caught.' => __('Show your pass. Roll the die: 5 or 6 and you are caught.'),
            'Sandstorm' => __('Sandstorm'),
            'Shelter and wait. Costs 2 provisions.' => __('Shelter and wait. Costs 2 provisions.'),
            'Push on through. Lose 1 heart.' => __('Push on through. Lose 1 heart.'),
            'Hire a guide. Costs 2 silver.' => __('Hire a guide. Costs 2 silver.'),
            'The well is dry' => __('The well is dry'),
            'Buy water. Costs 2 silver.' => __('Buy water. Costs 2 silver.'),
            'Go thirsty. Lose 1 heart.' => __('Go thirsty. Lose 1 heart.'),
            'Dig for water. Roll the die: 1 to 3 costs 1 heart.' => __('Dig for water. Roll the die: 1 to 3 costs 1 heart.'),
            'Lost the track' => __('Lost the track'),
            'Search for it. Costs 2 provisions.' => __('Search for it. Costs 2 provisions.'),
            'Ask a herder. Free with an interpreter, else 2 silver.' => __('Ask a herder. Free with an interpreter, else 2 silver.'),
            'Guess the way. Roll the die: 1 or 2 costs 2 provisions.' => __('Guess the way. Roll the die: 1 or 2 costs 2 provisions.'),
            'Snow on the pass' => __('Snow on the pass'),
            'Wait for the thaw. Costs 2 provisions.' => __('Wait for the thaw. Costs 2 provisions.'),
            'Climb through the snow. Lose 1 heart.' => __('Climb through the snow. Lose 1 heart.'),
            'Pay a local guide. Costs 3 silver.' => __('Pay a local guide. Costs 3 silver.'),
            'Rock slide' => __('Rock slide'),
            'Climb over the rocks. Lose 1 heart.' => __('Climb over the rocks. Lose 1 heart.'),
            'Go the long way round. Costs 2 provisions.' => __('Go the long way round. Costs 2 provisions.'),
            'Herders with apples' => __('Herders with apples'),
            'Buy apples. 1 silver for 3 provisions.' => __('Buy apples. 1 silver for 3 provisions.'),
            'Trade one good for 6 provisions.' => __('Trade one good for 6 provisions.'),
            'Thank them and ride on.' => __('Thank them and ride on.'),
            'On the road' => __('On the road'),
            'Option C' => __('Option C'),
            'The die shows :n' => __('The die shows :n'),
            ':count silver' => __(':count silver'),
            ':count heart|:count hearts' => __(':count heart|:count hearts'),
            ':count provision|:count provisions' => __(':count provision|:count provisions'),
            ':count :item' => __(':count :item'),
            'You rolled :n.' => __('You rolled :n.'),
            'Caught! Your caravan is sent back.' => __('Caught! Your caravan is sent back.'),
            'Nothing happened. Your caravan rides on.' => __('Nothing happened. Your caravan rides on.'),
            'OK' => __('OK'),
            'What does your caravan do?' => __('What does your caravan do?'),
            'Caught!' => __('Caught!'),
            'Your caravan was sent back to :city. You lost one good, and your animals need food again.' => __('Your caravan was sent back to :city. You lost one good, and your animals need food again.'),
            'silver' => __('silver'),
            'You reached Almaliq' => __('You reached Almaliq'),
            'The game is over' => __('The game is over'),
            'Place :rank of :count' => __('Place :rank of :count'),
            'Waiting for the other caravans to arrive.' => __('Waiting for the other caravans to arrive.'),
            'This game has ended. Look at the class screen.' => __('This game has ended. Look at the class screen.'),
            'Hearts' => __('Hearts'),
            'Bag' => __('Bag'),
            'Tap a flag to choose your merchant family.' => __('Tap a flag to choose your merchant family.'),
            'Merchants of :city' => __('Merchants of :city'),
            'Once you are ready, this flag is yours for the whole game.' => __('Once you are ready, this flag is yours for the whole game.'),
            'Choose your merchant family' => __('Choose your merchant family'),
            'Waiting for the teacher to start' => __('Waiting for the teacher to start'),
            ':count team is ready|:count teams are ready' => __(':count team is ready|:count teams are ready'),
            'Not sold here' => __('Not sold here'),
            'Buy :item' => __('Buy :item'),
            'Sell :item' => __('Sell :item'),
            'Buy' => __('Buy'),
            'Sell' => __('Sell'),
            'You have :count' => __('You have :count'),
            'Bag: :load of :capacity goods' => __('Bag: :load of :capacity goods'),
            'No animals yet. Buy some at the stable to carry goods.' => __('No animals yet. Buy some at the stable to carry goods.'),
            'Provisions feed your animals on the road. They take no room in the bag.' => __('Provisions feed your animals on the road. They take no room in the bag.'),
            'Market' => __('Market'),
            'Village market' => __('Village market'),
            'Your animals cannot go there.' => __('Your animals cannot go there.'),
            'Your animals eat :count provision there.|Your animals eat :count provisions there.' => __('Your animals eat :count provision there.|Your animals eat :count provisions there.'),
            'Next stop: :name' => __('Next stop: :name'),
            'Not enough provisions for that stop. A caravan that cannot feed its animals is caught.' => __('Not enough provisions for that stop. A caravan that cannot feed its animals is caught.'),
            'Toll on the bridge: :price silver.' => __('Toll on the bridge: :price silver.'),
            'Something will happen on the way there.' => __('Something will happen on the way there.'),
            'A shelter from raiders.' => __('A shelter from raiders.'),
            'You are at :name' => __('You are at :name'),
            'Travel on' => __('Travel on'),
            'The road to Almaliq' => __('The road to Almaliq'),
            'cannot go' => __('cannot go'),
            'Carries :count goods' => __('Carries :count goods'),
            'Provisions per stop' => __('Provisions per stop'),
            'Sells your :animals first for :price silver.' => __('Sells your :animals first for :price silver.'),
            'Your animals' => __('Your animals'),
            'Buy for :price silver' => __('Buy for :price silver'),
            'You have no animals yet. Buy some to leave the city.' => __('You have no animals yet. Buy some to leave the city.'),
            'Your animals: :animals' => __('Your animals: :animals'),
            'They carry :count goods.' => __('They carry :count goods.'),
            'Sell for :price silver' => __('Sell for :price silver'),
            'Stable' => __('Stable'),
            'Inn' => __('Inn'),
            'Gate' => __('Gate'),
            'none yet' => __('none yet'),
            'Buy goods at the market and animals at the stable, then leave through the gate.' => __('Buy goods at the market and animals at the stable, then leave through the gate.'),
            'Hired' => __('Hired'),
            'Packed' => __('Packed'),
            'Interpreter' => __('Interpreter'),
            'Talks for you with riders and toll keepers. Some cards cost less.' => __('Talks for you with riders and toll keepers. Some cards cost less.'),
            'Spare axle' => __('Spare axle'),
            'Fixes a broken axle once, for free.' => __('Fixes a broken axle once, for free.'),
            'Your caravan rests in every city: your hearts are full again.' => __('Your caravan rests in every city: your hearts are full again.'),
            'Pace' => __('Pace'),
            'Normal' => __('Normal'),
            'Fast' => __('Fast'),
            'The usual provisions per stop.' => __('The usual provisions per stop.'),
            '1 provision less per stop. You lose 1 heart when you leave.' => __('1 provision less per stop. You lose 1 heart when you leave.'),
            'Rations' => __('Rations'),
            'Full' => __('Full'),
            'Half' => __('Half'),
            'Your animals eat their fill.' => __('Your animals eat their fill.'),
            'Half the provisions per stop. You lose 1 heart when you leave.' => __('Half the provisions per stop. You lose 1 heart when you leave.'),
            'Leave the city' => __('Leave the city'),
            'Leaving like this costs :count heart.|Leaving like this costs :count hearts.' => __('Leaving like this costs :count heart.|Leaving like this costs :count hearts.'),
            'Back to the square' => __('Back to the square'),
            'Opening the game' => __('Opening the game'),
            'The game could not be opened.' => __('The game could not be opened.'),
            'Try again' => __('Try again'),
            'Caravan game' => __('Caravan game'),
            'and :count more' => __('and :count more'),
            'End' => __('End'),
            'Raid' => __('Raid'),
            'Raid which land?' => __('Raid which land?'),
            'No connection. Try again.' => __('No connection. Try again.'),
            'This game has been closed.' => __('This game has been closed.'),
            'QR code to join the game' => __('QR code to join the game'),
            'Skip the game' => __('Skip the game'),
            ':count team|:count teams' => __(':count team|:count teams'),
            'Caught' => __('Caught'),
            'Finished' => __('Finished'),
            'Raid: :land. Nobody was on that road.' => __('Raid: :land. Nobody was on that road.'),
            'Raid: :land. :safe safe, :robbed robbed, :caught caught.' => __('Raid: :land. :safe safe, :robbed robbed, :caught caught.'),
            // Fix round 1 (2026-12-02): refusals, connection, road news, release, End confirm.
            'You can only do that in a city.' => __('You can only do that in a city.'),
            'Leave the city through the gate first.' => __('Leave the city through the gate first.'),
            'Your caravan is too tired for that. Choose a normal pace and full rations.' => __('Your caravan is too tired for that. Choose a normal pace and full rations.'),
            'Too many taps at once. Wait a moment.' => __('Too many taps at once. Wait a moment.'),
            'Reconnecting…' => __('Reconnecting…'),
            'You paid :count silver at the bridge.' => __('You paid :count silver at the bridge.'),
            'Your ox-cart stays behind in Otrar. You need new animals for the mountains.' => __('Your ox-cart stays behind in Otrar. You need new animals for the mountains.'),
            'Your spare axle fixed it. It is used up now.' => __('Your spare axle fixed it. It is used up now.'),
            'Your donkeys know the snow. Nothing happens.' => __('Your donkeys know the snow. Nothing happens.'),
            'Raiders found nothing to take.' => __('Raiders found nothing to take.'),
            'This game is full. Ask your teacher.' => __('This game is full. Ask your teacher.'),
            'Your caravan was caught: it has :count heart. Arrive in the next city to rest.|Your caravan was caught: it has :count hearts. Arrive in the next city to rest.' => __('Your caravan was caught: it has :count heart. Arrive in the next city to rest.|Your caravan was caught: it has :count hearts. Arrive in the next city to rest.'),
            'End the game for every team?' => __('End the game for every team?'),
            'End the game' => __('End the game'),
            'Let this team join again on another tablet' => __('Let this team join again on another tablet'),
            'Or go to :url and type the code' => __('Or go to :url and type the code'),
            'Cancel' => __('Cancel'),
            // Fix round 2: arrived, family money, a team moved to another tablet, the class waiting.
            'Your caravan has reached Almaliq.' => __('Your caravan has reached Almaliq.'),
            'Your family sent :count silver. Buy animals at the stable.' => __('Your family sent :count silver. Buy animals at the stable.'),
            'Your teacher moved your team to another tablet.' => __('Your teacher moved your team to another tablet.'),
            'This team plays on another tablet now.' => __('This team plays on another tablet now.'),
            'Raiders took :silver silver and :count good.|Raiders took :silver silver and :count goods.' => __('Raiders took :silver silver and :count good.|Raiders took :silver silver and :count goods.'),
        ];
    }
}
