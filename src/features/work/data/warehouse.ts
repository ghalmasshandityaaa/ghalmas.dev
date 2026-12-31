import { nriJob } from '@features/career/data/nri-job';

export const warehouseStudy = {
  slug: 'warehouse',
  title: 'Data warehouse',
  job: nriJob,
  caption: '20 NestJS applications',
  lead: 'I brought 20 NestJS applications together in one repository for a supply chain system.',
  problemTitle: 'Twenty applications',
  decisionTitle: 'Separating reads from writes',
  constraint:
    'The warehouse project spanned 20 applications. I needed to bring their code into one place while keeping the business logic for each domain distinct.',
  decision:
    'I organized the code by business domain and separated commands that changed data from queries that read it. I used PostgreSQL and Redis for data services, SNS and SQS for messaging, and S3 for storage.',
  outcome: 'One repository',
  result:
    'All 20 applications moved into a single monorepo managed with the NestJS CLI. I defined the AWS infrastructure in Terraform and used Jest to test the code.',
  stack: 'NestJS, PostgreSQL, Redis, SNS, SQS, S3, Terraform, Jest',
} as const;
