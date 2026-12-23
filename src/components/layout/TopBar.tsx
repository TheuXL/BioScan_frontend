import { useEffect, useRef, useState, type FormEvent } from 'react';
import { RefreshCw, Search } from 'lucide-react';
import { useQueryClient } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';
import type { AppDomain } from '../../layers/types';
import { useAppStore } from '../../store/useAppStore';
import { parseCoordinates } from '../../lib/format';
import { LanguageSwitcher } from './LanguageSwitcher';
import bioscanLogo from '../../assets/bioscan-logo.png';

const DOMAINS: AppDomain[] = ['fire', 'ocean', 'climate', 'forests', 'enso'];

interface TopBarProps {
  activeDomain: AppDomain;
  onDomainChange: (domain: AppDomain) => void;
}

export function TopBar({ activeDomain, onDomainChange }: TopBarProps) {
  const { t } = useTranslation();
  const queryClient = useQueryClient();
  const setPickedLocation = useAppStore((s) => s.setPickedLocation);
  const [coordInput, setCoordInput] = useState('');
  const [hasCoordError, setHasCoordError] = useState(false);
  const chipRowRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const row = chipRowRef.current;
    if (!row) return;

    const revealActive = () => {
      const active = row.querySelector<HTMLElement>('[data-active="true"]');
      if (!active) return;
      const rowRect = row.getBoundingClientRect();
      const activeRect = active.getBoundingClientRect();
      if (activeRect.left < rowRect.left + 8) {
        row.scrollLeft -= rowRect.left + 8 - activeRect.left;
      } else if (activeRect.right > rowRect.right - 8) {
        row.scrollLeft += activeRect.right - (rowRect.right - 8);
      }
    };

    revealActive();
    window.addEventListener('resize', revealActive);
    return () => window.removeEventListener('resize', revealActive);
  }, [activeDomain]);

  function handleCoordSearch(e: FormEvent) {
    e.preventDefault();
    const parsed = parseCoordinates(coordInput);
    if (!parsed) {
      setHasCoordError(true);
      return;
    }
    setHasCoordError(false);
    setPickedLocation(parsed);
  }

  return (
    <nav className="fixed top-0 left-0 w-full z-50 bg-surface/80 backdrop-blur-xl border-b border-white/10">
      <div className="flex justify-between items-center px-4 md:px-8 h-16">
        <div className="flex items-center gap-4 md:gap-8">
          <img src={bioscanLogo} alt="BioScan" className="h-9 w-auto" />
          <div className="hidden xl:flex items-center gap-6">
            {DOMAINS.map((id) => (
              <button
                key={id}
                type="button"
                onClick={() => onDomainChange(id)}
                className={`font-medium transition-colors pb-1 whitespace-nowrap ${
                  activeDomain === id
                    ? 'text-secondary-container font-bold border-b-2 border-secondary-container'
                    : 'text-on-surface-variant hover:text-secondary'
                }`}
              >
                {t(`domains.${id}.short`)}
              </button>
            ))}
          </div>
        </div>

        <div className="flex items-center gap-3">
          <form onSubmit={handleCoordSearch} className="relative hidden xl:block">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-outline w-4 h-4" />
            <input
              className="border-b border-outline/30 focus:border-secondary-container focus:ring-0 text-on-surface pl-9 pr-4 py-1.5 rounded-none outline-none font-label-md placeholder:text-outline w-48 transition-colors bg-transparent"
              placeholder={t('topBar.searchPlaceholder')}
              type="text"
              aria-label={t('topBar.searchLabel')}
              value={coordInput}
              onChange={(e) => setCoordInput(e.target.value)}
            />
            {hasCoordError && (
              <p className="absolute top-full left-0 text-[10px] text-error-container mt-1">{t('topBar.searchError')}</p>
            )}
          </form>
          <LanguageSwitcher />
          <button
            type="button"
            className="text-secondary hover:text-secondary-container transition-colors p-1 min-h-11 min-w-11"
            aria-label={t('topBar.refresh')}
            onClick={() => queryClient.invalidateQueries()}
          >
            <RefreshCw className="w-5 h-5" />
          </button>
        </div>
      </div>
      <div
        ref={chipRowRef}
        className="xl:hidden flex gap-1.5 overflow-x-auto px-3 pb-2 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
      >
        {DOMAINS.map((id) => (
          <button
            key={id}
            type="button"
            data-active={activeDomain === id ? 'true' : 'false'}
            onClick={() => onDomainChange(id)}
            className={`shrink-0 min-h-11 whitespace-nowrap rounded-full px-2.5 text-sm font-medium border ${
              activeDomain === id
                ? 'bg-secondary-container/20 text-secondary-container border-secondary-container/40'
                : 'text-on-surface-variant border-white/10'
            }`}
          >
            {t(`domains.${id}.short`)}
          </button>
        ))}
      </div>
    </nav>
  );
}
