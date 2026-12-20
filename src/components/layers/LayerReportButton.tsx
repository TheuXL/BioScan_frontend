import { useCallback, useState } from 'react';
import { FileDown } from 'lucide-react';
import { humanApiError } from '../../api/client';
import { downloadLayerReport } from '../../api/endpoints/reports';
import { useLayerQueryParams } from '../../hooks/useLayerQueryParams';
import { DEFAULT_REPORT_LANGUAGE } from '../../lib/reportLanguages';
import type { ReportLanguage, ReportLayerId } from '../../layers/types';
import { ReportLanguageModal } from './ReportLanguageModal';

interface LayerReportButtonProps {
  layerId: string;
  layerName: string;
  reportId: ReportLayerId;
}

export function LayerReportButton({ layerId, layerName, reportId }: LayerReportButtonProps) {
  const { queryParams } = useLayerQueryParams(layerId);
  const [isOpen, setIsOpen] = useState(false);
  const [language, setLanguage] = useState<ReportLanguage>(DEFAULT_REPORT_LANGUAGE);
  const [isDownloading, setIsDownloading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleClose = useCallback(() => {
    setIsOpen(false);
    setError(null);
  }, []);

  const handleDownload = async (selected: ReportLanguage) => {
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
        className="flex items-center gap-1 text-xs text-secondary-container hover:underline"
        onClick={(e) => {
          e.preventDefault();
          setIsOpen(true);
        }}
      >
        <FileDown className="w-3 h-3" />
        Baixar relatório PDF
      </button>
      {isOpen && (
        <ReportLanguageModal
          layerName={layerName}
          initialLanguage={language}
          isDownloading={isDownloading}
          error={error}
          onConfirm={(selected) => void handleDownload(selected)}
          onClose={handleClose}
        />
      )}
    </div>
  );
}
