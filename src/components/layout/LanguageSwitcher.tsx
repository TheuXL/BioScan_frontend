import { useEffect, useRef, useState } from 'react';
import { Check, Languages } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { currentLanguage, setLanguage } from '../../i18n';
import { LANGUAGE_OPTIONS, type AppLanguage } from '../../i18n/languages';

export function LanguageSwitcher() {
  const { t } = useTranslation();
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);
  const active = currentLanguage();

  useEffect(() => {
    if (!open) return;
    const handlePointer = (event: MouseEvent) => {
      if (!containerRef.current?.contains(event.target as Node)) setOpen(false);
    };
    const handleKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setOpen(false);
    };
    document.addEventListener('mousedown', handlePointer);
    document.addEventListener('keydown', handleKey);
    return () => {
      document.removeEventListener('mousedown', handlePointer);
      document.removeEventListener('keydown', handleKey);
    };
  }, [open]);

  const handleSelect = (language: AppLanguage) => {
    setOpen(false);
    void setLanguage(language);
  };

  return (
    <div ref={containerRef} className="relative">
      <button
        type="button"
        className="flex items-center gap-1 text-outline hover:text-secondary transition-colors p-1"
        aria-label={t('topBar.language')}
        aria-haspopup="listbox"
        aria-expanded={open}
        title={t('topBar.language')}
        onClick={() => setOpen((value) => !value)}
      >
        <Languages className="w-4 h-4" />
        <span className="font-label-md text-[11px] uppercase">{active}</span>
      </button>
      {open && (
        <ul
          role="listbox"
          aria-label={t('topBar.language')}
          className="absolute end-0 top-full mt-2 w-48 max-h-[calc(100vh-5rem)] overflow-y-auto rounded-lg border border-white/10 bg-surface/95 backdrop-blur-xl py-1 shadow-xl"
        >
          {LANGUAGE_OPTIONS.map((option) => (
            <li key={option.code}>
              <button
                type="button"
                role="option"
                aria-selected={option.code === active}
                lang={option.locale}
                dir={option.dir}
                onClick={() => handleSelect(option.code)}
                className={`flex w-full items-center justify-between gap-2 px-3 py-1.5 text-start text-sm transition-colors ${
                  option.code === active
                    ? 'text-secondary-container'
                    : 'text-on-surface-variant hover:bg-white/5 hover:text-on-surface'
                }`}
              >
                <span>{option.nativeName}</span>
                {option.code === active && <Check className="w-3.5 h-3.5 shrink-0" />}
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
