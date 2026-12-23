import { useEffect, useMemo, useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';
import { useAppStore } from '../../store/useAppStore';
import { fetchFiresSyncStatus } from '../../api/endpoints/fire';
import {
  SST_ANOMALY_DAYS,
  SST_ANOMALY_LAYER_ID,
  sstDateOffset,
} from '../../layers/anomalia-sst-gibs/sstAnomaly';

const DEFAULT_DAYS = 7;
const MAX_DAYS = 30;
const DEBOUNCE_MS = 400;

function formatDate(d: Date) {
  return d.toISOString().slice(0, 10);
}

function rangeFromDays(endDate: string, days: number) {
  const end = new Date(endDate);
  const start = new Date(end);
  start.setDate(start.getDate() - days);
  return { startDate: formatDate(start), endDate };
}

function FireTimeSlider({ endDate }: { endDate: string }) {
  const { t } = useTranslation();
  const fireDateRange = useAppStore((s) => s.fireDateRange);
  const setFireDateRange = useAppStore((s) => s.setFireDateRange);
  const [days, setDays] = useState(DEFAULT_DAYS);

  useEffect(() => {
    if (!fireDateRange) {
      setDays(DEFAULT_DAYS);
      setFireDateRange(rangeFromDays(endDate, DEFAULT_DAYS));
    }
  }, [endDate, fireDateRange, setFireDateRange]);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      const next = rangeFromDays(endDate, days);
      if (
        fireDateRange?.startDate === next.startDate &&
        fireDateRange?.endDate === next.endDate
      ) {
        return;
      }
      setFireDateRange(next);
    }, DEBOUNCE_MS);

    return () => window.clearTimeout(timer);
  }, [days, endDate, fireDateRange, setFireDateRange]);

  return (
    <div className="glass-panel mx-auto w-full max-w-4xl rounded-xl p-3 md:p-4 pointer-events-auto">
      <p className="font-label text-outline text-xs mb-2 md:mb-3 uppercase">
        {t('timeSlider.title', { count: days })}
      </p>
      <div className="flex flex-col gap-2">
        <div className="flex justify-between gap-3 font-label text-outline text-xs">
          <span className="whitespace-nowrap">{fireDateRange?.startDate ?? rangeFromDays(endDate, days).startDate}</span>
          <span className="text-secondary-container font-bold whitespace-nowrap">
            {t('timeSlider.range', { count: days, date: fireDateRange?.endDate ?? endDate })}
          </span>
        </div>
        <input
          type="range"
          min={1}
          max={MAX_DAYS}
          value={days}
          className="w-full accent-secondary-container"
          onChange={(e) => setDays(Number(e.target.value))}
          aria-label={t('timeSlider.ariaLabel')}
        />
        <div className="flex justify-between text-[10px] text-outline">
          <span>{t('timeSlider.days', { count: 1 })}</span>
          <span>{t('timeSlider.days', { count: MAX_DAYS })}</span>
        </div>
      </div>
    </div>
  );
}

function SstTimeSlider() {
  const { t } = useTranslation();
  const sstDate = useAppStore((s) => s.sstDate);
  const sstEndDate = useAppStore((s) => s.sstEndDate);
  const setSstDate = useAppStore((s) => s.setSstDate);
  const [daysBack, setDaysBack] = useState(0);
  const sliderValue = SST_ANOMALY_DAYS - 1 - daysBack;

  useEffect(() => {
    if (!sstEndDate) return;
    setSstDate(sstDateOffset(sstEndDate, daysBack));
  }, [daysBack, sstEndDate, setSstDate]);

  if (!sstEndDate) return null;

  return (
    <div className="glass-panel mx-auto w-full max-w-4xl rounded-xl p-3 md:p-4 pointer-events-auto">
      <p className="font-label text-outline text-xs mb-2 md:mb-3 uppercase">
        {t('timeSlider.sstTitle', { date: sstDate })}
      </p>
      <div className="flex flex-col gap-2">
        <div className="flex justify-between gap-3 font-label text-outline text-xs">
          <span className="whitespace-nowrap">{sstDateOffset(sstEndDate, SST_ANOMALY_DAYS - 1)}</span>
          <span className="text-secondary-container font-bold whitespace-nowrap">{sstDate}</span>
        </div>
        <input
          type="range"
          min={0}
          max={SST_ANOMALY_DAYS - 1}
          value={sliderValue}
          className="w-full accent-secondary-container"
          onChange={(e) => setDaysBack(SST_ANOMALY_DAYS - 1 - Number(e.target.value))}
          aria-label={t('timeSlider.sstAriaLabel')}
        />
        <div className="flex justify-between text-[10px] text-outline">
          <span>{t('timeSlider.sstOlder')}</span>
          <span>{t('timeSlider.sstLatest')}</span>
        </div>
      </div>
    </div>
  );
}

export function TimeSlider() {
  const activeDomain = useAppStore((s) => s.activeDomain);
  const activeLayerIds = useAppStore((s) => s.activeLayerIds);
  const fireDateRange = useAppStore((s) => s.fireDateRange);
  const setFireDateRange = useAppStore((s) => s.setFireDateRange);

  const fireActive = activeDomain === 'fire' && activeLayerIds.includes('incendio-nasa');
  const sstActive = activeDomain === 'enso' && activeLayerIds.includes(SST_ANOMALY_LAYER_ID);

  const syncStatus = useQuery({
    queryKey: ['fires', 'sync-status'],
    queryFn: fetchFiresSyncStatus,
    enabled: fireActive,
    staleTime: 60_000,
  });

  const endDate = useMemo(() => {
    if (syncStatus.data?.lastSyncTime) {
      return formatDate(new Date(syncStatus.data.lastSyncTime));
    }
    return formatDate(new Date());
  }, [syncStatus.data?.lastSyncTime]);

  useEffect(() => {
    if (!fireActive && fireDateRange) setFireDateRange(null);
  }, [fireActive, fireDateRange, setFireDateRange]);

  if (!fireActive && !sstActive) return null;

  return (
    <div className="absolute bottom-[6.75rem] lg:bottom-16 left-0 lg:left-80 right-0 md:right-80 lg:right-96 px-3 md:px-6 lg:px-8 z-30 pointer-events-none">
      <div className="flex flex-col gap-2">
        {sstActive && <SstTimeSlider />}
        {fireActive && <FireTimeSlider endDate={endDate} />}
      </div>
    </div>
  );
}
