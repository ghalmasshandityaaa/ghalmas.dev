import type { Chapter } from './chapters';

export const operations: Chapter[] = [
  {
    topic: 'Queues',
    heading: 'Job queues',
    note: 'At NRI, I queued translation requests in Azure Service Bus. The queue can hold new requests while workers wait for a translation provider to respond.',
    stages: [
      [['Request', 'Source text', 'wave']],
      [['Service Bus', 'Azure queue', 'queue', true]],
      [['Worker', 'Translation', 'cube']],
      [
        ['AI models', 'Gemini, OpenAI', 'sphere'],
        ['Translator', 'Azure AI', 'orbit'],
      ],
    ],
  },
  {
    topic: 'Storage',
    heading: 'Data persistence',
    note: 'At Phillip, I changed how Rust workers received market updates and wrote them to SQL Server. The full path handled about five times as many updates per second.',
    stages: [
      [
        ['Kafka', 'Events', 'queue'],
        ['TCP', 'Stream', 'wave'],
      ],
      [['Rust workers', 'Market data', 'cube', true]],
      [['SQL Server', 'Stored updates', 'store']],
    ],
  },
  {
    topic: 'Delivery',
    heading: 'Cloud delivery',
    note: 'At NRI, I reviewed backend changes and set up the CI/CD pipeline. Packaging a service as a container keeps its runtime and code together when it ships to AWS.',
    stages: [
      [['Code review', 'Changes', 'wave']],
      [['Pipeline', 'CI/CD', 'queue']],
      [['Container', 'Code + runtime', 'cube', true]],
      [['AWS', 'Deployment', 'sphere']],
    ],
  },
];
