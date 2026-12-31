import { phillipJob } from '@features/career/data/phillip-job';

export const marketDataStudy = {
  slug: 'market-data',
  title: 'Market data',
  job: phillipJob,
  caption: 'Price updates over TCP',
  lead: 'I rebuilt the pricing engine that sends market data to trading clients.',
  problemTitle: 'At market close',
  decisionTitle: 'Following a price to the screen',
  constraint:
    'At market close, the legacy .NET engine took more than 15 minutes to process 25 million price updates. A stalled TCP connection could also leave a client showing an old price.',
  decision:
    'I rewrote the engine in Rust, using Tokio and raw TCP. I built a monitor to flag stalled connections and compare the prices we published with the prices clients actually displayed.',
  outcome: 'Under four minutes',
  result:
    'That’s how long the new engine took to process the same 25 million updates. I measured two other changes separately: the rebuilt order queue handled 4× as many orders per second, and the storage pipeline wrote data to SQL Server at about 5× its previous rate.',
  stack: 'Rust, Tokio, TCP, Axum, Redis, Kafka, SQL Server',
} as const;
