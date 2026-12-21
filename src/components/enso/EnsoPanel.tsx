import { EnsoEpisodesCard } from './EnsoEpisodesCard';
import { EnsoForecastCard } from './EnsoForecastCard';
import { EnsoIndicesChart } from './EnsoIndicesChart';
import { EnsoStatusCard } from './EnsoStatusCard';

export function EnsoPanel() {
  return (
    <>
      <EnsoStatusCard />
      <EnsoForecastCard />
      <EnsoIndicesChart />
      <EnsoEpisodesCard />
    </>
  );
}
