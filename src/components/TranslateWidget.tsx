import { useEffect, useState } from 'react';
import { Globe } from 'lucide-react';

export interface LanguageOption {
  code: string;
  label: string;
  native: string;
}

export const SUPPORTED_LANGUAGES: LanguageOption[] = [
  { code: 'en', label: 'EN', native: 'English' },
  { code: 'hi', label: 'HI', native: 'हिन्दी (Hindi)' },
  { code: 'kn', label: 'KN', native: 'ಕನ್ನಡ (Kannada)' },
  { code: 'te', label: 'TE', native: 'తెలుగు (Telugu)' },
  { code: 'ta', label: 'TA', native: 'தமிழ் (Tamil)' },
  { code: 'ml', label: 'ML', native: 'മലയാളം (Malayalam)' },
  { code: 'mr', label: 'MR', native: 'मराठी (Marathi)' },
  { code: 'gu', label: 'GU', native: 'ગુજરાતી (Gujarati)' },
  { code: 'bn', label: 'BN', native: 'বাংলা (Bengali)' },
  { code: 'es', label: 'ES', native: 'Español' },
  { code: 'fr', label: 'FR', native: 'Français' },
  { code: 'de', label: 'DE', native: 'Deutsch' },
  { code: 'ja', label: 'JA', native: '日本語' },
  { code: 'zh-CN', label: 'ZH', native: '简体中文' },
];

declare global {
  interface Window {
    google?: {
      translate?: {
        TranslateElement: new (
          options: {
            pageLanguage: string;
            includedLanguages: string;
            layout?: number;
            autoDisplay?: boolean;
          },
          elementId: string
        ) => unknown;
      };
    };
    googleTranslateElementInit?: () => void;
  }
}

const INCLUDED = SUPPORTED_LANGUAGES.map((l) => l.code).join(',');
const SCRIPT_ID = 'google-translate-script';

function getCurrentLangFromCookie(): string {
  const match = document.cookie.match(/(?:^|;\s*)googtrans=\/[^/]+\/([^;]+)/);
  if (match && match[1]) {
    const code = decodeURIComponent(match[1]);
    if (SUPPORTED_LANGUAGES.some((l) => l.code === code)) return code;
  }
  return 'en';
}

function setGoogTransCookie(langCode: string) {
  const host = window.location.hostname;
  if (langCode === 'en') {
    document.cookie = 'googtrans=; path=/; max-age=0';
    if (host && host !== 'localhost') {
      document.cookie = `googtrans=; path=/; domain=${host}; max-age=0`;
      document.cookie = `googtrans=; path=/; domain=.${host}; max-age=0`;
    }
    return;
  }
  const value = `/en/${langCode}`;
  document.cookie = `googtrans=${value}; path=/`;
  if (host && host !== 'localhost') {
    document.cookie = `googtrans=${value}; path=/; domain=${host}`;
    document.cookie = `googtrans=${value}; path=/; domain=.${host}`;
  }
}

function applyTranslationViaCombo(langCode: string): boolean {
  const combo = document.querySelector<HTMLSelectElement>('.goog-te-combo');
  if (!combo) return false;
  combo.value = langCode === 'en' ? '' : langCode;
  combo.dispatchEvent(new Event('change', { bubbles: true }));
  // Google Translate sometimes resets to original only via a second event or selecting 'en'
  if (langCode === 'en') {
    const restoreBtn = document.querySelector<HTMLButtonElement>(
      '.goog-te-banner-frame'
    );
    if (restoreBtn) {
      try {
        const frame = restoreBtn as unknown as HTMLIFrameElement;
        const innerBtn = frame.contentDocument?.querySelector<HTMLElement>(
          '.goog-close-link, button[id*="restore"]'
        );
        innerBtn?.click();
      } catch {
        // cross-origin iframe, ignore
      }
    }
  }
  return true;
}

export function TranslateWidget() {
  const [selectedLang, setSelectedLang] = useState<string>(() =>
    typeof document !== 'undefined' ? getCurrentLangFromCookie() : 'en'
  );
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const initTranslate = () => {
      const container = document.getElementById('google_translate_element');
      if (!container || container.childElementCount > 0) {
        setReady(true);
        return;
      }
      if (window.google?.translate?.TranslateElement) {
        new window.google.translate.TranslateElement(
          {
            pageLanguage: 'en',
            includedLanguages: INCLUDED,
            autoDisplay: false,
          },
          'google_translate_element'
        );
        setReady(true);
      }
    };

    window.googleTranslateElementInit = initTranslate;

    if (window.google?.translate?.TranslateElement) {
      initTranslate();
      return;
    }

    if (!document.getElementById(SCRIPT_ID)) {
      const script = document.createElement('script');
      script.id = SCRIPT_ID;
      script.src =
        'https://translate.google.com/translate_a/element.js?cb=googleTranslateElementInit';
      script.async = true;
      script.onerror = () => {
        setReady(false);
      };
      document.body.appendChild(script);
    }

    // Periodically check in case combo appears slightly after script init
    const poll = window.setInterval(() => {
      if (document.querySelector('.goog-te-combo')) {
        setReady(true);
        window.clearInterval(poll);
      }
    }, 300);

    return () => {
      window.clearInterval(poll);
    };
  }, []);

  const handleLanguageChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const langCode = e.target.value;
    setSelectedLang(langCode);
    setGoogTransCookie(langCode);

    const applied = applyTranslationViaCombo(langCode);
    if (!applied && ready) {
      window.setTimeout(() => {
        applyTranslationViaCombo(langCode);
      }, 250);
    }

    // When switching back to English, if Google Translate still leaves translated font nodes, reload cleanly
    if (langCode === 'en' && document.documentElement.classList.contains('translated-ltr')) {
      window.setTimeout(() => {
        if (document.documentElement.classList.contains('translated-ltr')) {
          window.location.reload();
        }
      }, 200);
    }
  };

  return (
    <div
      className="notranslate pointer-events-auto relative flex items-center"
      translate="no"
    >
      {/* Hidden native Google Translate mount point */}
      <div
        id="google_translate_element"
        className="pointer-events-none fixed -top-[9999px] -left-[9999px] opacity-0"
        aria-hidden="true"
      />

      {/* Styled dark phosphor language selector */}
      <label className="group flex cursor-pointer items-center gap-1.5 rounded-[8px] border border-[rgba(242,237,230,0.2)] bg-[rgba(16,16,16,0.88)] px-2.5 py-1.5 text-[#f2ede6] transition-colors hover:border-[rgba(255,138,61,0.65)] hover:text-[#ff8a3d]">
        <Globe className="h-3.5 w-3.5 shrink-0 text-[#ff8a3d]" aria-hidden="true" />
        <span className="sr-only">Translate page</span>
        <select
          value={selectedLang}
          onChange={handleLanguageChange}
          aria-label="Select display language"
          className="notranslate max-w-[72px] cursor-pointer appearance-none truncate bg-transparent pr-1 text-[#f2ede6] outline-none sm:max-w-[132px]"
          style={{
            fontSize: 'var(--small)',
            letterSpacing: '0.04em',
            textTransform: 'uppercase',
            fontFamily: 'inherit',
          }}
          translate="no"
        >
          {SUPPORTED_LANGUAGES.map((lang) => (
            <option
              key={lang.code}
              value={lang.code}
              className="bg-[#101010] text-[#f2ede6]"
              style={{ textTransform: 'none' }}
            >
              {lang.native}
            </option>
          ))}
        </select>
        <span
          aria-hidden="true"
          className="pointer-events-none -ml-0.5 text-[9px] text-[rgba(242,237,230,0.6)] group-hover:text-[#ff8a3d]"
        >
          ▾
        </span>
      </label>
    </div>
  );
}
