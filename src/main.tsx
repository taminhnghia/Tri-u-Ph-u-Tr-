import { createRoot } from 'react-dom/client';
import App from './App.tsx';
import './index.css';

function isThirdPartyExtensionError(message: string, stackOrFile: string): boolean {
  const combined = `${message} ${stackOrFile}`.toLowerCase();
  return (
    combined.includes('chrome-extension://') ||
    combined.includes('moz-extension://') ||
    combined.includes('safari-extension://') ||
    combined.includes('safari-web-extension://') ||
    combined.includes('failed to connect to metamask')
  );
}

if (typeof window !== 'undefined') {
  window.addEventListener(
    'unhandledrejection',
    (event) => {
      const reason = event.reason;
      const message =
        typeof reason === 'string'
          ? reason
          : reason && typeof reason === 'object' && 'message' in reason
            ? String((reason as { message?: unknown }).message ?? '')
            : '';
      const stack =
        reason && typeof reason === 'object' && 'stack' in reason
          ? String((reason as { stack?: unknown }).stack ?? '')
          : '';
      if (isThirdPartyExtensionError(message, stack)) {
        event.preventDefault();
        event.stopImmediatePropagation();
      }
    },
    true
  );

  window.addEventListener(
    'error',
    (event) => {
      const message = String(event.message ?? '');
      const source = `${event.filename ?? ''} ${event.error?.stack ?? ''}`;
      if (isThirdPartyExtensionError(message, source)) {
        event.preventDefault();
        event.stopImmediatePropagation();
      }
    },
    true
  );
}

createRoot(document.getElementById('root')!).render(<App />);
