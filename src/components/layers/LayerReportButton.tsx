import { useCallback, useState } from 'react';
import { FileDown } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { humanApiError } from '../../api/client';
import { downloadLayerReport } from '../../api/endpoints/reports';
import { useLayerQueryParams } from '../../hooks/useLayerQueryParams';
import { currentLanguage } from '../../i18n';
import type { AppLanguage } from '../../i18n/languages';
import type { ReportLayerId } from '../../layers/types';
import { ReportLanguageModal } from './ReportLanguageModal';

interface LayerReportButtonProps {
  layerId: string;
  layerName: string;
  reportId: ReportLayerId;
}

export function LayerReportButton({ layerId, layerName, reportId }: LayerReportButtonProps) {
  const { t } = useTranslation();
  const { queryParams } = useLayerQueryParams(layerId);
  const [isOpen, setIsOpen] = useState(false);
  const [language, setLanguage] = useState<AppLanguage | null>(null);
  const [isDownloading, setIsDownloading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleClose = useCallback(() => {
    setIsOpen(false);
    setError(null);
  }, []);

  const handleDownload = async (selected: AppLanguage) => {
    setLanguage(selected);
    setIsDownloading(true);
    setError(null);
    try {
      await downloadLayerReport(reportId, selected, queryParams);
      setIsOpen(false);
    } catch (err) {
      setError(humanApiError(err));
    } finally {
      setIsDownloading(false);
    }
  };

  return (
    <div className="mt-2">
      <button
        type="button"
        className="min-h-11 flex items-center gap-1.5 text-xs text-secondary-container hover:underline"
        onClick={(e) => {
          e.preventDefault();
          setIsOpen(true);
        }}
      >
        <FileDown className="w-3 h-3" />
        {t('report.download')}
      </button>
      {isOpen && (
        <ReportLanguageModal
          layerName={layerName}
          initialLanguage={language ?? currentLanguage()}
          isDownloading={isDownloading}
          error={error}
          onConfirm={(selected) => void handleDownload(selected)}
          onClose={handleClose}
        />
      )}
    </div>
  );
}
