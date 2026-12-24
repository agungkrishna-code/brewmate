import type { Language } from '@/i18n';
import { GUIDE_ARTICLES_ID } from './guide-id';

/**
 * Offline brew guide.
 *
 * The content works for any dripper and any grinder unless an article names one.
 * Numbers are starting references taken from the sources listed
 * on each article, not universal rules. Keep the wording plain and specific.
 */

export type GuideBlock =
  | { type: 'paragraph'; text: string }
  | { type: 'bullets'; items: string[] }
  | { type: 'steps'; items: { label: string; title: string; text: string }[] }
  | { type: 'table'; rows: { label: string; value: string; hint?: string }[] }
  | { type: 'note'; text: string };

export interface GuideSection {
  heading: string;
  blocks: GuideBlock[];
}

export interface GuideSource {
  label: string;
  detail: string;
}

export interface GuideArticle {
  slug: string;
  title: string;
  summary: string;
  sections: GuideSection[];
  sources: GuideSource[];
}

export const GUIDE_ARTICLES: GuideArticle[] = [
  {
    slug: 'v60-basics',
    title: 'Pour-over, step by step',
    summary: 'A repeatable one-cup recipe and the reason behind each stage.',
    sections: [
      {
        heading: 'What a pour-over does',
        blocks: [
          {
            type: 'paragraph',
            text: 'A dripper, a paper filter and gravity. Water passes through the coffee bed once, so grind, pour and filter all shape the cup. It is less forgiving than a French press, but it is easier to repeat once you keep the variables still.',
          },
          {
            type: 'paragraph',
            text: 'Paper catches most oils and fine particles. That is where the clean, defined cup comes from, and why a small change in grind shows up quickly in taste.',
          },
          {
            type: 'paragraph',
            text: 'The recipe below was written for a V60. It is a fair first brew on other cone and flat-bottom drippers too; the library has recipes made for each of them.',
          },
        ],
      },
      {
        heading: 'A reliable starting point',
        blocks: [
          {
            type: 'table',
            rows: [
              { label: 'Coffee', value: '15 g' },
              { label: 'Water', value: '250 g' },
              { label: 'Ratio', value: '1:16.7' },
              {
                label: 'Grind',
                value: 'Medium-fine',
                hint: 'Close to table salt. Start there and let taste decide.',
              },
              {
                label: 'Water temperature',
                value: '92 to 96°C',
                hint: 'Hotter for light roasts, cooler for dark roasts.',
              },
              {
                label: 'Total time',
                value: 'About 3:00',
                hint: 'A clue, not a target. A good cup can finish earlier or later.',
              },
            ],
          },
          {
            type: 'note',
            text: 'Brewmate’s calculator starts at 15 g and 240 g (1:16). The 250 g version above is the same method at a slightly wider ratio. Pick one as your baseline and keep it still while you dial in.',
          },
        ],
      },
      {
        heading: 'The pour',
        blocks: [
          {
            type: 'steps',
            items: [
              {
                label: '0:00',
                title: 'Bloom',
                text: 'Pour 50 g, then swirl gently so every ground is wet. Wait until 0:45.',
              },
              {
                label: '0:45',
                title: 'First pour',
                text: 'Pour in slow circles to 100 g.',
              },
              {
                label: '1:10',
                title: 'Second pour',
                text: 'Pour to 150 g.',
              },
              {
                label: '1:30',
                title: 'Third pour',
                text: 'Pour to 200 g.',
              },
              {
                label: '1:50',
                title: 'Final pour',
                text: 'Pour to 250 g, then give the brewer one gentle swirl.',
              },
              {
                label: '2:00',
                title: 'Drawdown',
                text: 'Stop pouring and let the bed drain. Aim for a flat bed and a finish near 3:00.',
              },
            ],
          },
          {
            type: 'note',
            text: 'This structure follows James Hoffmann’s one-cup V60 method. The numbers are a reference, not a rule.',
          },
        ],
      },
      {
        heading: 'Why each stage exists',
        blocks: [
          {
            type: 'bullets',
            items: [
              'The bloom gives trapped carbon dioxide a way out, so water can reach the grounds evenly.',
              'Pulse pours add agitation, then let the bed settle. That is more even than one long pour.',
              'A gentle swirl levels the bed and keeps the water path uniform. Do not stir hard.',
              'A flat bed at the end is a useful sign that the pour was even.',
            ],
          },
        ],
      },
      {
        heading: 'If the cup is not right',
        blocks: [
          {
            type: 'paragraph',
            text: 'Change one thing at a time, starting with grind. Keep dose, water, temperature and pour timing fixed so you can tell what helped.',
          },
          {
            type: 'paragraph',
            text: 'If the cup is sour and thin, grind finer. If it is bitter and drying, grind coarser. The dial-in article has a fuller table.',
          },
        ],
      },
    ],
    sources: [
      {
        label: 'James Hoffmann, A Better 1 Cup V60 Technique',
        detail: 'Hario USA recipe notes and the 2022 video walkthrough.',
      },
      {
        label: 'Specialty Coffee Association, Golden Cup Standard',
        detail: 'Brew ratio, strength and extraction reference ranges.',
      },
    ],
  },
  {
    slug: 'dial-in-grind',
    title: 'Dial in the grind',
    summary: 'Use the cup and the drawdown to move the grind in the right direction.',
    sections: [
      {
        heading: 'Keep the baseline still',
        blocks: [
          {
            type: 'paragraph',
            text: 'Grind is the biggest lever you can change at home. Make it the only thing that moves for three brews in a row. Keep dose, water, temperature and pour schedule the same.',
          },
          {
            type: 'bullets',
            items: [
              'Write down the setting, the drawdown time and one word about the taste.',
              'Move one small step: a click or two, or half a number on a numbered dial.',
              'Taste the cup after it has cooled a little. Very hot coffee hides sweetness and finish.',
            ],
          },
        ],
      },
      {
        heading: 'Read the cup',
        blocks: [
          {
            type: 'table',
            rows: [
              {
                label: 'Sour, thin, finishes before 2:30',
                value: 'Grind finer',
                hint: 'The water is moving through too quickly to pull enough sweetness.',
              },
              {
                label: 'Balanced, finishes 2:45 to 3:30',
                value: 'Keep the setting',
                hint: 'Time is in a useful place. Let taste decide from here.',
              },
              {
                label: 'Bitter, dry, finishes after 3:45',
                value: 'Grind coarser',
                hint: 'The bed is holding water too long, or there are too many fines.',
              },
              {
                label: 'Sour and bitter at once',
                value: 'Pour gentler first',
                hint: 'This usually points to channeling. Swirl after the bloom, keep the stream off the paper, then adjust grind.',
              },
              {
                label: 'Weak but pleasant',
                value: 'Tighten the ratio',
                hint: 'Strength is a ratio problem, not an extraction problem.',
              },
              {
                label: 'Heavy but pleasant',
                value: 'Widen the ratio',
                hint: 'Add a little water rather than changing the grind.',
              },
            ],
          },
        ],
      },
      {
        heading: 'On your grinder',
        blocks: [
          {
            type: 'paragraph',
            text: 'Every recipe names a grind size instead of a number, because no two grinder models share a scale. Brewmate looks up that size inside the range of the grinder you use and shows where to start.',
          },
          {
            type: 'table',
            rows: [
              {
                label: 'Medium-fine',
                value: 'The finest part of the range',
                hint: 'Like table salt. Most one-cup recipes start here.',
              },
              {
                label: 'Medium',
                value: 'The middle of the range',
                hint: 'Like beach sand. Common for flat-bottom drippers and the Switch.',
              },
              {
                label: 'Medium-coarse',
                value: 'The coarsest part of the range',
                hint: 'Like coarse sand. For bigger doses and many small pours.',
              },
              {
                label: 'Coarse',
                value: 'The end of the range and beyond',
                hint: 'Like coarse sea salt. The 4:6 method uses it.',
              },
            ],
          },
          {
            type: 'paragraph',
            text: 'Once you save your own working range, Brewmate uses that instead. Your notes know your burrs better than any published number.',
          },
          {
            type: 'note',
            text: 'Never copy a click number from one grinder model to another. The same number means a different grind.',
          },
        ],
      },
      {
        heading: 'When to stop',
        blocks: [
          {
            type: 'paragraph',
            text: 'Stop when sweetness and finish are balanced for your taste. A cup that finishes at 3:40 and tastes clean is not a problem to fix. The clock is evidence, not a target.',
          },
        ],
      },
    ],
    sources: [
      {
        label: 'BaristaPath, How to dial in grind size for pour over',
        detail: 'Baseline method and V60 time windows.',
      },
      {
        label: 'Coffee Brew Guide, V60 recipe and troubleshooting',
        detail: 'Drawdown table and common fixes.',
      },
      {
        label: 'Salford Roasters, V60 troubleshooting without guessing',
        detail: 'The one-change-at-a-time loop.',
      },
      {
        label: 'Brewmate',
        detail: 'How a grind size is placed inside a grinder’s range.',
      },
    ],
  },
  {
    slug: 'water-and-ratio',
    title: 'Water, ratio and temperature',
    summary: 'What changes strength, what changes extraction, and what to leave alone.',
    sections: [
      {
        heading: 'Ratio sets strength',
        blocks: [
          {
            type: 'paragraph',
            text: 'Ratio is coffee to water by weight. A tighter ratio such as 1:15 tastes heavier. A wider ratio such as 1:17 tastes lighter. It changes concentration more than it changes extraction.',
          },
          {
            type: 'table',
            rows: [
              { label: 'Typical pour-over range', value: '1:15 to 1:17' },
              { label: '15 g coffee at 1:16', value: '240 g water' },
              { label: '15 g coffee at 1:16.7', value: '250 g water' },
              {
                label: 'SCA Golden Cup reference',
                value: '55 g per litre, plus or minus 10%',
                hint: 'That is roughly 1:16.6 to 1:20 by weight.',
              },
            ],
          },
          {
            type: 'note',
            text: 'Do not use ratio to fix sour or bitter coffee. Fix extraction with grind first, then use ratio to adjust strength.',
          },
        ],
      },
      {
        heading: 'Temperature',
        blocks: [
          {
            type: 'paragraph',
            text: 'The SCA reference is 92 to 96°C at the point where water meets coffee. A kettle loses a few degrees in the air and in a cold brewer, so preheat the dripper and filter.',
          },
          {
            type: 'table',
            rows: [
              {
                label: 'Light roast',
                value: '94 to 96°C',
                hint: 'Dense beans need more energy to give up sweetness.',
              },
              {
                label: 'Medium roast',
                value: '92 to 94°C',
                hint: 'A safe middle for most washed coffees.',
              },
              {
                label: 'Dark roast',
                value: '88 to 92°C',
                hint: 'Cooler water keeps roast bitterness in check.',
              },
            ],
          },
        ],
      },
      {
        heading: 'Water quality',
        blocks: [
          {
            type: 'paragraph',
            text: 'Coffee is mostly water. Filtered water without chlorine is the simplest upgrade. Very hard water can mute acidity and make bitterness sharper. Very soft water can taste flat and empty.',
          },
          {
            type: 'bullets',
            items: [
              'The SCA water guidance puts total hardness around 50 to 175 ppm and alkalinity around 40 to 70 ppm, with a pH near 7.',
              'If your tap water is very hard, try a jug filter for one brew and compare. If sweetness appears, keep the filter.',
              'Do not use distilled water on its own. It lacks the minerals that help extraction.',
            ],
          },
        ],
      },
      {
        heading: 'What to change when',
        blocks: [
          {
            type: 'table',
            rows: [
              {
                label: 'Balanced but too weak',
                value: 'Tighten the ratio',
                hint: 'Try 1:15 or 1:15.5 before changing anything else.',
              },
              {
                label: 'Balanced but too heavy',
                value: 'Widen the ratio',
                hint: 'Try 1:17 or add 10 to 20 g of water.',
              },
              {
                label: 'Sharp and underdeveloped',
                value: 'Hotter water or finer grind',
                hint: 'Change one at a time. Grind usually has the bigger effect.',
              },
              {
                label: 'Harsh and drying',
                value: 'Cooler water or coarser grind',
                hint: 'If the drawdown is also slow, grind coarser first.',
              },
            ],
          },
        ],
      },
    ],
    sources: [
      {
        label: 'Specialty Coffee Association, Golden Cup Standard',
        detail: '55 g per litre, 92 to 96°C, extraction 18 to 22 percent.',
      },
      {
        label: 'SCA water standards summary',
        detail: 'Hardness, alkalinity and pH guidance.',
      },
      {
        label: 'Salford Roasters, V60 troubleshooting without guessing',
        detail: 'Water quality and the order of adjustments.',
      },
    ],
  },
  {
    slug: 'taste-troubleshooting',
    title: 'Read the cup, fix one thing',
    summary: 'A short tasting vocabulary and the first change to try for each fault.',
    sections: [
      {
        heading: 'Name the problem',
        blocks: [
          {
            type: 'bullets',
            items: [
              'Sour is sharp, prickly and unfinished. It often comes with a thin body.',
              'Bitter is drying and harsh, like over-steeped tea. It lingers in a heavy way.',
              'Weak or hollow means the cup is thin and missing sweetness. It is a strength problem before it is an extraction problem.',
              'Flat or dull means no sparkle and no sweetness. Check water, freshness and agitation before chasing grind.',
            ],
          },
        ],
      },
      {
        heading: 'The first change',
        blocks: [
          {
            type: 'table',
            rows: [
              {
                label: 'Sour and thin, fast drawdown',
                value: 'Grind finer',
                hint: 'Then keep the pour steady. Do not add a panic swirl.',
              },
              {
                label: 'Bitter and dry, slow drawdown',
                value: 'Grind coarser',
                hint: 'Pour lower and gentler. Reduce the final swirl.',
              },
              {
                label: 'Sour and bitter together',
                value: 'Fix channeling',
                hint: 'Wet the whole bed at the bloom, pour in circles and keep the stream off the paper.',
              },
              {
                label: 'Weak but pleasant',
                value: 'Tighten the ratio',
                hint: 'Try 1:15 instead of 1:16.',
              },
              {
                label: 'Papery or flat',
                value: 'Rinse the filter',
                hint: 'Also check the roast date. Stale coffee cannot be brewed back to life.',
              },
              {
                label: 'Muddy or silty',
                value: 'Agitate less',
                hint: 'Fewer pours, a softer stream and a gentler swirl.',
              },
            ],
          },
        ],
      },
      {
        heading: 'The three-brew loop',
        blocks: [
          {
            type: 'steps',
            items: [
              {
                label: '1',
                title: 'Brew a baseline',
                text: 'Use the same dose, water, temperature and pour schedule. Write one sentence about the fault.',
              },
              {
                label: '2',
                title: 'Change the grind',
                text: 'Move one small step in the direction the taste points. Brew again with everything else fixed.',
              },
              {
                label: '3',
                title: 'Adjust agitation',
                text: 'If the grind helped but did not finish the job, make the pour gentler or add one controlled swirl.',
              },
            ],
          },
          {
            type: 'note',
            text: 'Most faults improve within three brews when only one variable moves at a time.',
          },
        ],
      },
      {
        heading: 'Common mistakes',
        blocks: [
          {
            type: 'bullets',
            items: [
              'Changing dose, temperature and grind in the same brew. You will not know which change helped.',
              'Judging the cup while it is still very hot. Sweetness shows up as it cools.',
              'Using stale beans. Freshly ground coffee from a recently roasted bag behaves more predictably.',
              'Pouring hard into the centre. It digs a crater and pushes water through one path.',
            ],
          },
        ],
      },
    ],
    sources: [
      {
        label: 'Salford Roasters, V60 troubleshooting without guessing',
        detail: 'Taste vocabulary and the order of adjustments.',
      },
      {
        label: 'Coffee Brew Guide, V60 troubleshooting table',
        detail: 'Symptom, likely cause and first change.',
      },
      {
        label: 'BaristaPath, How to dial in grind size for pour over',
        detail: 'Dial-in loop and time clues.',
      },
    ],
  },
  {
    slug: 'beans-and-freshness',
    title: 'Beans: rest, store, grind',
    summary: 'Why a bag tastes different in week one, week three and week eight.',
    sections: [
      {
        heading: 'Rest after roast',
        blocks: [
          {
            type: 'paragraph',
            text: 'Coffee releases carbon dioxide for days after roasting. Too much gas gets in the way of water, so a very fresh bag can taste sharp, hollow or uneven. Most roasters suggest resting filter coffee for at least five to seven days.',
          },
          {
            type: 'table',
            rows: [
              {
                label: '0 to 3 days',
                value: 'Too fresh',
                hint: 'Expect an explosive bloom and an uneven cup. Wait if you can.',
              },
              {
                label: '5 to 14 days',
                value: 'Opening window',
                hint: 'A practical start for filter. Flavour is lively but still settling.',
              },
              {
                label: '2 to 6 weeks',
                value: 'Peak window',
                hint: 'Many filter coffees taste sweetest and most complete here.',
              },
              {
                label: 'After 6 weeks',
                value: 'Declining',
                hint: 'Still drinkable, but aroma and complexity fade. Grind and ratio may need a nudge.',
              },
            ],
          },
          {
            type: 'note',
            text: 'Roasters differ. Dark roasts usually settle faster. Anaerobic and carbonic coffees often need longer. Taste the bag across the week instead of trusting one number.',
          },
        ],
      },
      {
        heading: 'Store it well',
        blocks: [
          {
            type: 'bullets',
            items: [
              'Keep beans in an airtight bag or container with a one-way valve if you have one.',
              'Store in a cool, dark, dry place. Heat, light and moisture speed up staling.',
              'Do not keep beans in the fridge. They pick up smells and condensation.',
              'For long storage, freeze whole beans in single-brew portions and let them thaw sealed.',
              'Grind just before brewing. Ground coffee loses aroma within minutes.',
            ],
          },
        ],
      },
      {
        heading: 'What to record',
        blocks: [
          {
            type: 'paragraph',
            text: 'A bean record is useful when it answers the questions you will ask next month. The roast date matters more than the purchase date. Process and roast level explain why two coffees need different grinds.',
          },
          {
            type: 'bullets',
            items: [
              'Roast date, so you know where the bag sits in its rest window.',
              'Process and roast level, because they change how easily coffee extracts.',
              'Origin, region and variety, so you can find the perky or heavy cup again.',
              'Tasting notes in your own words. “Brown sugar and orange peel” is more useful than a score.',
            ],
          },
        ],
      },
      {
        heading: 'The bag changes as it ages',
        blocks: [
          {
            type: 'paragraph',
            text: 'A setting that was perfect in week two may taste different in week five. Re-dial rather than assuming the old number still applies. Change the grind by one small step and taste before changing anything else.',
          },
        ],
      },
    ],
    sources: [
      {
        label: 'Partners Coffee, Coffee resting and degassing',
        detail: 'Rest windows for filter and espresso.',
      },
      {
        label: 'Nordic Brew Lab, Resting coffee',
        detail: 'Filter peak window and storage guidance.',
      },
      {
        label: 'Takumi Brewing Lab, Coffee freshness and storage',
        detail: 'Age phases and whole-bean storage.',
      },
    ],
  },
  {
    slug: 'pour-technique',
    title: 'Pouring that extracts evenly',
    summary: 'Low spout, slow circles, a calm bed, and one swirl at the end.',
    sections: [
      {
        heading: 'Low spout, steady stream',
        blocks: [
          {
            type: 'paragraph',
            text: 'A continuous stream from a low spout agitates the bed. A stream that breaks in the air drops its energy before it lands. Keep the spout close to the water and pour at roughly five grams per second.',
          },
          {
            type: 'paragraph',
            text: 'A gooseneck kettle makes this easier, but it is not essential. What matters is a controlled stream you can repeat.',
          },
        ],
      },
      {
        heading: 'Circles, not a jet',
        blocks: [
          {
            type: 'bullets',
            items: [
              'Pour in slow circles from the centre outwards and back.',
              'Keep the stream off the paper. Water that runs down the filter bypasses the coffee.',
              'Do not drill into one spot. It digs a crater and creates a fast path through the bed.',
              'Leave a little room at the top of the cone. If the slurry reaches the rim, the grind may be too fine.',
            ],
          },
        ],
      },
      {
        heading: 'Bloom with a swirl',
        blocks: [
          {
            type: 'paragraph',
            text: 'Wet all the grounds, then swirl the brewer gently. The goal is to mix water and coffee, not to send grounds up the paper. A gentle swirl also helps the bed settle before the main pours.',
          },
        ],
      },
      {
        heading: 'Pulse, then let it settle',
        blocks: [
          {
            type: 'paragraph',
            text: 'Short pulses of about 50 g add agitation, then give the bed a moment to settle. That cycle is more even than one long pour, and it keeps the slurry temperature stable in a small brew.',
          },
        ],
      },
      {
        heading: 'Finish flat',
        blocks: [
          {
            type: 'paragraph',
            text: 'After the final pour, give the brewer one gentle swirl and let it drain. A flat bed is a good sign. A high ring of grounds on the paper usually means the pour reached the edge.',
          },
          {
            type: 'note',
            text: 'If the cup tastes sour and bitter at the same time, suspect channeling before you change the grind. Slow the pour and even out the bed first.',
          },
        ],
      },
    ],
    sources: [
      {
        label: 'James Hoffmann, A Better 1 Cup V60 Technique',
        detail: 'Pour height, flow rate and pulse structure.',
      },
      {
        label: 'Coffee Brew Guide, V60 recipe',
        detail: 'Bed level, paper contact and channeling signs.',
      },
    ],
  },
  {
    slug: 'grinder-calibration',
    title: 'Calibrate your grinder',
    summary: 'Find zero, set a working range, and keep notes in the grinder’s own units.',
    sections: [
      {
        heading: 'Find zero',
        blocks: [
          {
            type: 'paragraph',
            text: 'Hand grinder settings count up from the point where the burrs close. If that point is off, every number you copy from a recipe or a chart is off by the same amount.',
          },
          {
            type: 'steps',
            items: [
              {
                label: '1',
                title: 'Start open and empty',
                text: 'Set the grinder well coarser than you need. Brush out old grounds and leave no beans inside.',
              },
              {
                label: '2',
                title: 'Close slowly',
                text: 'Turn finer without force until the burrs stop turning freely. That is zero.',
              },
              {
                label: '3',
                title: 'Count up from there',
                text: 'Open the grinder to your setting, counting clicks or turns. On a numbered dial, check that it reads 0 at this point.',
              },
            ],
          },
          {
            type: 'note',
            text: 'On an electric grinder, follow the maker’s instructions. Do not run the motor with the burrs touching.',
          },
        ],
      },
      {
        heading: 'Set a working range',
        blocks: [
          {
            type: 'paragraph',
            text: 'A working range is the window that tastes good for the coffee you brew most. It is not a universal setting. Start inside the pour-over range if Brewmate shows one, brew, then move one small step at a time.',
          },
          {
            type: 'steps',
            items: [
              {
                label: '1',
                title: 'Brew a baseline',
                text: 'Use a recipe you trust and change nothing else.',
              },
              {
                label: '2',
                title: 'Taste and move',
                text: 'Finer for sour and thin, coarser for bitter and dry.',
              },
              {
                label: '3',
                title: 'Record the window',
                text: 'Save the low and high ends in Brewmate so the next bag starts from somewhere real.',
              },
            ],
          },
        ],
      },
      {
        heading: 'Three ways to read a setting',
        blocks: [
          {
            type: 'table',
            rows: [
              {
                label: 'Clicks from zero',
                value: 'Comandante C40: 18 to 35 clicks',
                hint: 'You count every click from the closed position.',
              },
              {
                label: 'Number on the dial',
                value: 'TIMEMORE S5 Pro: 5 to 8 on the dial',
                hint: 'You read the number that is printed on the grinder.',
              },
              {
                label: 'Full rotations',
                value: 'TIMEMORE C3 ESP Pro: 1.4 to 2.0 turns',
                hint: 'You count whole turns from the closed position.',
              },
            ],
          },
          {
            type: 'paragraph',
            text: 'Ranges marked as the maker’s come from the company that builds the grinder. Ranges marked as tested come from published reviews and charts. When we found neither, Brewmate says so instead of guessing.',
          },
          {
            type: 'note',
            text: 'Brewmate never converts a setting between models. A click on one grinder is not a click on the other.',
          },
        ],
      },
      {
        heading: 'Keep the notes useful',
        blocks: [
          {
            type: 'bullets',
            items: [
              'Write the setting in the grinder’s own unit, not in microns.',
              'Add the coffee and roast date, so you know which bag the setting belonged to.',
              'Note the taste in one or two words. “Sweet, round” is enough.',
              'When you change beans, start from the middle of your range and re-dial.',
            ],
          },
        ],
      },
    ],
    sources: [
      {
        label: 'Comandante, frequently asked questions',
        detail: 'C40 click range for pour-over.',
      },
      {
        label: 'TIMEMORE, Chestnut S5 Pro product page',
        detail: 'Pour-over reference on the dial.',
      },
      {
        label: 'The Coffee Chronicler, grind size chart',
        detail: 'Tested ranges, including the C3 ESP Pro.',
      },
      {
        label: 'BaristaPath, How to dial in grind size',
        detail: 'One-variable dial-in method.',
      },
    ],
  },
  {
    slug: 'four-six-method',
    title: 'The 4:6 method, explained',
    summary: 'Tetsu Kasuya’s five-pour framework for balancing sweetness and strength.',
    sections: [
      {
        heading: 'The idea',
        blocks: [
          {
            type: 'paragraph',
            text: 'The 4:6 method splits the water into two parts. The first 40 percent, poured in two stages, balances sweetness and acidity. The last 60 percent, poured in one to three stages, sets strength and body.',
          },
          {
            type: 'paragraph',
            text: 'It uses a coarser grind and a longer, pulse-based pour than the Hoffmann one-cup recipe. The pauses matter: each pour should finish draining before the next one starts.',
          },
        ],
      },
      {
        heading: 'Reference recipe',
        blocks: [
          {
            type: 'table',
            rows: [
              { label: 'Coffee', value: '20 g' },
              { label: 'Water', value: '300 g' },
              { label: 'Ratio', value: '1:15' },
              { label: 'Grind', value: 'Coarse', hint: 'Coarser than a typical V60 starting point.' },
              { label: 'Water temperature', value: '92°C' },
              { label: 'Total time', value: 'About 3:30' },
            ],
          },
        ],
      },
      {
        heading: 'The five pours',
        blocks: [
          {
            type: 'steps',
            items: [
              { label: '0:00', title: 'First pour', text: 'Pour to 50 g.' },
              { label: '0:45', title: 'Second pour', text: 'Pour to 120 g. This completes the first 40 percent.' },
              { label: '1:30', title: 'Third pour', text: 'Pour to 180 g.' },
              { label: '2:10', title: 'Fourth pour', text: 'Pour to 240 g.' },
              { label: '2:40', title: 'Final pour', text: 'Pour to 300 g. Let it drain, then lift the dripper off at 3:30.' },
            ],
          },
        ],
      },
      {
        heading: 'Adjust the first 40 percent',
        blocks: [
          {
            type: 'bullets',
            items: [
              'First pour 40 g, second 80 g: sweeter and less acidic.',
              'First pour 60 g, second 60 g: balanced. The recipe above, 50 g then 70 g, leans slightly sweet.',
              'First pour 80 g, second 40 g: brighter and more acidic.',
            ],
          },
        ],
      },
      {
        heading: 'Adjust the last 60 percent',
        blocks: [
          {
            type: 'bullets',
            items: [
              'One pour of 180 g: lighter body and a cleaner finish.',
              'Two pours of 90 g: medium strength and body.',
              'Three pours of 60 g: fuller body and a stronger cup.',
            ],
          },
        ],
      },
      {
        heading: 'Grind and timing',
        blocks: [
          {
            type: 'paragraph',
            text: 'If the bed drains too slowly, go coarser. If each pour drains before the next one is due, go finer. Keep the pour schedule fixed while you adjust the grind so the comparison is fair.',
          },
          {
            type: 'note',
            text: 'This is a framework, not a fixed recipe. Change the split, not every variable at once.',
          },
        ],
      },
    ],
    sources: [
      {
        label: 'Hario Europe, Tetsu Kasuya V60 recipe',
        detail: '20 g coffee, 300 g water, five pours, 3:30 finish.',
      },
      {
        label: 'Honest Coffee Guide, 4:6 method',
        detail: 'How the 40 percent and 60 percent splits change the cup.',
      },
    ],
  },
  {
    slug: 'choose-a-dripper',
    title: 'Which dripper does what',
    summary: 'Cone, flat bottom, valve or thick paper, and what each asks of you.',
    sections: [
      {
        heading: 'Cone or flat bottom',
        blocks: [
          {
            type: 'paragraph',
            text: 'A cone gathers the coffee into a deep bed that drains through one opening. A flat bottom spreads it into a shallow, even layer. Roasters often describe the flat bottom as more forgiving and the cone as more sensitive to how you pour.',
          },
          {
            type: 'table',
            rows: [
              {
                label: 'V60',
                value: 'Cone, one large hole',
                hint: 'The grind and your pour control the flow. Most recipes are written for it.',
              },
              {
                label: 'Origami',
                value: 'Ribbed cone',
                hint: 'Takes cone or wave papers, so it can brew either way.',
              },
              {
                label: 'Kalita Wave',
                value: 'Flat bottom, three small holes',
                hint: 'The small holes slow the flow and even it out.',
              },
              {
                label: 'Orea',
                value: 'Flat bottom, fast flow',
                hint: 'The V4 has four swappable bottoms that change the flow.',
              },
              {
                label: 'Chemex',
                value: 'Cone with heavy paper',
                hint: 'A very clean cup. Grind a little coarser so it does not stall.',
              },
              {
                label: 'Hario Switch',
                value: 'Cone with a valve',
                hint: 'Closed it steeps, open it drains. See the Switch article.',
              },
            ],
          },
        ],
      },
      {
        heading: 'Moving a recipe to another dripper',
        blocks: [
          {
            type: 'bullets',
            items: [
              'Keep dose, water and temperature. Change the grind first.',
              'If it drains much slower than the recipe, grind coarser. If it runs through too fast, grind finer.',
              'Expect a different finish time. Judge the cup, not the clock.',
              'Use the paper made for your dripper, and rinse it before you brew.',
            ],
          },
        ],
      },
      {
        heading: 'If you only have one',
        blocks: [
          {
            type: 'paragraph',
            text: 'Any of them makes a very good cup. Filter the library by your dripper, brew one recipe three times, and learn how it behaves before you buy another.',
          },
          {
            type: 'note',
            text: 'Brewmate names drippers and makers so you know what a recipe was written for. None of them is affiliated with the app.',
          },
        ],
      },
    ],
    sources: [
      {
        label: 'Ozone Coffee, Kalita Wave brew guide',
        detail: 'Flat bottom against cone, three-hole base and wave papers.',
      },
      {
        label: 'ORIGAMI, All about the Origami dripper',
        detail: 'Ribs, and cone or wave papers.',
      },
      {
        label: 'OREA, V4 guides',
        detail: 'The four bottoms and which recipe uses which.',
      },
      {
        label: 'Chemex, Materials and process',
        detail: 'Heavy filter paper.',
      },
    ],
  },
  {
    slug: 'switch-technique',
    title: 'Using the Switch valve',
    summary: 'When to hold the water, when to let it go, and what that does to the cup.',
    sections: [
      {
        heading: 'Two brewers in one',
        blocks: [
          {
            type: 'paragraph',
            text: 'With the valve open, a Switch behaves like a V60: water runs through the bed and leaves. With the valve closed, the coffee steeps in all of the water, much like a French press with a paper filter.',
          },
          {
            type: 'bullets',
            items: [
              'Percolation, valve open: clearer, and more dependent on your pour.',
              'Immersion, valve closed: rounder and easier to repeat, because the time does the work.',
              'Most Switch recipes use both.',
            ],
          },
        ],
      },
      {
        heading: 'Three patterns to try',
        blocks: [
          {
            type: 'table',
            rows: [
              {
                label: 'Open, then closed',
                value: 'Weihong Zhang, everyday',
                hint: 'Bloom with the valve open, close it at 0:40, pour the rest and open at 2:00.',
              },
              {
                label: 'Closed, open, closed',
                value: 'Ole Kristian Bøen',
                hint: 'Steep the bloom, let one pour run through, then steep again.',
              },
              {
                label: 'Open, open, closed and cooler',
                value: 'Tetsu Kasuya, hybrid',
                hint: 'Two pours run through hot. The last one steeps in much cooler water.',
              },
            ],
          },
        ],
      },
      {
        heading: 'Good habits',
        blocks: [
          {
            type: 'bullets',
            items: [
              'Check the valve before you pour. A closed valve you forgot is the most common mistake.',
              'Do not fill past the rim while the valve is closed. The water has nowhere to go.',
              'Open the valve gently and let it drain without stirring.',
              'If the drain after steeping is slow, grind coarser.',
            ],
          },
          {
            type: 'note',
            text: 'During a brew, Brewmate tells you when to open and close the valve, and names the change one stage ahead.',
          },
        ],
      },
    ],
    sources: [
      {
        label: 'Homegrounds, Coffee brew timer',
        detail: 'Zhang and Bøen Switch recipes.',
      },
      {
        label: 'Honest Coffee Guide, Tetsu Kasuya hybrid method',
        detail: 'Valve order and cooler last pour.',
      },
    ],
  },
  {
    slug: 'iced-pour-over',
    title: 'Iced pour-over',
    summary: 'Brew strong and hot onto ice, and count the ice as water.',
    sections: [
      {
        heading: 'The idea',
        blocks: [
          {
            type: 'paragraph',
            text: 'Hot water pulls out aroma and acidity that cold water leaves behind. Brewing straight onto ice keeps them and cools the coffee at once. The ice melts into the cup, so part of your water has to be ice from the start.',
          },
        ],
      },
      {
        heading: 'Split the water',
        blocks: [
          {
            type: 'table',
            rows: [
              {
                label: 'James Hoffmann',
                value: '300 g hot + 200 g ice',
                hint: '32.5 g coffee. Ice is 40 percent of the water.',
              },
              {
                label: 'Partners Coffee',
                value: '200 g hot + 100 g ice',
                hint: '20 g coffee. Ice is one third of the water.',
              },
              {
                label: 'OREA',
                value: '160 g hot + 140 g ice',
                hint: '18 g coffee. Ice is almost half of the water.',
              },
            ],
          },
          {
            type: 'paragraph',
            text: 'The total ratio stays close to a hot brew, between 1:15 and 1:17 with the ice counted.',
          },
          {
            type: 'note',
            text: 'In Brewmate the total water is what you pour. Ice is listed separately, and it scales when you change the dose.',
          },
        ],
      },
      {
        heading: 'Step by step',
        blocks: [
          {
            type: 'steps',
            items: [
              {
                label: '1',
                title: 'Weigh the ice',
                text: 'Put it in the server, set the dripper on top and tare the scale.',
              },
              {
                label: '2',
                title: 'Grind a little finer',
                text: 'Less hot water passes through the coffee, so it needs help to extract enough.',
              },
              {
                label: '3',
                title: 'Brew hot',
                text: 'Bloom and pour as usual, straight onto the ice.',
              },
              {
                label: '4',
                title: 'Swirl and serve',
                text: 'Swirl until most of the ice has melted, then pour over fresh ice.',
              },
            ],
          },
        ],
      },
      {
        heading: 'If it is not right',
        blocks: [
          {
            type: 'table',
            rows: [
              {
                label: 'Watery',
                value: 'Use less ice',
                hint: 'Or grind finer. Large, very cold cubes melt more slowly.',
              },
              {
                label: 'Sour and thin',
                value: 'Grind finer',
                hint: 'Then try hotter water.',
              },
              {
                label: 'Bitter',
                value: 'Grind coarser',
                hint: 'Short, strong brews turn harsh quickly when the grind is too fine.',
              },
            ],
          },
        ],
      },
    ],
    sources: [
      {
        label: 'Homegrounds, Coffee brew timer',
        detail: 'James Hoffmann’s iced recipe.',
      },
      {
        label: 'Partners Coffee, Flash brew recipe',
        detail: 'Japanese-style brew over ice.',
      },
      {
        label: 'OREA, V4 guides',
        detail: 'OG Iced recipe.',
      },
    ],
  },
];

export function getGuideArticles(lang: Language): GuideArticle[] {
  return lang === 'id' ? GUIDE_ARTICLES_ID : GUIDE_ARTICLES;
}

export function getGuideArticle(slug: string, lang: Language = 'en'): GuideArticle | undefined {
  return getGuideArticles(lang).find((article) => article.slug === slug);
}
