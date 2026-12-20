import { useTranslation } from 'react-i18next';

export function AppFooter() {
  const { t } = useTranslation();
  return (
    <footer className="fixed bottom-0 left-0 w-full z-30 flex justify-center px-4 md:px-8 py-2 bg-surface-container-lowest/50 backdrop-blur-md border-t border-white/5">
      <div className="font-label text-outline text-center">
        {t('app.footer')}
      </div>
    </footer>
  );
}
