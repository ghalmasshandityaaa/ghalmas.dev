import { JobId } from '../enums/job-id.enum';
import type { Job } from '../interfaces/job.interface';

export const phillipJob: Job = {
  id: JobId.Phillip,
  name: 'Phillip Sekuritas Indonesia',
  employer: 'PT. Phillip Sekuritas Indonesia',
  role: 'Senior Backend Engineer',
  dates: 'Mar 2026 – Present',
  story:
    'At market close, processing 25 million price updates took more than 15 minutes. I rewrote the real-time pricing engine in Rust with Tokio and raw TCP, bringing that time down to under 4 minutes.',
  notes: [
    {
      title: 'Order queue',
      body: 'I rebuilt the order queue with Rust, Axum and Redis. It handled 4× as many orders per second as the previous queue.',
    },
    {
      title: 'Market data storage',
      body: 'I redesigned how Rust workers received updates from Kafka and TCP and wrote them to SQL Server. End-to-end persistence throughput rose to about 5× its previous level.',
    },
    {
      title: 'Trade surveillance',
      body: 'I built a C# service that copied order and trade reports from the Indonesia Stock Exchange over FIX for monitoring, surveillance and reconciliation.',
    },
    {
      title: 'Price monitoring',
      body: 'I built a monitor to flag stalled connections and compare the prices the engine sent with the prices trading clients displayed.',
    },
  ],
};
