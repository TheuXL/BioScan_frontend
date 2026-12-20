import { EnsoIndicesChart } from './EnsoIndicesChart';
import { EnsoStatusCard } from './EnsoStatusCard';

export function EnsoPanel() {
  return (
    <>
      <EnsoStatusCard />
      <EnsoIndicesChart />
    </>
  );
}
