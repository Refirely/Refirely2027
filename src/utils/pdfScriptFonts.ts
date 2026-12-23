import type { jsPDF } from 'jspdf';

export interface ScriptFontSpec {
  id: string;
  family: string;
  regularUrl: string;
  boldUrl: string;
  regex: RegExp;
}

/**
 * Bundled Noto Sans script font families shipped in /public/fonts/noto/.
 * Each font is lazy-fetched only when the rendered country dossier actually
 * contains glyphs from that Unicode script block.
 */
export const BUNDLED_SCRIPT_FONTS: ScriptFontSpec[] = [
  {
    id: 'thai',
    family: 'NotoSansThai',
    regularUrl: '/fonts/noto/NotoSansThai-Regular.ttf',
    boldUrl: '/fonts/noto/NotoSansThai-Bold.ttf',
    regex: /[\u0E00-\u0E7F]/,
  },
  {
    id: 'devanagari',
    family: 'NotoSansDevanagari',
    regularUrl: '/fonts/noto/NotoSansDevanagari-Regular.ttf',
    boldUrl: '/fonts/noto/NotoSansDevanagari-Bold.ttf',
    regex: /[\u0900-\u097F]/,
  },
  {
    id: 'arabic',
    family: 'NotoSansArabic',
    regularUrl: '/fonts/noto/NotoSansArabic-Regular.ttf',
    boldUrl: '/fonts/noto/NotoSansArabic-Bold.ttf',
    regex: /[\u0600-\u06FF\u0750-\u077F\u08A0-\u08FF]/,
  },
  {
    id: 'khmer',
    family: 'NotoSansKhmer',
    regularUrl: '/fonts/noto/NotoSansKhmer-Regular.ttf',
    boldUrl: '/fonts/noto/NotoSansKhmer-Bold.ttf',
    regex: /[\u1780-\u17FF]/,
  },
  {
    id: 'lao',
    family: 'NotoSansLao',
    regularUrl: '/fonts/noto/NotoSansLao-Regular.ttf',
    boldUrl: '/fonts/noto/NotoSansLao-Bold.ttf',
    regex: /[\u0E80-\u0EFF]/,
  },
  {
    id: 'myanmar',
    family: 'NotoSansMyanmar',
    regularUrl: '/fonts/noto/NotoSansMyanmar-Regular.ttf',
    boldUrl: '/fonts/noto/NotoSansMyanmar-Bold.ttf',
    regex: /[\u1000-\u109F]/,
  },
  {
    id: 'hebrew',
    family: 'NotoSansHebrew',
    regularUrl: '/fonts/noto/NotoSansHebrew-Regular.ttf',
    boldUrl: '/fonts/noto/NotoSansHebrew-Bold.ttf',
    regex: /[\u0590-\u05FF]/,
  },
  {
    id: 'bengali',
    family: 'NotoSansBengali',
    regularUrl: '/fonts/noto/NotoSansBengali-Regular.ttf',
    boldUrl: '/fonts/noto/NotoSansBengali-Bold.ttf',
    regex: /[\u0980-\u09FF]/,
  },
  {
    id: 'tamil',
    family: 'NotoSansTamil',
    regularUrl: '/fonts/noto/NotoSansTamil-Regular.ttf',
    boldUrl: '/fonts/noto/NotoSansTamil-Bold.ttf',
    regex: /[\u0B80-\u0BFF]/,
  },
  {
    id: 'telugu',
    family: 'NotoSansTelugu',
    regularUrl: '/fonts/noto/NotoSansTelugu-Regular.ttf',
    boldUrl: '/fonts/noto/NotoSansTelugu-Bold.ttf',
    regex: /[\u0C00-\u0C7F]/,
  },
  {
    id: 'kannada',
    family: 'NotoSansKannada',
    regularUrl: '/fonts/noto/NotoSansKannada-Regular.ttf',
    boldUrl: '/fonts/noto/NotoSansKannada-Bold.ttf',
    regex: /[\u0C80-\u0CFF]/,
  },
  {
    id: 'malayalam',
    family: 'NotoSansMalayalam',
    regularUrl: '/fonts/noto/NotoSansMalayalam-Regular.ttf',
    boldUrl: '/fonts/noto/NotoSansMalayalam-Bold.ttf',
    regex: /[\u0D00-\u0D7F]/,
  },
  {
    id: 'georgian',
    family: 'NotoSansGeorgian',
    regularUrl: '/fonts/noto/NotoSansGeorgian-Regular.ttf',
    boldUrl: '/fonts/noto/NotoSansGeorgian-Bold.ttf',
    regex: /[\u10A0-\u10FF]/,
  },
  {
    id: 'armenian',
    family: 'NotoSansArmenian',
    regularUrl: '/fonts/noto/NotoSansArmenian-Regular.ttf',
    boldUrl: '/fonts/noto/NotoSansArmenian-Bold.ttf',
    regex: /[\u0530-\u058F]/,
  },
];

// CJK script ranges are NOT currently bundled as Noto Sans TTFs in /public/fonts/noto/.
const CJK_UNSUPPORTED_REGEX = /[\u3040-\u30FF\u3400-\u4DBF\u4E00-\u9FFF\uAC00-\uD7AF]/;

// Allowed Unicode character range covering Latin-1 + all bundled Noto script blocks.
const SUPPORTED_SCRIPT_CHARS_REGEX =
  /[^\x00-\xFF\u0530-\u058F\u0590-\u05FF\u0600-\u06FF\u0750-\u077F\u08A0-\u08FF\u0900-\u097F\u0980-\u09FF\u0B80-\u0BFF\u0C00-\u0C7F\u0C80-\u0CFF\u0D00-\u0D7F\u0E00-\u0E7F\u0E80-\u0EFF\u1000-\u109F\u10A0-\u10FF\u1780-\u17FF]/g;

const scriptFontCache = new Map<string, string>();

function arrayBufferToBase64(buffer: ArrayBuffer): string {
  let binary = '';
  const bytes = new Uint8Array(buffer);
  const chunkSize = 0x8000;
  for (let i = 0; i < bytes.length; i += chunkSize) {
    binary += String.fromCharCode(...bytes.subarray(i, i + chunkSize));
  }
  return btoa(binary);
}

async function fetchScriptFontBase64(url: string): Promise<string | null> {
  if (scriptFontCache.has(url)) {
    return scriptFontCache.get(url) || null;
  }
  try {
    const res = await fetch(url);
    if (!res.ok) return null;
    const buf = await res.arrayBuffer();
    if (buf.byteLength < 1000) return null;
    const b64 = arrayBufferToBase64(buf);
    scriptFontCache.set(url, b64);
    return b64;
  } catch {
    return null;
  }
}

export function detectScriptsInText(text: string): ScriptFontSpec[] {
  if (!text) return [];
  return BUNDLED_SCRIPT_FONTS.filter(spec => spec.regex.test(text));
}

export function hasUnsupportedCjkScript(text: string): boolean {
  if (!text) return false;
  return CJK_UNSUPPORTED_REGEX.test(text);
}

/**
 * Removes emojis and unbundled non-Latin glyphs while preserving all bundled
 * Noto Sans local scripts (Thai, Devanagari, Arabic, Khmer, Lao, Myanmar, etc.).
 */
export function stripUnsupportedNonLatin(text: string): string {
  return text.replace(SUPPORTED_SCRIPT_CHARS_REGEX, '');
}

/**
 * Lazy-loads and registers only the Noto Sans TTF fonts needed for scripts
 * appearing in the dossier text corpus. Returns the Set of registered script IDs.
 */
export async function loadRequiredScriptFonts(
  doc: jsPDF,
  sampleText: string
): Promise<Set<string>> {
  const needed = detectScriptsInText(sampleText);
  const loaded = new Set<string>();
  if (needed.length === 0) return loaded;

  await Promise.all(
    needed.map(async spec => {
      try {
        const [regularB64, boldB64] = await Promise.all([
          fetchScriptFontBase64(spec.regularUrl),
          fetchScriptFontBase64(spec.boldUrl),
        ]);
        if (!regularB64) return;
        const regFile = `${spec.family}-Regular.ttf`;
        const boldFile = `${spec.family}-Bold.ttf`;
        doc.addFileToVFS(regFile, regularB64);
        doc.addFont(regFile, spec.family, 'normal');
        doc.addFont(regFile, spec.family, 'italic');

        if (boldB64) {
          doc.addFileToVFS(boldFile, boldB64);
          doc.addFont(boldFile, spec.family, 'bold');
          doc.addFont(boldFile, spec.family, 'bolditalic');
        } else {
          doc.addFont(regFile, spec.family, 'bold');
          doc.addFont(regFile, spec.family, 'bolditalic');
        }
        loaded.add(spec.id);
      } catch (err) {
        console.warn(`Could not register script font ${spec.family}:`, err);
      }
    })
  );

  return loaded;
}

/**
 * Chooses the registered Noto Sans script font if the given string contains
 * glyphs from that script, otherwise returns fallbackFamily.
 */
export function getPdfFontForText(
  text: string,
  fallbackFamily: string,
  loadedScriptIds: Set<string>
): string {
  if (!text || loadedScriptIds.size === 0) return fallbackFamily;
  for (const spec of BUNDLED_SCRIPT_FONTS) {
    if (loadedScriptIds.has(spec.id) && spec.regex.test(text)) {
      return spec.family;
    }
  }
  return fallbackFamily;
}
