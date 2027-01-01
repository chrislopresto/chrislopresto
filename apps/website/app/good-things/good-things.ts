import { formatCrosswordStreak } from '../utilities/crossword';
import nomosAhoiNeomatikSirenBlue from '../images/good-things/nomos-ahoi-neomatik-siren-blue.webp';
import elYucatecoGreenChileHabanero from '../images/good-things/el-yucateco-green-chile-habanero.png';
import lochbyPocketNotebook from '../images/good-things/lochby-pocket-notebook.png';
import shigeruKawaiSk3 from '../images/good-things/shigeru-kawai-sk-3.jpg';
import adidasSambaOg from '../images/good-things/adidas-samba-og.jpg';
import withnailAndI from '../images/good-things/withnail-and-i.jpg';
import newYorkMets from '../images/good-things/new-york-mets.svg';
import tactileTurnSlimSwitchPen from '../images/good-things/tactile-turn-slim-switch-pen.jpg';
import breitlingSuperocean from '../images/good-things/breitling-superocean.webp';
import trakkeBannochPro from '../images/good-things/trakke-bannoch-pro.jpg';
import depechemode from '../images/good-things/depeche-mode.jpg';
import montyPython from '../images/good-things/monty-python.png';
import obsidian from '../images/good-things/obsidian.svg';
import nytCrossword from '../images/good-things/nyt-crossword.svg';
import timexSnoopySpaceTraveler from '../images/good-things/timex-snoopy-space-traveler.jpg';
import timexMarlinSnoopy from '../images/good-things/timex-marlin-snoopy.jpg';
import seikoSeikomaticSelfDater from '../images/good-things/seiko-seikomatic-self-dater.jpg';

import yamahaYC88 from '../images/good-things/yamaha-yc88.webp';
import arturiaMiniFreak from '../images/good-things/arturia-minifreak-49.webp';
import kindOfBlue from '../images/good-things/miles-davis-kind-of-blue.webp';
import wiimAmp from '../images/good-things/wiim-amp.webp';
import kefSpeakers from '../images/good-things/kef-speakers.webp';
import yetiTumblers from '../images/good-things/yeti-tumblers.webp';
import subaruImpreza from '../images/good-things/subaru-impreza.webp';
import cafeDuMonde from '../images/good-things/cafe-du-monde-coffee-chicory.jpg';
import chemex from '../images/good-things/chemex-coffeemaker.jpg';
import oldFashioned from '../images/good-things/old-fashioned.webp';
import negroni from '../images/good-things/negroni.webp';
import raycast from '../images/good-things/raycast.jpg';
import things3 from '../images/good-things/things-3.png';
import readwise from '../images/good-things/readwise.webp';
import raspberryPi from '../images/good-things/raspberry-pi-5.jpg';
import cloudflare from '../images/good-things/cloudflare.svg';

import wallE from '../images/good-things/wall-e.webp';
import spirited from '../images/good-things/spirited.webp';
import spinalTap from '../images/good-things/spinal-tap.webp';
import crescentLake from '../images/good-things/crescent-lake.webp';
import peterGabriel from '../images/good-things/peter-gabriel.webp';
import saraBareilles from '../images/good-things/sara-bareilles.webp';
import tearsForFears from '../images/good-things/tears-for-fears.webp';
import agentsOfGoodRoots from '../images/good-things/agents-of-good-roots.webp';
import theBeatles from '../images/good-things/the-beatles.webp';
import bjork from '../images/good-things/bjork.webp';
import billEvans from '../images/good-things/bill-evans.webp';
import bradMehldau from '../images/good-things/brad-mehldau.webp';
import keithJarrett from '../images/good-things/keith-jarrett.webp';
import milesDavis from '../images/good-things/miles-davis.webp';
import johnDenver from '../images/good-things/john-denver.webp';
import belaFleck from '../images/good-things/bela-fleck-and-the-flecktones.webp';
import mutemath from '../images/good-things/mutemath.webp';
import radiohead from '../images/good-things/radiohead.webp';
import theSmiths from '../images/good-things/the-smiths.webp';
import sting from '../images/good-things/sting.webp';
import chrisThile from '../images/good-things/chris-thile.webp';
import brahmsRequiem from '../images/good-things/brahms-german-requiem.webp';
import nineteenEightyFour from '../images/good-things/1984.webp';
import ohCrapPottyTraining from '../images/good-things/oh-crap-potty-training.webp';
import beatlesBobSpitz from '../images/good-things/beatles-bob-spitz.webp';
import hitchhikersGuide from '../images/good-things/hitchhikers-guide.webp';
import samsungFrame from '../images/good-things/samsung-frame.webp';

import phantomTollbooth from '../images/good-things/phantom-tollbooth.webp';
import lincolnHighway from '../images/good-things/lincoln-highway.webp';
import whatArtDoes from '../images/good-things/what-art-does.webp';
import politicsEnglishLanguage from '../images/good-things/politics-and-the-english-language.webp';
import simpleSabotage from '../images/good-things/simple-sabotage-field-manual.webp';
import navalAlmanack from '../images/good-things/almanack-of-naval-ravikant.webp';
import baseball100 from '../images/good-things/baseball-100.webp';
import goodStrategy from '../images/good-things/good-strategy-bad-strategy.webp';
import designScales from '../images/good-things/design-that-scales.webp';

import billyJoel from '../images/good-things/billy-joel.webp';
import eltonJohn from '../images/good-things/elton-john.webp';

export type Thing = {
  id: string;
  name: string;
  description: string | (() => string);
  image: string;
  /** Meaningful visual details, when the item name alone does not describe the image. */
  imageAlt?: string;
  link?: string;
  tags: string[];
  legacyTags?: string[];
  linkText?: string;
  mosaicCrop?: { position?: string; zoom?: number };
  recipe?: { ingredients: string[]; method: string };
  imageCredit?: { author: string; source?: string; license?: string; licenseUrl?: string; note?: string };
};

// Only the compact-poster view uses the reduced image set. Detail and list retain originals.
const mosaicThumbnails = import.meta.glob<string>('../images/good-things/mosaic/*.webp', {
  eager: true,
  query: '?url',
  import: 'default',
});

export function mosaicImageFor(thing: Thing): string {
  return mosaicThumbnails[`../images/good-things/mosaic/${thing.id}.webp`] ?? thing.image;
}

export const things: Thing[] = [
  {
    id: 'nomos-ahoi-neomatik-siren-blue',
    name: 'NOMOS Ahoi Neomatik Siren Blue',
    mosaicCrop: { position: '50% 50%', zoom: 1.18 },
    description: 'Blue moon watch.',
    image: nomosAhoiNeomatikSirenBlue,
    link: 'https://nomos-glashuette.com/en-us/ahoi/ahoi-neomatik-siren-blue-562',
    tags: ['everyday'],
    legacyTags: ['watches'],
  },
  {
    id: 'el-yucateco-green-chile-habanero',
    name: 'El Yucateco Green Chile Habanero Hot Sauce',
    mosaicCrop: { position: '50% 48%', zoom: 1.25 },
    description:
      "Life is better with hot sauce. I'm not one of those hot sauce holster people, but many days I wish I were.",
    image: elYucatecoGreenChileHabanero,
    link: 'https://www.hotsauce.com/El-Yucateco-Salsa-Picante-De-Chile-Habanero-Green',
    tags: ['food-drink'],
    legacyTags: ['food'],
  },
  {
    id: 'lochby-pocket-notebook',
    name: 'Lochby Pocket Notebooks (Dot Grid)',
    mosaicCrop: { position: '50% 45%', zoom: 1.1 },
    description: "I'm much more centered in meetings (and in life) when writing notes and sketching systems by hand.",
    image: lochbyPocketNotebook,
    link: 'https://www.lochby.com/collections/notebooks/products/pocket-size-notebooks',
    tags: ['everyday'],
    legacyTags: ['writing'],
  },
  {
    id: 'shigeru-kawai-sk-3',
    name: 'Shigeru Kawai SK-3 Grand Piano',
    description: 'Sounds (and looks) absolutely beautiful.',
    image: shigeruKawaiSk3,
    link: 'https://kawaius.com/shigeru/models/sk-3',
    tags: ['music'],
  },
  {
    id: 'adidas-samba-og',
    name: 'Adidas Samba OG',
    description: 'Simple. Iconic.',
    image: adidasSambaOg,
    link: 'https://www.adidas.com/us/blog/1060276-we-gave-the-world-a-samba-a-legendary-shoe-with-a-rich-history',
    tags: ['everyday'],
    legacyTags: ['style'],
  },
  {
    id: 'withnail-and-i',
    name: 'Withnail and I',
    description: 'We went on holiday by mistake.',
    image: withnailAndI,
    link: 'https://www.imdb.com/title/tt0094336/',
    tags: ['entertainment'],
    legacyTags: ['movies'],
  },
  {
    id: 'new-york-mets',
    name: 'New York Mets',
    description: 'Ya gotta believe... next year is the year of the Mets.',
    image: newYorkMets,
    link: 'https://www.mlb.com/mets',
    tags: ['entertainment'],
    legacyTags: ['sports'],
  },
  {
    id: 'tactile-turn-slim-switch-pen',
    name: 'Tactile Turn Slim Switch Pen',
    mosaicCrop: { position: '50% 50%', zoom: 1.12 },
    description: 'Ideas click.',
    image: tactileTurnSlimSwitchPen,
    link: 'https://tactileturn.com/products/slim-switch-pen?variant=52409866781040',
    tags: ['everyday'],
    legacyTags: ['writing'],
  },
  {
    id: 'breitling-superocean',
    name: 'Breitling Superocean',
    mosaicCrop: { position: '50% 50%', zoom: 1.55 },
    description: 'White water watch.',
    image: breitlingSuperocean,
    link: 'https://www.breitling.com/mm-en/watches/superocean/superocean-automatic-42/A17366D81A1A1/',
    tags: ['everyday'],
    legacyTags: ['watches'],
  },
  {
    id: 'trakke-bannoch-pro',
    name: 'Trakke Bannoch Pro Backpack',
    description: 'Good vibes bag.',
    image: trakkeBannochPro,
    link: 'https://trakke.com/products/bannoch-pro-backpack',
    tags: ['everyday'],
    legacyTags: ['style'],
  },
  {
    id: 'depeche-mode',
    name: 'Depeche Mode',
    description: 'Everything counts.',
    image: depechemode,
    link: 'https://www.depechemode.com/',
    tags: ['music'],
  },
  {
    id: 'monty-python',
    name: 'Monty Python',
    description: 'And now for something completely different.',
    image: montyPython,
    link: 'https://www.montypython.com/',
    tags: ['entertainment'],
    legacyTags: ['movies'],
  },
  {
    id: 'obsidian',
    name: 'Obsidian',
    description:
      "Ever since Evernote I was looking for a flexible notetaking app that kept the notes themselves simple. Found Obsidian (before the AI era) and haven't looked back.",
    image: obsidian,
    link: 'https://obsidian.md/',
    tags: ['tech'],
    legacyTags: ['writing'],
  },
  {
    id: 'nyt-crossword',
    name: 'New York Times Crossword',
    description: () => `Current streak: ${formatCrosswordStreak()} days`,
    image: nytCrossword,
    link: 'https://www.nytimes.com/crosswords',
    tags: ['entertainment'],
    legacyTags: ['games'],
  },
  {
    id: 'timex-snoopy-space-traveler',
    name: 'Timex x Snoopy Space Traveler',
    description: 'One small step for beagle.',
    image: timexSnoopySpaceTraveler,
    link: 'https://wornandwound.com/exclusive-introducing-the-timex-snoopy-space-traveler-marlin-automatic/',
    tags: ['everyday'],
    legacyTags: ['watches'],
  },
  {
    id: 'timex-marlin-snoopy',
    name: 'Timex Marlin Automatic Snoopy Edition',
    description: "Here's the World War I flying ace...",
    image: timexMarlinSnoopy,
    link: 'https://www.ablogtowatch.com/timex-marlin-automatic-snoopy-edition-watch/',
    tags: ['everyday'],
    legacyTags: ['watches'],
  },
  {
    id: 'seiko-seikomatic-self-dater',
    name: '1963 Seiko Seikomatic Self Dater',
    description: 'Gold is best.',
    image: seikoSeikomaticSelfDater,
    link: 'https://youtu.be/n7-RetY7fGo?si=GmN-oFn5MoSqzu2e',
    tags: ['everyday'],
    legacyTags: ['watches'],
  },
  {
    id: 'yamaha-yc88',
    name: 'Yamaha YC88',
    mosaicCrop: { position: '50% 50%' },
    description: 'Fantastic piano action, great onboard sounds, excellent I/O. Plus it fits in my car.',
    image: yamahaYC88,
    link: 'https://usa.yamaha.com/musical-instruments/keyboards/products/stagekeyboards/yc/',
    tags: ['music'],
    imageCredit: {
      author: 'Yamaha',
      source: 'https://usa.yamaha.com/musical-instruments/keyboards/products/stagekeyboards/yc/',
    },
  },
  {
    id: 'arturia-minifreak-49',
    name: 'Arturia MiniFreak 49',
    mosaicCrop: { position: '55% 48%' },
    description: 'Fun synth whose action makes it double as a strong second keyboard on stage.',
    image: arturiaMiniFreak,
    link: 'https://www.arturia.com/products/hardware-synths/minifreak-49/overview',
    tags: ['music'],
    imageCredit: {
      author: 'Arturia',
      source: 'https://www.arturia.com/products/hardware-synths/minifreak-49/overview',
    },
  },
  {
    id: 'miles-davis-kind-of-blue',
    name: 'Miles Davis — Kind of Blue',
    description: 'A jazz record worth coming back to.',
    image: kindOfBlue,
    link: 'https://www.milesdavis.com/albums/kind-of-blue/',
    tags: ['music'],
    imageCredit: { author: 'Miles Davis official site', source: 'https://www.milesdavis.com/albums/kind-of-blue/' },
  },
  {
    id: 'wiim-amp',
    name: 'WiiM Amp',
    description: 'Small, built well, packs a punch, Airplay 2. I do hope WiiM and Apple stop feuding someday.',
    image: wiimAmp,
    link: 'https://www.wiimhome.com/wiimamp/',
    tags: ['music'],
    imageCredit: { author: 'WiiM', source: 'https://wiim.com/en-gb/products/wiim-amp' },
  },
  {
    id: 'kef-speakers',
    name: 'KEF R6 Meta',
    mosaicCrop: { position: '50% 45%', zoom: 1.05 },
    description: 'Three-way loudspeakers for music and movies.',
    image: kefSpeakers,
    imageAlt: 'Black wall-mounted speakers flanking a television, with a center speaker beneath it',
    link: 'https://us.kef.com/products/r6-meta',
    tags: ['music'],
    imageCredit: { author: 'Photo supplied by Chris LoPresto' },
  },
  {
    id: 'yeti-tumblers',
    name: 'YETI tumblers',
    mosaicCrop: { position: '50% 50%', zoom: 2 },
    description: 'Ceramic-lined. Textured on the outside.',
    image: yetiTumblers,
    link: 'https://www.yeti.com/drinkware/barware/21071508286.html',
    tags: ['everyday'],
    imageCredit: { author: 'YETI', source: 'https://www.yeti.com/drinkware/barware/21071508286.html' },
  },
  {
    id: 'subaru-impreza',
    name: 'Subaru Impreza hatchback',
    mosaicCrop: { position: '67% 50%', zoom: 1.04 },
    description: 'Scoobooroo!',
    image: subaruImpreza,
    imageAlt: 'Blue Subaru Impreza hatchback, seen from the front and side',
    link: 'https://www.subaru.com/services/vehicles/pdf/trimComparison/2019/IMP',
    tags: ['everyday'],
    imageCredit: { author: 'Photo supplied by Chris LoPresto' },
  },
  {
    id: 'cafe-du-monde-coffee-chicory',
    name: 'Café du Monde coffee and chicory',
    mosaicCrop: { position: '50% 48%', zoom: 1.08 },
    description: 'My first coffee. I was a late bloomer.',
    image: cafeDuMonde,
    link: 'https://shop.cafedumonde.com/product/coffee-beignets/cafe-du-monde-coffee-and-chicory/',
    tags: ['food-drink'],
    legacyTags: ['food'],
    imageCredit: {
      author: 'Jengod',
      source: 'https://commons.wikimedia.org/wiki/File:Cafe_du_Monde_canned_coffee_chicory_blend.jpg',
      license: 'CC BY 4.0',
      licenseUrl: 'https://creativecommons.org/licenses/by/4.0/',
    },
  },
  {
    id: 'chemex-coffeemaker',
    name: 'Chemex',
    description: 'Pour-over, beautifully simple.',
    image: chemex,
    link: 'https://chemexcoffeemaker.com/collections/classic-series',
    tags: ['food-drink'],
    legacyTags: ['food'],
    imageCredit: {
      author: 'Brooklyn Museum · Peter Schlumbohm',
      source: 'https://commons.wikimedia.org/wiki/File:Peter_Schlumbohm._Coffee_Maker,_Designed_1941.jpg',
      license: 'No known copyright restrictions',
    },
  },
  {
    id: 'old-fashioned',
    name: 'Old Fashioned',
    mosaicCrop: { position: '50% 49%', zoom: 1.1 },
    description: 'Whiskey, bitters, sugar, and an orange twist.',
    image: oldFashioned,
    link: 'https://iba-world.com/iba-cocktail/old-fashioned/',
    tags: ['food-drink'],
    legacyTags: ['food'],
    imageCredit: {
      author: 'Erich Wagner (eventografie.de)',
      source: 'https://commons.wikimedia.org/wiki/File:Whiskey_Old_Fashioned.jpg',
      license: 'CC BY-SA 4.0',
      licenseUrl: 'https://creativecommons.org/licenses/by-sa/4.0/',
      note: 'Resized and converted to WebP; derivative photo remains CC BY-SA 4.0.',
    },
  },
  {
    id: 'negroni',
    name: 'Negroni',
    mosaicCrop: { position: '50% 49%', zoom: 1.1 },
    description: 'Classic cocktail, dialed in just how I like it.',
    image: negroni,
    link: 'https://youtu.be/lgy6vEX_hQg?t=92&is=4rx8PTNCY3JKyjeg',
    tags: ['food-drink'],
    legacyTags: ['food'],
    linkText: 'Anders Erickson',
    recipe: {
      ingredients: ['1½ oz The Botanist gin', '1 oz Cocchi sweet vermouth', '¾ oz Campari'],
      method: 'Stir with ice, strain into a rocks glass over fresh ice, and finish with expressed orange peel.',
    },
    imageCredit: {
      author: 'Tommaso Ubezio / Unsplash',
      source: 'https://unsplash.com/photos/a-negroni-cocktail-with-an-orange-slice-garnish-qpSoF5XcO9s',
      license: 'Unsplash License',
      licenseUrl: 'https://unsplash.com/license',
    },
  },
  {
    id: 'raycast',
    name: 'Raycast',
    description: 'A keyboard-first launcher and productivity toolkit.',
    image: raycast,
    link: 'https://www.raycast.com/',
    tags: ['tech'],
    imageCredit: { author: 'Raycast', source: 'https://www.raycast.com/press' },
  },
  {
    id: 'things-3',
    name: 'Things 3',
    description: 'A thoughtfully designed personal task manager.',
    image: things3,
    link: 'https://culturedcode.com/things/',
    tags: ['tech'],
    imageCredit: { author: 'Cultured Code', source: 'https://culturedcode.com/press/' },
  },
  {
    id: 'readwise',
    name: 'Readwise',
    mosaicCrop: { position: '26% 50%' },
    description: 'Save highlights and revisit what you read.',
    image: readwise,
    link: 'https://readwise.io/',
    tags: ['tech'],
    imageCredit: {
      author: 'Readwise',
      source: 'https://readwise.io/',
    },
  },
  {
    id: 'raspberry-pi-5',
    name: 'Raspberry Pi',
    description: 'A remarkably capable single-board computer.',
    image: raspberryPi,
    link: 'https://www.raspberrypi.com/products/raspberry-pi-5/',
    tags: ['tech'],
    imageCredit: {
      author: 'SparkFun Electronics (cropped)',
      source: 'https://commons.wikimedia.org/wiki/File:23551-raspberry-pi-5.jpg',
      license: 'CC BY 2.0',
      licenseUrl: 'https://creativecommons.org/licenses/by/2.0/',
    },
  },
  {
    id: 'cloudflare',
    name: 'Cloudflare',
    mosaicCrop: { position: '50% 50%', zoom: 1.05 },
    description: 'Tools for deploying, securing, and delivering websites.',
    image: cloudflare,
    link: 'https://www.cloudflare.com/',
    tags: ['tech'],
  },
  {
    id: 'wall-e',
    name: 'WALL-E',
    mosaicCrop: { position: '50% 44%' },
    description: 'A little robot with a big heart.',
    image: wallE,
    link: 'https://movies.disney.com/wall-e',
    tags: ['entertainment'],
    legacyTags: ['movies'],
    imageCredit: {
      author: 'Disney/Pixar',
      source: 'https://movies.disney.com/wall-e',
    },
  },
  {
    id: 'spirited',
    name: 'Spirited',
    mosaicCrop: { position: '50% 39%' },
    description: 'A musical twist on A Christmas Carol.',
    image: spirited,
    link: 'https://tv.apple.com/us/movie/spirited/umc.cmc.3lp7wqowerzdbej98tveildi3',
    tags: ['entertainment'],
    legacyTags: ['movies'],
    imageCredit: {
      author: 'Apple TV',
      source: 'https://tv.apple.com/us/movie/spirited/umc.cmc.3lp7wqowerzdbej98tveildi3',
    },
  },
  {
    id: 'spinal-tap',
    name: 'This Is Spinal Tap',
    mosaicCrop: { position: '50% 28%' },
    description: 'The absurdity of being in a band.',
    image: spinalTap,
    link: 'https://www.criterion.com/films/317-this-is-spinal-tap',
    tags: ['entertainment'],
    legacyTags: ['movies'],
    imageCredit: {
      author: 'Dan Goldsworthy / Criterion',
      source: 'https://www.criterion.com/films/317-this-is-spinal-tap',
    },
  },
  {
    id: 'crescent-lake',
    name: 'Crescent Lake, Wolfeboro, NH',
    description: "A quiet corner of New Hampshire's Lakes Region.",
    image: crescentLake,
    imageAlt: 'Aerial imagery of Crescent Lake in Wolfeboro, New Hampshire',
    link: 'https://wentworthwatershed.org/land-owned-by-the-association/crescent-lake/',
    tags: ['places'],
    imageCredit: {
      author: 'USGS / USDA NAIP',
      source: 'https://imagery.nationalmap.gov/arcgis/rest/services/USGSNAIPImagery/ImageServer',
      license: 'Public domain',
    },
  },
  {
    id: 'peter-gabriel',
    name: 'Peter Gabriel',
    mosaicCrop: { position: '57% 46%' },
    description: 'Inventive songwriting and production.',
    image: peterGabriel,
    link: 'https://petergabriel.com/',
    tags: ['music'],
    imageCredit: {
      author: 'Raph_PH',
      source: 'https://commons.wikimedia.org/wiki/File:Peter_Gabriel_(2023).jpg',
      license: 'CC BY 2.0',
      licenseUrl: 'https://creativecommons.org/licenses/by/2.0/',
      note: 'Resized and converted to WebP.',
    },
  },
  {
    id: 'sara-bareilles',
    name: 'Sara Bareilles',
    mosaicCrop: { position: '45% 23%' },
    description: 'A pianist, songwriter, and unmistakable voice.',
    image: saraBareilles,
    link: 'https://sarabmusic.com/',
    tags: ['music'],
    imageCredit: {
      author: 'Justin Higuchi',
      source: 'https://commons.wikimedia.org/wiki/File:Sara_Bareilles_10_13_2015_(36191612556).jpg',
      license: 'CC BY 2.0',
      licenseUrl: 'https://creativecommons.org/licenses/by/2.0/',
      note: 'Resized and converted to WebP.',
    },
  },
  {
    id: 'tears-for-fears',
    name: 'Tears for Fears',
    mosaicCrop: { position: '50% 45%' },
    description: 'Big melodies and beautifully layered arrangements.',
    image: tearsForFears,
    link: 'https://tearsforfears.com/',
    tags: ['music'],
    imageCredit: {
      author: 'Raph_PH',
      source:
        'https://commons.wikimedia.org/wiki/File:Tears_For_Fears_-_Royal_Albert_Hall_-_Friday_27th_October_2017_TearsFearsRAH271017-51_(24183230928).jpg',
      license: 'CC BY 2.0',
      licenseUrl: 'https://creativecommons.org/licenses/by/2.0/',
      note: 'Resized and converted to WebP.',
    },
  },
  {
    id: 'agents-of-good-roots',
    name: 'Agents of Good Roots',
    mosaicCrop: { position: '50% 34%' },
    description: 'Rock with a jazz sensibility.',
    image: agentsOfGoodRoots,
    link: 'https://www.agentsofgoodroots.com/',
    tags: ['music'],
    imageCredit: {
      author: 'Agents of Good Roots official website',
      source: 'https://www.agentsofgoodroots.com/',
    },
  },
  {
    id: 'the-beatles',
    name: 'The Beatles',
    description: 'An endlessly rewarding catalog.',
    image: theBeatles,
    link: 'https://www.thebeatles.com/',
    tags: ['music'],
    imageCredit: {
      author: 'Bernard Gotfryd / Library of Congress',
      source: 'https://commons.wikimedia.org/wiki/File:The_Beatles_Ed_Sullivan_1964.jpg',
      license: 'No known copyright restrictions',
      licenseUrl: 'https://www.loc.gov/item/2020730041/',
    },
  },
  {
    id: 'bjork',
    name: 'Björk',
    description: 'My all-time favorite.',
    image: bjork,
    link: 'https://www.bjork.com/',
    tags: ['music'],
    imageCredit: {
      author: 'Post album artwork / Björk official store',
      source: 'https://shop.bjork.com/products/bjork-post',
    },
  },
  {
    id: 'bill-evans',
    name: 'Bill Evans',
    mosaicCrop: { position: '50% 28%' },
    description: 'Lyrical, harmonically rich jazz piano.',
    image: billEvans,
    link: 'https://www.billevanspiano.com/',
    tags: ['music'],
    imageCredit: {
      author: 'Brian McMillen',
      source: 'https://commons.wikimedia.org/wiki/File:Bill_Evans.jpg',
      license: 'CC BY-SA 3.0',
      licenseUrl: 'https://creativecommons.org/licenses/by-sa/3.0/',
      note: 'Resized and converted to WebP.',
    },
  },
  {
    id: 'brad-mehldau',
    name: 'Brad Mehldau',
    mosaicCrop: { position: '50% 36%' },
    description: 'Jazz piano with a wide musical vocabulary.',
    image: bradMehldau,
    link: 'https://www.bradmehldaumusic.com/',
    tags: ['music'],
    imageCredit: {
      author: 'Harald Krichel',
      source: 'https://commons.wikimedia.org/wiki/File:Brad_Mehldau-9027.jpg',
      license: 'CC BY 3.0',
      licenseUrl: 'https://creativecommons.org/licenses/by/3.0/',
      note: 'Resized and converted to WebP.',
    },
  },
  {
    id: 'keith-jarrett',
    name: 'Keith Jarrett',
    mosaicCrop: { position: '50% 38%' },
    description: 'Improvisation as an art form.',
    image: keithJarrett,
    link: 'https://ecmrecords.com/artists/keith-jarrett/',
    tags: ['music'],
    imageCredit: {
      author: 'Olivier Bruchez',
      source: 'https://commons.wikimedia.org/wiki/File:Keith_Jarrett_2003.jpg',
      license: 'CC BY-SA 2.0',
      licenseUrl: 'https://creativecommons.org/licenses/by-sa/2.0/',
      note: 'Resized and converted to WebP.',
    },
  },
  {
    id: 'miles-davis',
    name: 'Miles Davis',
    mosaicCrop: { position: '50% 32%' },
    description: 'Always moving music forward.',
    image: milesDavis,
    link: 'https://milesdavis.com/',
    tags: ['music'],
    imageCredit: {
      author: 'Tom Palumbo',
      source: 'https://commons.wikimedia.org/wiki/File:Miles_Davis_by_Palumbo.jpg',
      license: 'CC BY-SA 2.0',
      licenseUrl: 'https://creativecommons.org/licenses/by-sa/2.0/',
      note: 'Resized and converted to WebP.',
    },
  },
  {
    id: 'john-denver',
    name: 'John Denver',
    description: 'Songs full of warmth and open spaces.',
    image: johnDenver,
    link: 'https://johndenver.com/',
    tags: ['music'],
    imageCredit: {
      author: 'John Denver official website',
      source: 'https://johndenver.com/albums/rocky-mountain-high/',
    },
  },
  {
    id: 'bela-fleck-and-the-flecktones',
    name: 'Béla Fleck & the Flecktones',
    description: 'Banjo, bass, and genre-defying musicianship.',
    image: belaFleck,
    link: 'https://www.flecktones.com/',
    tags: ['music'],
    imageCredit: {
      author: 'Flight of the Cosmic Hippo album artwork / Béla Fleck official website',
      source: 'https://www.belafleck.com/year/1991-best-contemporary-jazz-performance',
    },
  },
  {
    id: 'mutemath',
    name: 'MUTEMATH',
    mosaicCrop: { position: '50% 34%' },
    description: 'Restlessly inventive.',
    image: mutemath,
    link: 'https://www.mutemath.com/',
    tags: ['music'],
    imageCredit: {
      author: 'Eli Watson',
      source: 'https://commons.wikimedia.org/wiki/File:Mutemath_27_(6899039823).jpg',
      license: 'CC BY 2.0',
      licenseUrl: 'https://creativecommons.org/licenses/by/2.0/',
      note: 'Resized and converted to WebP.',
    },
  },
  {
    id: 'radiohead',
    name: 'Radiohead',
    mosaicCrop: { position: '50% 43%' },
    description: 'Beautifully restless.',
    image: radiohead,
    link: 'https://www.radiohead.com/',
    tags: ['music'],
    imageCredit: {
      author: 'Matthew Hickey',
      source: 'https://commons.wikimedia.org/wiki/File:Radiohead_Berkeley,_California_23-6-2006.jpg',
      license: 'CC BY 2.0',
      licenseUrl: 'https://creativecommons.org/licenses/by/2.0/',
      note: 'Resized and converted to WebP.',
    },
  },
  {
    id: 'the-smiths',
    name: 'The Smiths',
    description: 'Jangly guitars and melancholy.',
    image: theSmiths,
    link: 'https://www.umusicpub.com/us/artists/the-smiths',
    tags: ['music'],
    imageCredit: {
      author: 'The Queen Is Dead album artwork / Rhino',
      source: 'https://store.rhino.com/products/the-queen-is-dead-1lp',
    },
  },
  {
    id: 'sting',
    name: 'Sting',
    mosaicCrop: { position: '50% 30%' },
    description: 'A singular voice and songwriting sensibility.',
    image: sting,
    link: 'https://sting.com/pages/biography',
    tags: ['music'],
    imageCredit: {
      author: 'Raph_PH (cropped by Surtsicna)',
      source: 'https://commons.wikimedia.org/wiki/File:Sting_in_2018_(cropped).jpg',
      license: 'CC BY 2.0',
      licenseUrl: 'https://creativecommons.org/licenses/by/2.0/',
      note: 'Resized and converted to WebP.',
    },
  },
  {
    id: 'chris-thile',
    name: 'Chris Thile',
    mosaicCrop: { position: '50% 28%' },
    description: 'Mandolin without boundaries.',
    image: chrisThile,
    link: 'https://www.christhile.com/',
    tags: ['music'],
    imageCredit: {
      author: 'Marcelo Teson',
      source: 'https://commons.wikimedia.org/wiki/File:Christhile.jpg',
      license: 'CC BY 2.0',
      licenseUrl: 'https://creativecommons.org/licenses/by/2.0/',
      note: 'Resized and converted to WebP.',
    },
  },
  {
    id: 'brahms-german-requiem',
    name: 'Brahms — A German Requiem',
    mosaicCrop: { position: '50% 23%' },
    description: 'A deeply humane choral work.',
    image: brahmsRequiem,
    link: 'https://www.laphil.com/works/a-german-requiem',
    tags: ['music'],
    imageCredit: {
      author: 'C. Brasch, 1889',
      source: 'https://commons.wikimedia.org/wiki/File:JohannesBrahms.jpg',
      license: 'Public domain',
      licenseUrl: 'https://creativecommons.org/publicdomain/mark/1.0/',
    },
  },
  {
    id: '1984',
    name: '1984',
    description: "George Orwell's enduring dystopian novel.",
    image: nineteenEightyFour,
    link: 'https://www.penguinrandomhouse.com/books/326569/1984-by-george-orwell-with-a-foreword-by-thomas-pynchon/9780452284234/',
    tags: ['books'],
    imageCredit: {
      author: 'Penguin Random House',
      source:
        'https://www.penguinrandomhouse.com/books/326569/1984-by-george-orwell-with-a-foreword-by-thomas-pynchon/9780452284234/',
    },
  },
  {
    id: 'oh-crap-potty-training',
    name: 'Oh Crap! Potty Training',
    description: "I'll share my highlights with any interested parents!",
    image: ohCrapPottyTraining,
    link: 'https://www.simonandschuster.com/books/Oh-Crap!-Potty-Training/Jamie-Glowacki/Oh-Crap-Parenting/9781668050019',
    tags: ['books'],
    imageCredit: {
      author: 'Simon & Schuster',
      source:
        'https://www.simonandschuster.com/books/Oh-Crap!-Potty-Training/Jamie-Glowacki/Oh-Crap-Parenting/9781668050019',
    },
  },
  {
    id: 'beatles-bob-spitz',
    name: 'The Beatles by Bob Spitz',
    description: "A deep dive into the band's story.",
    image: beatlesBobSpitz,
    link: 'https://www.hachettebookgroup.com/titles/bob-spitz/the-beatles/9780316031677/?lens=little-brown-and-company',
    tags: ['books'],
    imageCredit: {
      author: 'Little, Brown / Hachette',
      source:
        'https://www.hachettebookgroup.com/titles/bob-spitz/the-beatles/9780316031677/?lens=little-brown-and-company',
    },
  },
  {
    id: 'hitchhikers-guide',
    name: 'The Hitchhiker’s Guide to the Galaxy',
    description: "My all-time favorite book. I had DON'T PANIC embroidered in my wedding suit.",
    image: hitchhikersGuide,
    link: 'https://www.penguinrandomhouse.com/books/670/the-hitchhikers-guide-to-the-galaxy-the-illustrated-edition-by-douglas-adams/9780345391803/',
    tags: ['books'],
    imageCredit: {
      author: 'Penguin Random House',
      source:
        'https://www.penguinrandomhouse.com/books/670/the-hitchhikers-guide-to-the-galaxy-the-illustrated-edition-by-douglas-adams/9780345391803/',
    },
  },
  {
    id: 'samsung-frame',
    name: 'Samsung Frame TV',
    mosaicCrop: { position: '50% 45%' },
    description: 'A TV that doubles as art.',
    image: samsungFrame,
    link: 'https://www.samsung.com/us/lifestyle-tvs/the-frame/highlights/',
    tags: ['everyday'],
    imageCredit: {
      author: 'Samsung',
      source: 'https://www.samsung.com/us/lifestyle-tvs/the-frame/highlights/',
    },
  },
  {
    id: 'phantom-tollbooth',
    name: 'The Phantom Tollbooth',
    description: "Norton Juster's playful journey through words and ideas.",
    image: phantomTollbooth,
    link: 'https://www.penguinrandomhouse.com/books/89124/the-phantom-tollbooth-by-norton-juster-illustrated-by-jules-feiffer/9780394820378/',
    tags: ['books'],
    imageCredit: {
      author: 'Norton Juster / Jules Feiffer / Random House',
      source:
        'https://www.penguinrandomhouse.com/books/89124/the-phantom-tollbooth-by-norton-juster-illustrated-by-jules-feiffer/9780394820378/',
    },
  },
  {
    id: 'lincoln-highway',
    name: 'The Lincoln Highway',
    description: "Amor Towles's sprawling American road novel.",
    image: lincolnHighway,
    link: 'https://www.penguinrandomhouse.com/books/549384/the-lincoln-highway-by-amor-towles/9780735222366/',
    tags: ['books'],
    imageCredit: {
      author: 'Amor Towles / Penguin',
      source: 'https://www.penguinrandomhouse.com/books/549384/the-lincoln-highway-by-amor-towles/9780735222366/',
    },
  },
  {
    id: 'what-art-does',
    name: 'What Art Does',
    description: 'Brian Eno and Bette A. on the role of art in our lives.',
    image: whatArtDoes,
    link: 'https://www.faber.co.uk/product/9780571395514-what-art-does-an-unfinished-theory/',
    tags: ['books'],
    imageCredit: {
      author: 'Brian Eno and Bette A. / Faber',
      source: 'https://www.faber.co.uk/product/9780571395514-what-art-does-an-unfinished-theory/',
    },
  },
  {
    id: 'politics-and-the-english-language',
    name: 'Politics and the English Language',
    description: 'George Orwell on clarity and language.',
    image: politicsEnglishLanguage,
    link: 'https://www.penguin.co.uk/books/194925/politics-and-the-english-language-by-orwell-george/9780141393063',
    tags: ['books'],
    imageCredit: {
      author: 'George Orwell / Penguin',
      source: 'https://www.penguin.co.uk/books/194925/politics-and-the-english-language-by-orwell-george/9780141393063',
    },
  },
  {
    id: 'simple-sabotage-field-manual',
    name: 'Simple Sabotage Field Manual',
    description: 'A historical government publication from 1944.',
    image: simpleSabotage,
    link: 'https://commons.wikimedia.org/wiki/File:Simple_Sabotage_Field_Manual_Office_of_Strategic_Services.jpg',
    tags: ['books'],
    imageCredit: {
      author: 'Office of Strategic Services',
      source: 'https://commons.wikimedia.org/wiki/File:Simple_Sabotage_Field_Manual_Office_of_Strategic_Services.jpg',
      license: 'Public domain',
    },
  },
  {
    id: 'almanack-of-naval-ravikant',
    name: 'The Almanack of Naval Ravikant',
    description: 'A collection of thoughts on wealth and happiness.',
    image: navalAlmanack,
    link: 'https://www.navalmanack.com/',
    tags: ['books'],
    imageCredit: {
      author: 'Eric Jorgenson / Authors Equity',
      source: 'https://www.navalmanack.com/',
    },
  },
  {
    id: 'baseball-100',
    name: 'The Baseball 100',
    description: "Joe Posnanski's portrait of baseball through its great players.",
    image: baseball100,
    link: 'https://www.simonandschuster.com/books/The-Baseball-100/Joe-Posnanski/9781982180591',
    tags: ['books'],
    imageCredit: {
      author: 'Joe Posnanski / Avid Reader Press',
      source: 'https://www.simonandschuster.com/books/The-Baseball-100/Joe-Posnanski/9781982180591',
    },
  },
  {
    id: 'good-strategy-bad-strategy',
    name: 'Good Strategy Bad Strategy',
    description: 'Richard Rumelt on what makes strategy effective.',
    image: goodStrategy,
    link: 'https://www.penguinrandomhouse.com/books/208668/good-strategy-bad-strategy-by-richard-rumelt/9780307886231/',
    tags: ['books'],
    imageCredit: {
      author: 'Richard Rumelt / Crown',
      source:
        'https://www.penguinrandomhouse.com/books/208668/good-strategy-bad-strategy-by-richard-rumelt/9780307886231/',
    },
  },
  {
    id: 'design-that-scales',
    name: 'Design That Scales: Creating a Sustainable Design System Practice',
    description: 'Dan Mall on creating and sustaining a design system practice.',
    image: designScales,
    link: 'https://rosenfeldmedia.com/books/design-that-scales/',
    tags: ['books'],
    imageCredit: {
      author: 'Dan Mall / Rosenfeld Media',
      source: 'https://rosenfeldmedia.com/books/design-that-scales/',
    },
  },
  {
    id: 'billy-joel',
    name: 'Billy Joel',
    description: 'Piano-driven songwriting.',
    image: billyJoel,
    link: 'https://www.billyjoel.com/',
    tags: ['music'],
    imageCredit: {
      author: 'The Stranger album artwork · Jim Haughton',
      source: 'https://www.billyjoel.com/music/stranger/',
    },
  },
  {
    id: 'elton-john',
    name: 'Elton John',
    description: 'An extraordinary catalog of songs.',
    image: eltonJohn,
    link: 'https://www.eltonjohn.com/',
    tags: ['music'],
    imageCredit: {
      author: 'Goodbye Yellow Brick Road album artwork · Ian Beck',
      source: 'https://www.eltonjohn.com/stories/goodbye-yellow-brick-road-45',
    },
  },
];
