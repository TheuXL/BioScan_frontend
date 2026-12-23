import { useEnsoView } from '../../hooks/useEnsoView';
import { EnsoDetailView } from './EnsoDetailView';
import { EnsoOverview } from './EnsoOverview';

export function EnsoPanel() {
  const { view, openView, closeView } = useEnsoView();

  if (view) {
    return <EnsoDetailView view={view} onOpen={openView} onBack={closeView} />;
  }

  return <EnsoOverview onOpen={openView} />;
}
