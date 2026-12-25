import {TestCheckout} from './components/TestCheckout';
import {createRoot} from 'react-dom/client';
import App from './App.tsx';
import './index.css';

// Tier 1 Google Maps Platform quota & auth failure listener
(window as any).gm_authFailure = () => {
  window.dispatchEvent(new CustomEvent('gmp-quota-exceeded'));
};
const origConsoleError = console.error;
console.error = (...args: unknown[]) => {
  origConsoleError.apply(console, args);
  const msg = args.map((a) => String(a)).join(' ');
  if (msg.includes('OverQuotaMapError') || msg.includes('QuotaExceededError')) {
    window.dispatchEvent(new CustomEvent('gmp-quota-exceeded'));
  }
};

const rootEl = document.getElementById('root');
if (rootEl) {
  try {
    createRoot(rootEl).render(<App Integration={import.meta.env.VITE_TEST_COMMERCE_ORIGIN ? TestCheckout : undefined} />);
    (window as any).__REFIRELY_MOUNTED__ = true;
    if ((window as any).__REFIRELY_BOOT_TIMER__) {
      clearTimeout((window as any).__REFIRELY_BOOT_TIMER__);
    }
    try {
      sessionStorage.removeItem('refirely_boot_reload_at');
      sessionStorage.removeItem('refirely_chunk_reload_at');
      const currentUrl = new URL(window.location.href);
      if (currentUrl.searchParams.has('_r')) {
        currentUrl.searchParams.delete('_r');
        window.history.replaceState({}, '', currentUrl.toString());
      }
    } catch {}
  } catch (err: any) {
    (window as any).__REFIRELY_SHOW_BOOT_ERROR__?.(err?.message || String(err));
  }
}
