import { useTranslation } from 'react-i18next';
import type { EnsoAgreement as EnsoAgreementData } from '../../api/types/enso';
import { formatEnsoValue } from '../../lib/format';

export function EnsoAgreement({ agreement }: { agreement: EnsoAgreementData }) {
  const { t } = useTranslation();

  if (agreement.total === 0) return null;

  return (
    <div className="space-y-1">
      <p className="text-xs text-on-surface">
        {t('enso.agreement', { agreeing: agreement.agreeing, total: agreement.total })}
      </p>
      <div className="flex flex-wrap gap-1">
        {agreement.votes.map((vote) => (
          <span
            key={vote.index}
            className={`rounded border px-1.5 py-0.5 text-[10px] ${
              vote.agrees ? 'border-secondary/40 text-secondary' : 'border-white/10 text-outline'
            }`}
          >
            {t(`enso.indices.${vote.index}`)} {formatEnsoValue(vote.value, vote.index)}
          </span>
        ))}
      </div>
    </div>
  );
}
