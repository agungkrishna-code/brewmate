import { STARTER_TEXT_TO_ID } from '@/constants/starter-recipes';
import type { Language } from '@/i18n';
import type {
  BrewRatings,
  GrinderDraft,
  ProcessMethod,
  RatingCategory,
  RatingKey,
  RoastLevel,
  StepKind,
} from '@/types';

export const PROCESS_METHODS: ProcessMethod[] = [
  'Washed',
  'Natural',
  'Honey',
  'Anaerobic',
  'Carbonic Maceration',
  'Infused',
];

const PROCESS_LABELS_ID: Record<ProcessMethod, string> = {
  Washed: 'Washed (Cuci)',
  Natural: 'Natural',
  Honey: 'Honey',
  Anaerobic: 'Anaerobik',
  'Carbonic Maceration': 'Maserasi Karbonat',
  Infused: 'Infused',
};

export function localizeProcessMethod(method: ProcessMethod, lang: Language): string {
  return lang === 'id' ? PROCESS_LABELS_ID[method] ?? method : method;
}

export const ROAST_LEVELS: RoastLevel[] = [
  'Light',
  'Medium-Light',
  'Medium',
  'Medium-Dark',
  'Dark',
];

const ROAST_LABELS_ID: Record<RoastLevel, string> = {
  Light: 'Light (Terang)',
  'Medium-Light': 'Medium-Light',
  Medium: 'Medium (Sedang)',
  'Medium-Dark': 'Medium-Dark',
  Dark: 'Dark (Gelap)',
};

export function localizeRoastLevel(level: RoastLevel, lang: Language): string {
  return lang === 'id' ? ROAST_LABELS_ID[level] ?? level : level;
}

export const RATING_CATEGORIES: RatingCategory[] = [
  { key: 'acidity', label: 'Acidity', hint: 'Bright, juicy lift' },
  { key: 'sweetness', label: 'Sweetness', hint: 'Ripe fruit, caramel' },
  { key: 'bitterness', label: 'Bitterness', hint: 'Higher means harsher' },
  { key: 'body', label: 'Body', hint: 'Weight and texture' },
  { key: 'clarity', label: 'Clarity', hint: 'Clean, defined finish' },
  { key: 'aftertaste', label: 'Aftertaste', hint: 'How long it lingers' },
];

const RATING_CATEGORIES_ID: RatingCategory[] = [
  { key: 'acidity', label: 'Keasaman', hint: 'Kesan cerah dan segar' },
  { key: 'sweetness', label: 'Kemanisan', hint: 'Buah matang, karamel' },
  { key: 'bitterness', label: 'Kepahitan', hint: 'Lebih tinggi berarti lebih getir' },
  { key: 'body', label: 'Body', hint: 'Bobot dan tekstur di mulut' },
  { key: 'clarity', label: 'Kejernihan', hint: 'Bersih dan tegas' },
  { key: 'aftertaste', label: 'Aftertaste', hint: 'Seberapa lama rasa bertahan' },
];

export function getRatingCategories(lang: Language): RatingCategory[] {
  return lang === 'id' ? RATING_CATEGORIES_ID : RATING_CATEGORIES;
}

export const EMPTY_RATINGS: BrewRatings = {
  acidity: null,
  sweetness: null,
  bitterness: null,
  body: null,
  clarity: null,
  aftertaste: null,
};

export const DEFAULT_BREW = {
  coffeeDoseG: 15,
  ratio: 16,
  waterTempC: 92,
  bloomMultiplier: 3,
  bloomDurationS: 45,
  pourCount: 3,
} as const;

export const RATIO_PRESETS = [15, 16, 17] as const;

export const TEMPERATURE_PRESETS = [88, 90, 92, 94, 96] as const;

export const STAGE_LABELS: Record<StepKind, string> = {
  bloom: 'Bloom',
  pour: 'Pour',
  drawdown: 'Drawdown',
};

const STAGE_LABELS_ID: Record<StepKind, string> = {
  bloom: 'Bloom',
  pour: 'Tuang',
  drawdown: 'Penirisan',
};

export function getStageLabels(lang: Language): Record<StepKind, string> {
  return lang === 'id' ? STAGE_LABELS_ID : STAGE_LABELS;
}

export const STAGE_INSTRUCTIONS: Record<StepKind, string> = {
  bloom: 'Saturate all the grounds, then give the bed a gentle swirl.',
  pour: 'Pour in slow spirals from the centre outwards.',
  drawdown: 'Stop pouring. Let the bed drain completely.',
};

const STAGE_INSTRUCTIONS_ID: Record<StepKind, string> = {
  bloom: 'Basahi seluruh bubuk kopi, lalu goyangkan dripper perlahan.',
  pour: 'Tuang memutar perlahan dari tengah ke arah luar.',
  drawdown: 'Berhenti menuang. Biarkan air turun hingga bed kopi kering.',
};

export function getStageInstructions(lang: Language): Record<StepKind, string> {
  return lang === 'id' ? STAGE_INSTRUCTIONS_ID : STAGE_INSTRUCTIONS;
}

const STEP_LABEL_TO_ID: Record<string, string> = {
  Bloom: 'Bloom',
  'First pour': 'Tuang pertama',
  'Second pour': 'Tuang kedua',
  'Third pour': 'Tuang ketiga',
  'Fourth pour': 'Tuang keempat',
  'Fifth pour': 'Tuang kelima',
  'Sixth pour': 'Tuang keenam',
  'Final pour': 'Tuang terakhir',
  'Single pour': 'Tuang tunggal',
  Pour: 'Tuang',
  Drawdown: 'Penirisan',
};

const STEP_LABEL_TO_EN: Record<string, string> = {
  Bloom: 'Bloom',
  'Tuang pertama': 'First pour',
  'Tuang kedua': 'Second pour',
  'Tuang ketiga': 'Third pour',
  'Tuang keempat': 'Fourth pour',
  'Tuang kelima': 'Fifth pour',
  'Tuang keenam': 'Sixth pour',
  'Tuang terakhir': 'Final pour',
  'Tuang tunggal': 'Single pour',
  Tuang: 'Pour',
  Penirisan: 'Drawdown',
};

export function localizeStepLabel(label: string, kind: StepKind, lang: Language): string {
  const trimmed = label.trim();
  if (lang === 'id') {
    if (STEP_LABEL_TO_ID[trimmed]) return STEP_LABEL_TO_ID[trimmed];
    const pourMatch = /^Pour\s+(\d+)$/i.exec(trimmed);
    if (pourMatch) return `Tuang ${pourMatch[1]}`;
    if (!trimmed) return STAGE_LABELS_ID[kind];
    return label;
  }
  if (STEP_LABEL_TO_EN[trimmed]) return STEP_LABEL_TO_EN[trimmed];
  const tuangMatch = /^Tuang\s+(\d+)$/i.exec(trimmed);
  if (tuangMatch) return `Pour ${tuangMatch[1]}`;
  if (!trimmed) return STAGE_LABELS[kind];
  return label;
}

export const MAX_POUR_STAGES = 6;

export const APP_NAME = 'Brewmate';
export const APP_VERSION = '1.5.0';

export const DISCLAIMERS = {
  starterRecipes:
    'Starter recipes are editable starting points, not universal brewing rules. Adjust them to your coffee, grinder and taste.',
  offline:
    'Everything is stored only on this device. Uninstalling the app removes your recipes, beans and brew journal unless you export a backup first.',
  grinder:
    'Every grinder reads differently, even within one brand. Brewmate never converts settings between models.',
  credits:
    'People and brands are named to credit published recipes and grinder data. Brewmate is not affiliated with or endorsed by any of them.',
} as const;

const DISCLAIMERS_ID = {
  starterRecipes:
    'Resep bawaan hanyalah titik awal yang bisa diubah, bukan aturan mutlak. Sesuaikan dengan kopi, grinder, dan selera Anda.',
  offline:
    'Semua data hanya disimpan di perangkat ini. Menghapus aplikasi akan menghilangkan resep, biji kopi, dan jurnal seduh kecuali Anda mengekspor cadangan terlebih dahulu.',
  grinder:
    'Setiap grinder punya angka yang berbeda, bahkan dalam satu merek. Brewmate tidak pernah mengonversi setelan antar model.',
  credits:
    'Nama tokoh dan merek dicantumkan sebagai kredit atas resep dan data grinder yang mereka publikasikan. Brewmate tidak berafiliasi dengan atau didukung oleh mereka.',
} as const;

export function getDisclaimers(lang: Language) {
  return lang === 'id' ? DISCLAIMERS_ID : DISCLAIMERS;
}

function localizeStarterText(text: string | null): string | null {
  return text == null ? text : STARTER_TEXT_TO_ID.get(text) ?? text;
}

export function localizeStarterRecipe<T extends { isStarter: boolean; description: string | null; notes?: string | null }>(
  recipe: T,
  lang: Language
): T {
  if (lang !== 'id' || !recipe.isStarter) return recipe;
  return {
    ...recipe,
    description: localizeStarterText(recipe.description),
    ...(recipe.notes !== undefined ? { notes: localizeStarterText(recipe.notes) } : {}),
  };
}

export const EMPTY_GRINDER_DRAFT: GrinderDraft = {
  name: '',
  brand: '',
  model: 'custom',
  clicksPerRotation: 0,
  settingUnit: 'clicks',
  clicksPerNumber: null,
  micronsPerClick: 0,
  macroStepsPerRotation: null,
  referenceMin: null,
  referenceMax: null,
  referenceNote: null,
  referenceSource: null,
  preferredMin: null,
  preferredMax: null,
  notes: null,
};

export const RATING_KEYS: RatingKey[] = RATING_CATEGORIES.map((category) => category.key);
