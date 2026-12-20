import { apiGetBlob } from '../client';
import type { AppLanguage } from '../../i18n/languages';
import type { ReportLayerId } from '../../layers/types';

export async function downloadLayerReport(
  reportId: ReportLayerId,
  lang: AppLanguage,
  query?: Record<string, string | number>,
) {
  const { blob, fileName } = await apiGetBlob(`/api/reports/${reportId}/pdf`, {
    ...query,
    limit: undefined,
    offset: undefined,
    lang,
  });
  const href = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = href;
  anchor.download = fileName ?? `bioscan-${reportId}-${lang}.pdf`;
  document.body.appendChild(anchor);
  anchor.click();
  anchor.remove();
  URL.revokeObjectURL(href);
}
