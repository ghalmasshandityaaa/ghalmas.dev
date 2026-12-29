export const linkedin = 'https://www.linkedin.com/in/ghalmas-shanditya-putra-agung/';
export const github = 'https://github.com/ghalmasshandityaaa';

export const jobs = [
  {
    id: 'phillip',
    name: 'Phillip Sekuritas Indonesia',
    employer: 'PT. Phillip Sekuritas Indonesia',
    role: 'Senior Backend Engineer',
    dates: 'Mar 2026 – Present',
    story: 'At market close, processing 25 million price updates took more than 15 minutes. I rewrote the real-time pricing engine in Rust with Tokio and raw TCP, bringing that time down to under 4 minutes.',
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
  },
  {
    id: 'aizen',
    name: 'Aizen Indonesia',
    employer: 'Aizen Indonesia',
    role: 'Backend Engineer (Middle II)',
    dates: 'Jul 2025 – Mar 2026',
    story: 'Riders paid for their electric motorcycles in daily installments. I connected Xendit and Midtrans to Aizen’s backend and handled their webhooks so we could track the status of each payment.',
    notes: [
      {
        title: 'Response times',
        body: 'I cached data in Redis and tuned how BullMQ processed jobs to reduce database load and speed up API responses.',
      },
      {
        title: 'Migration design',
        body: 'I designed the migration from Express.js and MongoDB to Go and PostgreSQL, including the new database schema, and proposed RabbitMQ for the next version’s queues.',
      },
    ],
  },
  {
    id: 'nri',
    name: 'NRI Indonesia',
    employer: 'PT. Nomura Research Institute Indonesia',
    role: 'Backend Engineer',
    dates: 'Dec 2022 – Jun 2025',
    story: 'As technical lead on an enterprise project, I planned the work with our product manager. I designed the system, defined the API contracts and took responsibility for the AWS infrastructure and deployments.',
    notes: [
      {
        title: 'B2B marketplace',
        body: 'I migrated Spring Boot services to NestJS and Go microservices. I used AWS Lambda and S3 in the new backend and ran load tests with k6.',
      },
      {
        title: 'Data warehouse',
        body: 'I built data services with PostgreSQL and Redis. I defined the AWS infrastructure in Terraform, with SNS and SQS for messaging and S3 for storage.',
      },
      {
        title: 'Enterprise project',
        body: 'I reviewed the backend team’s code, set up the CI/CD pipeline and deployed our services in containers on AWS.',
      },
      {
        title: 'Internal translation platform',
        body: 'I built services on Azure that queued translation requests through Service Bus and integrated Gemini, OpenAI and Azure AI Translator.',
      },
    ],
  },
  {
    id: 'dinotis',
    name: 'Dinotis',
    employer: 'PT. Davel Surya Cipta',
    role: 'Backend Developer',
    dates: 'Oct 2022 – Mar 2024',
    story: 'On Dinotis, fans could talk with creators over video. I built and refactored the NestJS and Go services around those calls and connected the platform to five external services.',
    notes: [
      {
        title: 'Integrations',
        body: 'I connected Dinotis to Twilio, Slack, Dyte, Google Cloud Storage and the Google Play Store API.',
      },
      {
        title: 'Background jobs',
        body: 'I set up BullMQ queues for background work in production and tuned MySQL and Redis to keep the APIs responsive.',
      },
    ],
  },
  {
    id: 'greatday',
    name: 'GreatDay HR',
    employer: 'PT. People Intelligence Indonesia',
    role: 'Backend Developer',
    dates: 'Oct 2021 – Nov 2022',
    story: 'Employees used GreatDay HR to record attendance and access wages they’d already earned before payday. I moved the backend from LoopBack.js to NestJS and connected one client API and six financial service providers.',
    notes: [
      {
        title: 'Financial services',
        body: 'I integrated Advance AI, Kredible, Progeny, E2Pay, RajaBiller and FLIP.',
      },
      {
        title: 'API performance',
        body: 'I optimized database queries and tuned MySQL and Redis to reduce response times.',
      },
    ],
  },
  {
    id: 'startuphub',
    name: 'StartupHub.id',
    employer: 'StartupHub.id',
    role: 'Fullstack Developer',
    dates: 'Dec 2020 – Jun 2021',
    story: 'I built Hyasrumah from the ground up. I designed the MySQL database, wrote the backend and frontend in PHP with Laravel, and deployed the product through cPanel.',
    notes: [],
  },
  {
    id: 'telkom',
    name: 'Telkom Indonesia',
    employer: 'PT. Telkom Indonesia Witel Sidoarjo',
    role: 'Admin Data Management',
    dates: 'Jun 2020 – Aug 2020',
    story: 'I checked customer records in Telkom’s database and corrected more than 4,000 discrepancies.',
    notes: [],
  },
] as const;
