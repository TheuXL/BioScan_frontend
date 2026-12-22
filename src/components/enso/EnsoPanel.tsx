import { BrazilOutlookGrid } from './BrazilOutlookGrid';
import { EnsoAlertsList } from './EnsoAlertsList';
import { EnsoEpisodesCard } from './EnsoEpisodesCard';
import { EnsoForecastCard } from './EnsoForecastCard';
import { EnsoIndicesChart } from './EnsoIndicesChart';
import { EnsoSignalsCard } from './EnsoSignalsCard';
import { EnsoStatusCard } from './EnsoStatusCard';

export function EnsoPanel() {
  return (
    <>
      <EnsoStatusCard />
      <EnsoForecastCard />
      <BrazilOutlookGrid />
      <EnsoAlertsList />
      <EnsoSignalsCard />
      <EnsoIndicesChart />
      <EnsoEpisodesCard />
    </>
  );
}
