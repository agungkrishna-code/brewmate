/**
 * Built-in recipes.
 *
 * Doses, temperatures and timings come from the credited source; the wording is
 * ours. Where a source leaves a value out, Brewmate fills it in and the note says
 * so. `docs/recipe-sources.md` lists the URL and every filled-in value.
 *
 * Rows are seeded in English and only once. The Indonesian text is looked up from
 * the English at render time, so when a text changes, keep the old pair in
 * `RETIRED_TEXT` for databases that already hold it.
 */

import type { BrewerId, BrewRecipe, GrindSize, PourStep, ValveState } from '@/types';

interface Text {
  en: string;
  id: string;
}

interface Pour {
  /** Seconds from the start of the brew. */
  at: number;
  /** Cumulative weight on the scale once the pour is done. */
  to: number;
  /** Only when it differs from the recipe's temperature. */
  tempC?: number;
  valve?: ValveState;
}

interface StarterSeed {
  slug: string;
  name: string;
  brewer: BrewerId;
  grindSize: GrindSize;
  author: string | null;
  source: string | null;
  doseG: number;
  tempC: number;
  iceG?: number;
  /** The first pour is the bloom. */
  pours: Pour[];
  /** When pouring, or steeping behind a closed valve, stops and the bed drains. */
  drainAt: number;
  endAt: number;
  description: Text;
  notes: Text;
}

const TIMESTAMP = '2026-01-01T00:00:00.000Z';
const ORDINALS = ['First', 'Second', 'Third', 'Fourth', 'Fifth', 'Sixth'];

function pourName(index: number, count: number): string {
  if (count === 1) return 'Single pour';
  return index === count - 1 ? 'Final pour' : `${ORDINALS[index]} pour`;
}

function build(seed: StarterSeed): BrewRecipe {
  const isValved = seed.brewer === 'switch';
  const last = seed.pours[seed.pours.length - 1];
  const steps: PourStep[] = seed.pours.map((pour, index) => ({
    stepOrder: index,
    label: index === 0 ? 'Bloom' : pourName(index - 1, seed.pours.length - 1),
    kind: index === 0 ? 'bloom' : 'pour',
    targetWaterG: pour.to,
    durationS: (seed.pours[index + 1]?.at ?? seed.drainAt) - pour.at,
    valve: pour.valve ?? null,
    waterTempC: pour.tempC ?? null,
  }));
  steps.push({
    stepOrder: steps.length,
    label: 'Drawdown',
    kind: 'drawdown',
    targetWaterG: last.to,
    durationS: seed.endAt - seed.drainAt,
    valve: isValved ? 'open' : null,
    waterTempC: null,
  });

  return {
    id: `recipe-starter-${seed.slug}`,
    name: seed.name,
    description: seed.description.en,
    coffeeDoseG: seed.doseG,
    // Kept as exact fractions: a rounded 16.67 would turn 250 g into 250.1 g.
    ratio: last.to / seed.doseG,
    totalWaterG: last.to,
    waterTempC: seed.tempC,
    bloomMultiplier: seed.pours[0].to / seed.doseG,
    bloomDurationS: steps[0].durationS,
    grinderProfileId: null,
    grindSetting: null,
    targetTimeS: seed.endAt,
    notes: seed.notes.en,
    isFavorite: false,
    isStarter: true,
    author: seed.author,
    source: seed.source,
    brewer: seed.brewer,
    grindSize: seed.grindSize,
    iceG: seed.iceG ?? null,
    labelColor: null,
    createdAt: TIMESTAMP,
    updatedAt: TIMESTAMP,
    steps,
  };
}

/** The three recipes seeded since v1.0.0, by migration 1. */
const LEGACY_SEEDS: StarterSeed[] = [
  {
    slug: 'classic-4-pour',
    name: 'Classic 4-Pour',
    brewer: 'v60',
    grindSize: 'medium',
    author: null,
    source: null,
    doseG: 15,
    tempC: 92,
    pours: [
      { at: 0, to: 45 },
      { at: 45, to: 120 },
      { at: 75, to: 190 },
      { at: 115, to: 240 },
    ],
    drainAt: 150,
    endAt: 195,
    description: {
      en: 'The reference structure: bloom, three pours, slow drawdown.',
      id: 'Struktur acuan: bloom, tiga tuangan, dan penirisan perlahan.',
    },
    notes: {
      en: 'A balanced starting point for medium-light washed coffees.',
      id: 'Titik awal yang seimbang untuk kopi washed sangrai medium-light.',
    },
  },
  {
    slug: 'bright-and-sweet',
    name: 'Bright & Sweet',
    brewer: 'v60',
    grindSize: 'medium-fine',
    author: null,
    source: null,
    doseG: 12,
    tempC: 94,
    pours: [
      { at: 0, to: 36 },
      { at: 40, to: 120 },
      { at: 80, to: 204 },
    ],
    drainAt: 120,
    endAt: 150,
    description: {
      en: 'Smaller dose, higher ratio, built for floral filter roasts.',
      id: 'Dosis lebih kecil, rasio lebih longgar, cocok untuk filter roast yang floral.',
    },
    notes: {
      en: 'Try slightly cooler water if the cup turns sharp.',
      id: 'Coba air sedikit lebih dingin jika rasa terasa terlalu tajam.',
    },
  },
  {
    slug: 'slow-single-pour',
    name: 'Slow Single Pour',
    brewer: 'v60',
    grindSize: 'medium',
    author: null,
    source: null,
    doseG: 18,
    tempC: 93,
    pours: [
      { at: 0, to: 45 },
      { at: 40, to: 126 },
      { at: 70, to: 207 },
      { at: 100, to: 288 },
    ],
    drainAt: 130,
    endAt: 175,
    description: {
      en: 'A larger cup with an even, three-stage pour.',
      id: 'Porsi lebih besar dengan tiga tahap tuangan yang merata.',
    },
    notes: {
      en: 'Use a coarser grind if the drawdown runs past 3:30.',
      id: 'Gunakan gilingan lebih kasar jika waktu penirisan melewati 3:30.',
    },
  },
];

/** The credited library, seeded by migration 3. */
const LIBRARY_SEEDS: StarterSeed[] = [
  // V60
  {
    slug: 'kasuya-4-6',
    name: '4:6 Method',
    brewer: 'v60',
    grindSize: 'coarse',
    author: 'Tetsu Kasuya',
    source: 'hario-europe.com',
    doseG: 20,
    tempC: 92,
    pours: [
      { at: 0, to: 50 },
      { at: 45, to: 120 },
      { at: 90, to: 180 },
      { at: 130, to: 240 },
      { at: 160, to: 300 },
    ],
    drainAt: 175,
    endAt: 210,
    description: {
      en: 'Five pours on a coarse grind. The 2016 world champion’s method.',
      id: 'Lima tuangan dengan gilingan kasar. Metode juara dunia 2016.',
    },
    notes: {
      en: 'The first two pours set the balance of acidity and sweetness, the last three set the strength. Lift the dripper off at 3:30.',
      id: 'Dua tuangan pertama mengatur keseimbangan asam dan manis, tiga terakhir mengatur kekuatan rasa. Angkat dripper pada 3:30.',
    },
  },
  {
    slug: 'hoffmann-one-cup',
    name: 'Better One-Cup V60',
    brewer: 'v60',
    grindSize: 'medium-fine',
    author: 'James Hoffmann',
    source: 'aeroprecipe.com',
    doseG: 15,
    tempC: 100,
    pours: [
      { at: 0, to: 50 },
      { at: 45, to: 100 },
      { at: 70, to: 150 },
      { at: 90, to: 200 },
      { at: 110, to: 250 },
    ],
    drainAt: 120,
    endAt: 180,
    description: {
      en: 'Five equal 50 g pours for a single cup.',
      id: 'Lima tuangan 50 g yang sama besar untuk satu cangkir.',
    },
    notes: {
      en: 'Swirl gently after the bloom and once more after the last pour. Each pour takes about 10 seconds.',
      id: 'Putar dripper perlahan setelah bloom dan sekali lagi setelah tuangan terakhir. Tiap tuangan memakan waktu sekitar 10 detik.',
    },
  },
  {
    slug: 'hoffmann-ultimate',
    name: 'Ultimate V60',
    brewer: 'v60',
    grindSize: 'medium-fine',
    author: 'James Hoffmann',
    source: 'hario.co.uk',
    doseG: 30,
    tempC: 97,
    pours: [
      { at: 0, to: 60 },
      { at: 45, to: 300 },
      { at: 75, to: 500 },
    ],
    drainAt: 105,
    endAt: 210,
    description: {
      en: 'Two cups with a fast main pour and a slower finish.',
      id: 'Dua cangkir dengan tuangan utama yang cepat dan akhir yang lebih pelan.',
    },
    notes: {
      en: 'Swirl after the bloom. After the last pour, stir once in each direction, then swirl as it drains.',
      id: 'Putar dripper setelah bloom. Setelah tuangan terakhir, aduk sekali ke tiap arah, lalu putar lagi saat air turun.',
    },
  },
  {
    slug: 'rao-v60',
    name: 'Rao V60',
    brewer: 'v60',
    grindSize: 'medium',
    author: 'Scott Rao',
    source: 'hario.co.uk',
    doseG: 20,
    tempC: 97,
    pours: [
      { at: 0, to: 60 },
      { at: 45, to: 200 },
      { at: 105, to: 330 },
    ],
    drainAt: 135,
    endAt: 255,
    description: {
      en: 'Two main pours with a spin to keep the bed flat.',
      id: 'Dua tuangan utama dengan putaran agar bed kopi tetap rata.',
    },
    notes: {
      en: 'Spin firmly after the bloom and gently after each pour. Start the last pour when the water is about 70% drained. The grind and the 1:45 mark are Brewmate’s; the source gives neither.',
      id: 'Putar kuat setelah bloom dan pelan setelah tiap tuangan. Mulai tuangan terakhir saat air sudah turun sekitar 70%. Ukuran giling dan waktu 1:45 dari Brewmate karena sumber tidak menyebutnya.',
    },
  },
  {
    slug: 'winton-five-pour',
    name: 'Five-Pour V60',
    brewer: 'v60',
    grindSize: 'medium-coarse',
    author: 'Matt Winton',
    source: 'honestcoffeeguide.com',
    doseG: 20,
    tempC: 93,
    pours: [
      { at: 0, to: 60 },
      { at: 30, to: 120 },
      { at: 70, to: 180, tempC: 88 },
      { at: 105, to: 240, tempC: 88 },
      { at: 140, to: 300, tempC: 88 },
    ],
    drainAt: 155,
    endAt: 210,
    description: {
      en: 'Five equal pours that finish with cooler water. The 2021 world champion’s recipe.',
      id: 'Lima tuangan sama besar yang diakhiri air lebih dingin. Resep juara dunia 2021.',
    },
    notes: {
      en: 'Pour from a little height. With one kettle, take it off its base after the second pour. The source uses 88 °C for the later pours; starting at the third is Brewmate’s choice.',
      id: 'Tuang dari sedikit lebih tinggi. Jika hanya punya satu ketel, angkat dari alasnya setelah tuangan kedua. Sumber memakai 88 °C untuk tuangan akhir; memulainya di tuangan ketiga adalah pilihan Brewmate.',
    },
  },
  {
    slug: 'hedrick-one-and-done',
    name: 'One and Done',
    brewer: 'v60',
    grindSize: 'medium-fine',
    author: 'Lance Hedrick',
    source: 'homegrounds.co',
    doseG: 15,
    tempC: 94.5,
    pours: [
      { at: 0, to: 45 },
      { at: 30, to: 90 },
      { at: 60, to: 225 },
    ],
    drainAt: 73,
    endAt: 135,
    description: {
      en: 'A short second bloom, then all the water at once.',
      id: 'Bloom kedua yang singkat, lalu seluruh sisa air sekaligus.',
    },
    notes: {
      en: 'Adjust the grind until the brew ends between 2:00 and 2:30. Medium-fine is Brewmate’s starting point.',
      id: 'Atur gilingan sampai seduhan selesai antara 2:00 dan 2:30. Sedang-halus adalah titik awal dari Brewmate.',
    },
  },
  {
    slug: 'hedrick-1-2-1',
    name: '1-2-1 V60',
    brewer: 'v60',
    grindSize: 'medium-fine',
    author: 'Lance Hedrick',
    source: 'lamose.com',
    doseG: 20,
    tempC: 94,
    pours: [
      { at: 0, to: 40 },
      { at: 45, to: 120 },
      { at: 75, to: 260 },
      { at: 120, to: 300 },
    ],
    drainAt: 135,
    endAt: 180,
    description: {
      en: 'A small pour, a large one, then a small centre pour.',
      id: 'Satu tuangan kecil, satu besar, lalu satu kecil di tengah.',
    },
    notes: {
      en: 'Stir the bloom and swirl after each pour. Use 95 °C for light roasts and 92 °C for dark ones.',
      id: 'Aduk bloom dan putar dripper setelah tiap tuangan. Pakai 95 °C untuk sangrai terang dan 92 °C untuk sangrai gelap.',
    },
  },
  {
    slug: 'april-v60',
    name: 'April V60',
    brewer: 'v60',
    grindSize: 'medium-coarse',
    author: 'April Coffee Roasters',
    source: 'honestcoffeeguide.com',
    doseG: 20,
    tempC: 92,
    pours: [
      { at: 0, to: 50 },
      { at: 25, to: 100 },
      { at: 55, to: 150 },
      { at: 85, to: 200 },
      { at: 115, to: 250 },
      { at: 145, to: 300 },
    ],
    drainAt: 155,
    endAt: 205,
    description: {
      en: 'Six 50 g pours, each one poured with force.',
      id: 'Enam tuangan 50 g, masing-masing dituang dengan kuat.',
    },
    notes: {
      en: 'Do not stir or swirl. Wait until the bed looks dry before each pour; the pour times are Brewmate’s estimate of that point.',
      id: 'Jangan diaduk atau diputar. Tunggu sampai bed kopi tampak kering sebelum tiap tuangan; waktu tuangnya adalah perkiraan Brewmate.',
    },
  },
  {
    slug: 'hohlmann-v60',
    name: 'Everyday V60',
    brewer: 'v60',
    grindSize: 'medium-fine',
    author: 'Benjamin Hohlmann',
    source: 'kaffeemacher.ch',
    doseG: 18,
    tempC: 93,
    pours: [
      { at: 0, to: 60 },
      { at: 30, to: 130 },
      { at: 50, to: 200 },
      { at: 90, to: 300 },
    ],
    drainAt: 110,
    endAt: 150,
    description: {
      en: 'A quick house recipe from a Swiss filter champion.',
      id: 'Resep harian yang cepat dari juara seduh filter Swiss.',
    },
    notes: {
      en: 'Swirl after the last pour. Grind finer or coarser until it finishes near 2:30.',
      id: 'Putar dripper setelah tuangan terakhir. Haluskan atau kasarkan gilingan sampai selesai di sekitar 2:30.',
    },
  },
  {
    slug: 'la-cabra-v60',
    name: 'La Cabra V60',
    brewer: 'v60',
    grindSize: 'medium-fine',
    author: 'La Cabra',
    source: 'lacabra.com',
    doseG: 15,
    tempC: 96,
    pours: [
      { at: 0, to: 60 },
      { at: 45, to: 155 },
      { at: 90, to: 250 },
    ],
    drainAt: 110,
    endAt: 180,
    description: {
      en: 'A generous bloom and two equal pours, made for light roasts.',
      id: 'Bloom yang banyak dan dua tuangan sama besar, untuk sangrai terang.',
    },
    notes: {
      en: 'The roastery uses soft water, around 30 to 50 ppm.',
      id: 'Roastery ini memakai air lunak, sekitar 30 sampai 50 ppm.',
    },
  },

  // Origami, Orea, Solo Dripper
  {
    slug: 'medina-origami',
    name: 'Champion Origami',
    brewer: 'origami',
    grindSize: 'medium',
    author: 'Carlos Medina',
    source: 'slowpoursupply.co',
    doseG: 15.5,
    tempC: 91,
    pours: [
      { at: 0, to: 50 },
      { at: 30, to: 100 },
      { at: 60, to: 150 },
      { at: 90, to: 200 },
      { at: 120, to: 250 },
    ],
    drainAt: 130,
    endAt: 160,
    description: {
      en: 'Five equal pours in a cone filter. The 2023 world champion’s recipe.',
      id: 'Lima tuangan sama besar dengan filter kerucut. Resep juara dunia 2023.',
    },
    notes: {
      en: 'Spiral outwards and back in on every pour. The source gives no grind size and only 30 second pauses, so the grind and exact pour times are Brewmate’s.',
      id: 'Tuang memutar ke luar lalu kembali ke dalam. Sumber tidak menyebut ukuran giling dan hanya memberi jeda 30 detik, jadi ukuran giling dan waktu tuang persisnya dari Brewmate.',
    },
  },
  {
    slug: 'wolfl-orea',
    name: 'Champion Orea V4',
    brewer: 'orea',
    grindSize: 'medium-coarse',
    author: 'Martin Wölfl',
    source: 'orea.uk',
    doseG: 17,
    tempC: 93,
    pours: [
      { at: 0, to: 60 },
      { at: 30, to: 120 },
      { at: 80, to: 170 },
      { at: 120, to: 270 },
    ],
    drainAt: 137,
    endAt: 165,
    description: {
      en: 'A flat-bottom brew with low agitation. The 2024 world champion’s recipe.',
      id: 'Seduhan dasar rata dengan sedikit agitasi. Resep juara dunia 2024.',
    },
    notes: {
      en: 'Made for the Orea V4 Narrow with the Fast bottom. The original pours through a Melodrip; without one, pour low and slow.',
      id: 'Dibuat untuk Orea V4 Narrow dengan alas Fast. Aslinya dituang lewat Melodrip; tanpa alat itu, tuang rendah dan pelan.',
    },
  },
  {
    slug: 'orea-easy-does-it',
    name: 'Easy Does It',
    brewer: 'orea',
    grindSize: 'medium-coarse',
    author: 'OREA',
    source: 'orea.uk',
    doseG: 16,
    tempC: 94,
    pours: [
      { at: 0, to: 60 },
      { at: 40, to: 110 },
      { at: 75, to: 160 },
      { at: 105, to: 210 },
      { at: 135, to: 260 },
    ],
    drainAt: 145,
    endAt: 165,
    description: {
      en: 'The maker’s easy one-cup recipe: a bloom and four 50 g pours.',
      id: 'Resep satu cangkir yang mudah dari pabrikan: bloom dan empat tuangan 50 g.',
    },
    notes: {
      en: 'Made for the Orea V4 Narrow with the Fast bottom. It should finish between 2:30 and 3:00.',
      id: 'Dibuat untuk Orea V4 Narrow dengan alas Fast. Seharusnya selesai antara 2:30 dan 3:00.',
    },
  },
  {
    slug: 'peng-solo',
    name: 'Champion Solo Dripper',
    brewer: 'other',
    grindSize: 'medium',
    author: 'George Jinyang Peng',
    source: 'sprudge.com',
    doseG: 15,
    tempC: 96,
    pours: [
      { at: 0, to: 30 },
      { at: 30, to: 120 },
      { at: 70, to: 210, tempC: 80 },
    ],
    drainAt: 85,
    endAt: 105,
    description: {
      en: 'Hot water first, then much cooler. The 2025 world champion’s recipe.',
      id: 'Air panas lebih dulu, lalu jauh lebih dingin. Resep juara dunia 2025.',
    },
    notes: {
      en: 'Made for the Solo Dripper. Have a second kettle at 80 °C ready; the original pours it through a Melodrip.',
      id: 'Dibuat untuk Solo Dripper. Siapkan ketel kedua bersuhu 80 °C; aslinya dituang lewat Melodrip.',
    },
  },

  // Kalita Wave and Chemex
  {
    slug: 'ozone-kalita-155',
    name: 'Kalita Wave 155',
    brewer: 'kalita',
    grindSize: 'medium',
    author: 'Ozone Coffee',
    source: 'ozonecoffee.co.uk',
    doseG: 15,
    tempC: 93,
    pours: [
      { at: 0, to: 50 },
      { at: 30, to: 150 },
      { at: 70, to: 250 },
    ],
    drainAt: 90,
    endAt: 165,
    description: {
      en: 'One cup from the small Wave in two main pours.',
      id: 'Satu cangkir dari Wave kecil dengan dua tuangan utama.',
    },
    notes: {
      en: 'It should finish between 2:30 and 3:00.',
      id: 'Seharusnya selesai antara 2:30 dan 3:00.',
    },
  },
  {
    slug: 'ozone-kalita-185',
    name: 'Kalita Wave 185',
    brewer: 'kalita',
    grindSize: 'medium',
    author: 'Ozone Coffee',
    source: 'ozonecoffee.co.uk',
    doseG: 30,
    tempC: 93,
    pours: [
      { at: 0, to: 100 },
      { at: 30, to: 300 },
      { at: 90, to: 500 },
    ],
    drainAt: 120,
    endAt: 225,
    description: {
      en: 'Two cups from the large Wave in two main pours.',
      id: 'Dua cangkir dari Wave besar dengan dua tuangan utama.',
    },
    notes: {
      en: 'It should finish between 3:30 and 4:00.',
      id: 'Seharusnya selesai antara 3:30 dan 4:00.',
    },
  },
  {
    slug: 'hoffmann-chemex',
    name: 'Hoffmann Chemex',
    brewer: 'chemex',
    grindSize: 'medium',
    author: 'James Hoffmann',
    source: 'honestcoffeeguide.com',
    doseG: 30,
    tempC: 100,
    pours: [
      { at: 0, to: 80 },
      { at: 45, to: 300 },
      { at: 75, to: 500 },
    ],
    drainAt: 105,
    endAt: 250,
    description: {
      en: 'His V60 method adapted to a Chemex, for two cups.',
      id: 'Metode V60 miliknya yang disesuaikan untuk Chemex, untuk dua cangkir.',
    },
    notes: {
      en: 'Stir once in each direction after the last pour, then shake gently. Keep the thick side of the paper at the spout.',
      id: 'Aduk sekali ke tiap arah setelah tuangan terakhir, lalu goyangkan pelan. Letakkan sisi kertas yang tebal di bagian corong.',
    },
  },
  {
    slug: 'hedrick-chemex',
    name: 'Hedrick Chemex',
    brewer: 'chemex',
    grindSize: 'medium-coarse',
    author: 'Lance Hedrick',
    source: 'homegrounds.co',
    doseG: 40,
    tempC: 100,
    pours: [
      { at: 0, to: 100 },
      { at: 30, to: 200 },
      { at: 60, to: 400 },
      { at: 120, to: 550 },
      { at: 180, to: 650 },
    ],
    drainAt: 210,
    endAt: 300,
    description: {
      en: 'A larger batch with a double bloom, for three cups.',
      id: 'Porsi lebih besar dengan dua kali bloom, untuk tiga cangkir.',
    },
    notes: {
      en: 'Total time can range from 4:30 to 8:00. The source gives a particle size of 900 microns; medium-coarse is Brewmate’s reading of it.',
      id: 'Total waktunya bisa 4:30 sampai 8:00. Sumber menyebut ukuran partikel 900 mikron; sedang-kasar adalah tafsiran Brewmate.',
    },
  },

  // Hario Switch
  {
    slug: 'kasuya-hybrid',
    name: 'Hybrid Switch',
    brewer: 'switch',
    grindSize: 'medium',
    author: 'Tetsu Kasuya',
    source: 'honestcoffeeguide.com',
    doseG: 20,
    tempC: 93,
    pours: [
      { at: 0, to: 60, valve: 'open' },
      { at: 30, to: 120, valve: 'open' },
      { at: 75, to: 280, valve: 'closed', tempC: 70 },
    ],
    drainAt: 105,
    endAt: 180,
    description: {
      en: 'Two pours with the valve open, then a cooler steep with it closed.',
      id: 'Dua tuangan dengan katup terbuka, lalu rendaman lebih dingin dengan katup tertutup.',
    },
    notes: {
      en: 'Add cool water to the kettle after the second pour to bring it down. Sources give 70 or 75 °C for the last pour. Medium is Brewmate’s middle ground between their grind sizes.',
      id: 'Tambahkan air dingin ke ketel setelah tuangan kedua untuk menurunkan suhunya. Sumber menyebut 70 atau 75 °C untuk tuangan terakhir. Gilingan sedang adalah jalan tengah Brewmate dari sumber yang berbeda.',
    },
  },
  {
    slug: 'zhang-everyday-switch',
    name: 'Everyday Switch',
    brewer: 'switch',
    grindSize: 'medium',
    author: 'Weihong Zhang',
    source: 'homegrounds.co',
    doseG: 16,
    tempC: 92,
    pours: [
      { at: 0, to: 50, valve: 'open' },
      { at: 40, to: 240, valve: 'closed' },
    ],
    drainAt: 120,
    endAt: 220,
    description: {
      en: 'An open bloom and one long steep. A US champion’s daily recipe.',
      id: 'Bloom terbuka dan satu rendaman panjang. Resep harian seorang juara AS.',
    },
    notes: {
      en: 'Close the valve before the second pour and open it at 2:00.',
      id: 'Tutup katup sebelum tuangan kedua dan buka pada 2:00.',
    },
  },
  {
    slug: 'boen-switch',
    name: 'Bøen Switch',
    brewer: 'switch',
    grindSize: 'medium-fine',
    author: 'Ole Kristian Bøen',
    source: 'homegrounds.co',
    doseG: 16.5,
    tempC: 96,
    pours: [
      { at: 0, to: 50, valve: 'closed' },
      { at: 40, to: 150, valve: 'open' },
      { at: 90, to: 240, valve: 'closed' },
    ],
    drainAt: 130,
    endAt: 188,
    description: {
      en: 'Steep, pour through, then steep again. From the 2021 world championship.',
      id: 'Rendam, alirkan, lalu rendam lagi. Dari kejuaraan dunia 2021.',
    },
    notes: {
      en: 'Written for a natural Gesha. It should finish between 3:00 and 3:15.',
      id: 'Dibuat untuk Gesha natural. Seharusnya selesai antara 3:00 dan 3:15.',
    },
  },

  // Over ice
  {
    slug: 'hoffmann-iced',
    name: 'Iced Filter Coffee',
    brewer: 'v60',
    grindSize: 'medium-fine',
    author: 'James Hoffmann',
    source: 'homegrounds.co',
    doseG: 32.5,
    tempC: 100,
    iceG: 200,
    pours: [
      { at: 0, to: 81 },
      { at: 45, to: 300 },
    ],
    drainAt: 105,
    endAt: 165,
    description: {
      en: 'A strong brew straight onto ice, for two glasses.',
      id: 'Seduhan pekat langsung ke atas es batu, untuk dua gelas.',
    },
    notes: {
      en: 'Grind a little finer than for a hot brew. Swirl until the last ice melts, then serve over fresh ice. The source gives no temperature, so 100 °C is Brewmate’s.',
      id: 'Giling sedikit lebih halus daripada untuk seduhan panas. Putar sampai es terakhir mencair, lalu sajikan dengan es baru. Sumber tidak menyebut suhu, jadi 100 °C dari Brewmate.',
    },
  },
  {
    slug: 'partners-flash-brew',
    name: 'Flash Brew',
    brewer: 'v60',
    grindSize: 'medium-fine',
    author: 'Partners Coffee',
    source: 'partnerscoffee.com',
    doseG: 20,
    tempC: 96,
    iceG: 100,
    pours: [
      { at: 0, to: 60 },
      { at: 40, to: 120 },
      { at: 80, to: 200 },
    ],
    drainAt: 100,
    endAt: 180,
    description: {
      en: 'Japanese-style iced coffee, 1:15 with the ice counted in.',
      id: 'Kopi es gaya Jepang, 1:15 jika es batunya ikut dihitung.',
    },
    notes: {
      en: 'Stir the bloom. Swirl the server at the end, then pour over fresh ice.',
      id: 'Aduk bloom. Putar server di akhir, lalu tuang ke atas es baru.',
    },
  },
  {
    slug: 'orea-og-iced',
    name: 'OG Iced',
    brewer: 'orea',
    grindSize: 'medium',
    author: 'OREA',
    source: 'orea.uk',
    doseG: 18,
    tempC: 92,
    iceG: 140,
    pours: [
      { at: 0, to: 40 },
      { at: 30, to: 80 },
      { at: 50, to: 120 },
      { at: 80, to: 160 },
    ],
    drainAt: 90,
    endAt: 135,
    description: {
      en: 'Four 40 g pours onto ice, from the maker’s own guide.',
      id: 'Empat tuangan 40 g ke atas es batu, dari panduan pabrikan.',
    },
    notes: {
      en: 'Made for the Orea V4 Narrow with the Classic bottom. Put the ice in the server first, then swirl and stir at the end.',
      id: 'Dibuat untuk Orea V4 Narrow dengan alas Classic. Masukkan es ke server lebih dulu, lalu putar dan aduk di akhir.',
    },
  },

  // By coffee
  {
    slug: 'dark-roast',
    name: 'Dark Roast V60',
    brewer: 'v60',
    grindSize: 'medium',
    author: 'COSORI',
    source: 'cosori.com',
    doseG: 20,
    tempC: 85,
    pours: [
      { at: 0, to: 60 },
      { at: 40, to: 125 },
      { at: 75, to: 190, tempC: 80 },
      { at: 110, to: 280, tempC: 80 },
    ],
    drainAt: 130,
    endAt: 180,
    description: {
      en: 'Cooler water and a shorter ratio to keep bitterness down.',
      id: 'Air lebih dingin dan rasio lebih pendek untuk menekan rasa pahit.',
    },
    notes: {
      en: 'Written for an automatic brewer. The pour times are Brewmate’s, for pouring by hand.',
      id: 'Aslinya untuk mesin seduh otomatis. Waktu tuangnya dari Brewmate, untuk seduh manual.',
    },
  },
  {
    slug: 'light-roast',
    name: 'Light Roast V60',
    brewer: 'v60',
    grindSize: 'medium-coarse',
    author: 'COSORI',
    source: 'cosori.com',
    doseG: 20,
    tempC: 94,
    pours: [
      { at: 0, to: 60 },
      { at: 45, to: 180, tempC: 90 },
      { at: 90, to: 320, tempC: 90 },
    ],
    drainAt: 120,
    endAt: 195,
    description: {
      en: 'A hot bloom and two large pours for dense, light beans.',
      id: 'Bloom panas dan dua tuangan besar untuk biji sangrai terang yang padat.',
    },
    notes: {
      en: 'If it tastes sour, grind finer first. Written for an automatic brewer; the pour times are Brewmate’s, for pouring by hand.',
      id: 'Jika terasa asam, haluskan gilingan lebih dulu. Aslinya untuk mesin seduh otomatis; waktu tuangnya dari Brewmate, untuk seduh manual.',
    },
  },
  {
    slug: 'natural-honey',
    name: 'Natural & Honey V60',
    brewer: 'v60',
    grindSize: 'medium-coarse',
    author: 'COSORI',
    source: 'cosori.com',
    doseG: 20,
    tempC: 90,
    pours: [
      { at: 0, to: 60 },
      { at: 40, to: 140 },
      { at: 80, to: 230 },
      { at: 120, to: 320 },
    ],
    drainAt: 140,
    endAt: 195,
    description: {
      en: 'Three even pours at 90 °C for fruity, sweet coffees.',
      id: 'Tiga tuangan merata pada 90 °C untuk kopi yang fruity dan manis.',
    },
    notes: {
      en: 'These coffees can drain slowly; grind coarser if they do. Written for an automatic brewer; the pour times are Brewmate’s, for pouring by hand.',
      id: 'Kopi jenis ini bisa turun lambat; kasarkan gilingan jika begitu. Aslinya untuk mesin seduh otomatis; waktu tuangnya dari Brewmate, untuk seduh manual.',
    },
  },
  {
    slug: 'anaerobic',
    name: 'Anaerobic V60',
    brewer: 'v60',
    grindSize: 'medium-coarse',
    author: 'COSORI',
    source: 'cosori.com',
    doseG: 20,
    tempC: 90,
    pours: [
      { at: 0, to: 60 },
      { at: 40, to: 180 },
      { at: 90, to: 320, tempC: 80 },
    ],
    drainAt: 120,
    endAt: 180,
    description: {
      en: 'Finishes at 80 °C to soften strong fermented flavours.',
      id: 'Diakhiri pada 80 °C untuk melembutkan rasa fermentasi yang kuat.',
    },
    notes: {
      en: 'Written for an automatic brewer. The pour times are Brewmate’s, for pouring by hand.',
      id: 'Aslinya untuk mesin seduh otomatis. Waktu tuangnya dari Brewmate, untuk seduh manual.',
    },
  },
  {
    slug: 'zhang-decaf-switch',
    name: 'Decaf Switch',
    brewer: 'switch',
    grindSize: 'medium',
    author: 'Weihong Zhang',
    source: 'homegrounds.co',
    doseG: 15,
    tempC: 80,
    pours: [
      { at: 0, to: 50, valve: 'open' },
      { at: 40, to: 200, valve: 'closed', tempC: 92 },
    ],
    drainAt: 130,
    endAt: 180,
    description: {
      en: 'A cool bloom, then a hot steep. A US champion’s recipe for decaf.',
      id: 'Bloom bersuhu rendah, lalu rendaman panas. Resep decaf seorang juara AS.',
    },
    notes: {
      en: 'Bloom at 80 °C while the kettle heats up to 92 °C. Open the valve at 2:10.',
      id: 'Lakukan bloom pada 80 °C sambil ketel dipanaskan ke 92 °C. Buka katup pada 2:10.',
    },
  },
];

export const LEGACY_STARTERS: readonly BrewRecipe[] = LEGACY_SEEDS.map(build);
export const LIBRARY_RECIPES: readonly BrewRecipe[] = LIBRARY_SEEDS.map(build);
export const STARTER_RECIPES: readonly BrewRecipe[] = [...LEGACY_STARTERS, ...LIBRARY_RECIPES];

/** Wording that older versions seeded. */
const RETIRED_TEXT: Text[] = [
  {
    en: 'Smaller dose, higher ratio — built for floral filter roasts.',
    id: 'Dosis lebih kecil, rasio lebih longgar, cocok untuk filter roast yang floral.',
  },
];

/**
 * Keyed by the seeded English text rather than the recipe id, so a description
 * or note the user has rewritten no longer matches and is shown as written.
 */
export const STARTER_TEXT_TO_ID: ReadonlyMap<string, string> = new Map(
  [
    ...[...LEGACY_SEEDS, ...LIBRARY_SEEDS].flatMap((seed) => [seed.description, seed.notes]),
    ...RETIRED_TEXT,
  ].map((text) => [text.en, text.id])
);
