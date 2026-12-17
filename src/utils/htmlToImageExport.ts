declare global {
  interface Window {
    htmlToImage?: {
      toPng: (
        node: HTMLElement,
        options?: {
          quality?: number;
          pixelRatio?: number;
          cacheBust?: boolean;
          backgroundColor?: string;
          width?: number;
          height?: number;
          skipFonts?: boolean;
          style?: Partial<CSSStyleDeclaration>;
        }
      ) => Promise<string>;
      toBlob: (
        node: HTMLElement,
        options?: {
          quality?: number;
          pixelRatio?: number;
          cacheBust?: boolean;
          backgroundColor?: string;
          width?: number;
          height?: number;
          skipFonts?: boolean;
          style?: Partial<CSSStyleDeclaration>;
        }
      ) => Promise<Blob | null>;
    };
  }
}

export async function ensureHtmlToImageLoaded(): Promise<NonNullable<Window['htmlToImage']>> {
  if (typeof window !== 'undefined' && window.htmlToImage) {
    return window.htmlToImage;
  }

  return new Promise((resolve, reject) => {
    const existingScript = document.querySelector(
      'script[src*="html-to-image"]'
    ) as HTMLScriptElement | null;

    if (existingScript && window.htmlToImage) {
      resolve(window.htmlToImage);
      return;
    }

    const script = document.createElement('script');
    script.src = 'https://cdn.jsdelivr.net/npm/html-to-image@1.11.11/dist/html-to-image.js';
    script.crossOrigin = 'anonymous';
    script.onload = () => {
      if (window.htmlToImage) {
        resolve(window.htmlToImage);
      } else {
        reject(new Error('htmlToImage failed to initialize on window.'));
      }
    };
    script.onerror = () => reject(new Error('Failed to load html-to-image from CDN.'));
    document.head.appendChild(script);
  });
}

export function dataUrlToBlob(dataUrl: string): Blob {
  const parts = dataUrl.split(',');
  const mimeMatch = parts[0].match(/:(.*?);/);
  const mime = mimeMatch ? mimeMatch[1] : 'image/png';
  const binary = atob(parts[1]);
  const array = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) {
    array[i] = binary.charCodeAt(i);
  }
  return new Blob([array], { type: mime });
}
