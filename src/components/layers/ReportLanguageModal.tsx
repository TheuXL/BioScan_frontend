import { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { FileDown, Loader2, X } from 'lucide-react';
import { Button } from '../ui/Button';
import { REPORT_LANGUAGE_OPTIONS } from '../../lib/reportLanguages';
import type { ReportLanguage } from '../../layers/types';

interface ReportLanguageModalProps {
  layerName: string;
  initialLanguage: ReportLanguage;
  isDownloading: boolean;
  error: string | null;
  onConfirm: (language: ReportLanguage) => void;
  onClose: () => void;
}

export function ReportLanguageModal({
  layerName,
  initialLanguage,
  isDownloading,
  error,
  onConfirm,
  onClose,
}: ReportLanguageModalProps) {
  const [language, setLanguage] = useState<ReportLanguage>(initialLanguage);

  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !isDownloading) onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [isDownloading, onClose]);

  return createPortal(
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center bg-black/60 p-4"
      onClick={() => !isDownloading && onClose()}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="report-language-title"
        className="glass-panel active-card rounded-xl w-full max-w-2xl max-h-[85vh] flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4 p-5 pb-3">
          <div>
            <h2 id="report-language-title" className="text-lg font-medium text-on-surface">
              Baixar relatório PDF
            </h2>
            <p className="text-xs text-on-surface-variant mt-1">
              {layerName} · Escolha o idioma em que o relatório será gerado.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            disabled={isDownloading}
            className="text-outline hover:text-secondary-container p-1 disabled:opacity-50"
            aria-label="Fechar"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div
          role="radiogroup"
          aria-label="Idioma do relatório"
          className="grid grid-cols-1 sm:grid-cols-2 gap-2 px-5 overflow-y-auto"
        >
          {REPORT_LANGUAGE_OPTIONS.map((option) => {
            const selected = option.code === language;
            return (
              <button
                key={option.code}
                type="button"
                role="radio"
                aria-checked={selected}
                disabled={isDownloading}
                onClick={() => setLanguage(option.code)}
                className={`rounded-lg border px-3 py-2 text-left transition-colors ${
                  selected
                    ? 'border-secondary-container bg-secondary-container/10'
                    : 'border-outline-variant hover:border-secondary-container/50'
                }`}
              >
                <span className="flex items-baseline justify-between gap-2">
                  <span className="text-sm font-medium text-on-surface">{option.name}</span>
                  <span className="text-sm text-secondary-container" lang={option.code}>
                    {option.nativeName}
                  </span>
                </span>
                <span className="block font-label text-outline mt-0.5">{option.speakers}</span>
              </button>
            );
          })}
        </div>

        <div className="p-5 pt-4 flex flex-col gap-2">
          {error && <p className="text-xs text-error">{error}</p>}
          <div className="flex justify-end gap-2">
            <Button type="button" variant="ghost" onClick={onClose} disabled={isDownloading}>
              Cancelar
            </Button>
            <Button type="button" onClick={() => onConfirm(language)} disabled={isDownloading}>
              {isDownloading ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <FileDown className="w-4 h-4" />
              )}
              {isDownloading ? 'Gerando PDF...' : 'Gerar PDF'}
            </Button>
          </div>
        </div>
      </div>
    </div>,
    document.body,
  );
}
