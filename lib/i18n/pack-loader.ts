import { SOURCE_STRINGS } from './packs/source-strings';

type PackLoader = () => Promise<{ default: readonly string[] }>;

const PACK_LOADERS: Record<string, PackLoader> = {
  es: () => import('./packs/es'),
  fr: () => import('./packs/fr'),
  de: () => import('./packs/de'),
  pt: () => import('./packs/pt'),
  hi: () => import('./packs/hi'),
  ar: () => import('./packs/ar'),
  ru: () => import('./packs/ru'),
  he: () => import('./packs/he'),
};

const loadedMaps = new Map<string, Map<string, string>>();
const inFlight = new Map<string, Promise<boolean>>();

function buildMap(values: readonly string[]): Map<string, string> {
  const map = new Map<string, string>();
  const len = Math.min(SOURCE_STRINGS.length, values.length);
  for (let i = 0; i < len; i++) {
    const src = SOURCE_STRINGS[i];
    const dst = values[i];
    if (src && dst) {
      map.set(src.toLowerCase().trim(), dst);
    }
  }
  return map;
}

export function isPackLoaded(lang: string): boolean {
  const code = (lang || 'en').split('-')[0].toLowerCase();
  return code === 'en' || loadedMaps.has(code);
}

export function loadLanguagePack(lang: string): Promise<boolean> {
  const code = (lang || 'en').split('-')[0].toLowerCase();
  if (code === 'en') return Promise.resolve(true);
  if (loadedMaps.has(code)) return Promise.resolve(true);

  const loader = PACK_LOADERS[code];
  if (!loader) return Promise.resolve(false);

  const existing = inFlight.get(code);
  if (existing) return existing;

  const promise = loader()
    .then((mod) => {
      loadedMaps.set(code, buildMap(mod.default));
      return true;
    })
    .catch((err) => {
      console.error(`Failed to load language pack "${code}":`, err);
      return false;
    })
    .finally(() => {
      inFlight.delete(code);
    });

  inFlight.set(code, promise);
  return promise;
}

export function lookupPackTranslation(text: string, lang: string): string | null {
  const code = (lang || 'en').split('-')[0].toLowerCase();
  if (code === 'en' || !text) return text;
  const map = loadedMaps.get(code);
  if (!map) return null;
  return map.get(text.toLowerCase().trim()) ?? null;
}
