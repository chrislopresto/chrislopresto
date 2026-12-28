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
import oldFashioned from '../images/good-things/old-fashioned.svg';
import negroni from '../images/good-things/negroni.svg';
import raycast from '../images/good-things/raycast.jpg';
import things3 from '../images/good-things/things-3.png';
import readwise from '../images/good-things/readwise.svg';
import raspberryPi from '../images/good-things/raspberry-pi-5.jpg';
import cloudflare from '../images/good-things/cloudflare.svg';

export type Thing = {
  name: string;
  description: string | (() => string);
  image: string;
  link?: string;
  tags: string[];
  linkText?: string;
  recipe?: { ingredients: string[]; method: string };
  imageCredit?: { author: string; source?: string; license?: string; licenseUrl?: string };
};

export const things: Thing[] = [
  {
    name: 'NOMOS Ahoi Neomatik Siren Blue',
    description: 'Blue moon watch.',
    image: nomosAhoiNeomatikSirenBlue,
    link: 'https://nomos-glashuette.com/en-us/ahoi/ahoi-neomatik-siren-blue-562',
    tags: ['watches'],
  },
  {
    name: 'El Yucateco Green Chile Habanero Hot Sauce',
    description: 'Green goto hot sauce.',
    image: elYucatecoGreenChileHabanero,
    link: 'https://www.hotsauce.com/El-Yucateco-Salsa-Picante-De-Chile-Habanero-Green',
    tags: ['food'],
  },
  {
    name: 'Lochby Pocket Notebooks (Dot Grid)',
    description: 'Nice notebook.',
    image: lochbyPocketNotebook,
    link: 'https://www.lochby.com/collections/notebooks/products/pocket-size-notebooks',
    tags: ['writing'],
  },
  {
    name: 'Shigeru Kawai SK-3 Grand Piano',
    description: 'Sounds (and looks) absolutely beautiful.',
    image: shigeruKawaiSk3,
    link: 'https://shigerukawai.com/shigeru-kawai-sk-3/',
    tags: ['music'],
  },
  {
    name: 'Adidas Samba OG',
    description: 'Simple. Iconic.',
    image: adidasSambaOg,
    link: 'https://www.adidas.com/us/blog/1060276-we-gave-the-world-a-samba-a-legendary-shoe-with-a-rich-history',
    tags: ['style'],
  },
  {
    name: 'Withnail and I',
    description: 'We went on holiday by mistake.',
    image: withnailAndI,
    link: 'https://www.imdb.com/title/tt0094336/',
    tags: ['movies'],
  },
  {
    name: 'New York Mets',
    description: 'Ya gotta believe.',
    image: newYorkMets,
    link: 'https://www.mlb.com/mets',
    tags: ['sports'],
  },
  {
    name: 'Tactile Turn Slim Switch Pen',
    description: 'Ideas click.',
    image: tactileTurnSlimSwitchPen,
    link: 'https://tactileturn.com/products/slim-switch-pen?variant=52409866781040',
    tags: ['writing'],
  },
  {
    name: 'Breitling Superocean',
    description: 'White water watch.',
    image: breitlingSuperocean,
    link: 'https://www.breitling.com/mm-en/watches/superocean/superocean-automatic-42/A17366D81A1A1/',
    tags: ['watches'],
  },
  {
    name: 'Trakke Bannoch Pro Backpack',
    description: 'Good vibes bag.',
    image: trakkeBannochPro,
    link: 'https://trakke.com/products/bannoch-pro-backpack?variant=54930578538881',
    tags: ['style'],
  },
  {
    name: 'Depeche Mode',
    description: 'Everything counts.',
    image: depechemode,
    link: 'https://www.depechemode.com/',
    tags: ['music'],
  },
  {
    name: 'Monty Python',
    description: 'And now for something completely different.',
    image: montyPython,
    link: 'https://www.montypython.com/',
    tags: ['movies'],
  },
  {
    name: 'Obsidian',
    description: 'Notes.',
    image: obsidian,
    link: 'https://obsidian.md/',
    tags: ['writing'],
  },
  {
    name: 'New York Times Crossword',
    description: () => {
      const start = new Date(2020, 0, 20);
      const now = new Date();
      const days = Math.floor((now.getTime() - start.getTime()) / (1000 * 60 * 60 * 24)) + 1;
      return `Current streak: ${days.toLocaleString()} days`;
    },
    image: nytCrossword,
    link: 'https://www.nytimes.com/crosswords',
    tags: ['games'],
  },
  {
    name: 'Timex x Snoopy Space Traveler',
    description: 'One small step for beagle.',
    image: timexSnoopySpaceTraveler,
    link: 'https://wornandwound.com/exclusive-introducing-the-timex-snoopy-space-traveler-marlin-automatic/',
    tags: ['watches'],
  },
  {
    name: 'Timex Marlin Automatic Snoopy Edition',
    description: "Here's the World War I flying ace...",
    image: timexMarlinSnoopy,
    link: 'https://www.ablogtowatch.com/timex-marlin-automatic-snoopy-edition-watch/',
    tags: ['watches'],
  },
  {
    name: '1963 Seiko Seikomatic Self Dater',
    description: 'Gold is best.',
    image: seikoSeikomaticSelfDater,
    link: 'https://youtu.be/n7-RetY7fGo?si=GmN-oFn5MoSqzu2e',
    tags: ['watches'],
  },
  {
    name: 'Yamaha YC88',
    description: 'Piano feel, drawbar organs, and hands-on stage controls.',
    image: yamahaYC88,
    link: 'https://usa.yamaha.com/musical-instruments/keyboards/products/stagekeyboards/yc/',
    tags: ['music'],
    imageCredit: {
      author: 'Yamaha',
      source: 'https://usa.yamaha.com/musical-instruments/keyboards/products/stagekeyboards/yc/',
    },
  },
  {
    name: 'Arturia MiniFreak 49',
    description: 'Two digital sound engines, analog filtering, and an expressive keyboard.',
    image: arturiaMiniFreak,
    link: 'https://www.arturia.com/products/hardware-synths/minifreak-49/overview',
    tags: ['music'],
    imageCredit: {
      author: 'Arturia',
      source: 'https://www.arturia.com/products/hardware-synths/minifreak-49/overview',
    },
  },
  {
    name: 'Miles Davis — Kind of Blue',
    description: 'A jazz record worth coming back to.',
    image: kindOfBlue,
    link: 'https://www.milesdavis.com/albums/kind-of-blue/',
    tags: ['music'],
    imageCredit: { author: 'Miles Davis official site', source: 'https://www.milesdavis.com/albums/kind-of-blue/' },
  },
  {
    name: 'WiiM Amp',
    description: 'A little streaming amplifier for passive speakers.',
    image: wiimAmp,
    link: 'https://www.wiimhome.com/wiimamp/',
    tags: ['music'],
    imageCredit: { author: 'WiiM', source: 'https://wiim.com/en-gb/products/wiim-amp' },
  },
  {
    name: 'KEF speakers',
    description: 'Music sounds right at home.',
    image: kefSpeakers,
    link: 'https://us.kef.com/collections/kef-speakers',
    tags: ['music'],
  },
  {
    name: 'YETI tumblers',
    description: 'Ceramic-lined. Textured on the outside.',
    image: yetiTumblers,
    link: 'https://www.yeti.com/drinkware/barware/21071508286.html',
    tags: ['everyday'],
    imageCredit: { author: 'YETI', source: 'https://www.yeti.com/drinkware/barware/21071508286.html' },
  },
  {
    name: 'Subaru Impreza hatchback',
    description: 'The hatchback I adore.',
    image: subaruImpreza,
    link: 'https://www.subaru.com/services/vehicles/pdf/trimComparison/2019/IMP',
    tags: ['everyday'],
  },
  {
    name: 'Café du Monde coffee and chicory',
    description: 'My first coffee. I was a late bloomer.',
    image: cafeDuMonde,
    link: 'https://shop.cafedumonde.com/product/coffee-beignets/cafe-du-monde-coffee-and-chicory/',
    tags: ['food'],
    imageCredit: {
      author: 'Jengod',
      source: 'https://commons.wikimedia.org/wiki/File:Cafe_du_Monde_canned_coffee_chicory_blend.jpg',
      license: 'CC BY 4.0',
      licenseUrl: 'https://creativecommons.org/licenses/by/4.0/',
    },
  },
  {
    name: 'Chemex',
    description: 'Pour-over, beautifully simple.',
    image: chemex,
    link: 'https://chemexcoffeemaker.com/collections/classic-series',
    tags: ['food'],
    imageCredit: {
      author: 'Brooklyn Museum · Peter Schlumbohm',
      source: 'https://commons.wikimedia.org/wiki/File:Peter_Schlumbohm._Coffee_Maker,_Designed_1941.jpg',
      license: 'No known copyright restrictions',
    },
  },
  {
    name: 'Old Fashioned',
    description: 'Whiskey, bitters, sugar, and an orange twist.',
    image: oldFashioned,
    link: 'https://iba-world.com/iba-cocktail/old-fashioned/',
    tags: ['food'],
  },
  {
    name: 'Negroni',
    description: 'My version of the classic.',
    image: negroni,
    link: 'https://youtu.be/lgy6vEX_hQg?t=92&is=4rx8PTNCY3JKyjeg',
    tags: ['food'],
    linkText: 'Anders Erickson',
    recipe: {
      ingredients: ['1½ oz The Botanist gin', '1 oz Cocchi sweet vermouth', '¾ oz Campari'],
      method: 'Stir with ice, strain into a rocks glass over fresh ice, and finish with expressed orange peel.',
    },
  },
  {
    name: 'Raycast',
    description: 'A keyboard-first launcher and productivity toolkit.',
    image: raycast,
    link: 'https://www.raycast.com/',
    tags: ['tech'],
    imageCredit: { author: 'Raycast', source: 'https://www.raycast.com/press' },
  },
  {
    name: 'Things 3',
    description: 'A thoughtfully designed personal task manager.',
    image: things3,
    link: 'https://culturedcode.com/things/',
    tags: ['tech'],
    imageCredit: { author: 'Cultured Code', source: 'https://culturedcode.com/press/' },
  },
  {
    name: 'Readwise',
    description: 'Save highlights and revisit what you read.',
    image: readwise,
    link: 'https://readwise.io/',
    tags: ['tech'],
  },
  {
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
    name: 'Cloudflare',
    description: 'Tools for deploying, securing, and delivering websites.',
    image: cloudflare,
    link: 'https://www.cloudflare.com/',
    tags: ['tech'],
  },
];
