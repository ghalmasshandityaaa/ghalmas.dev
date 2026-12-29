import { JobId } from '../enums/job-id.enum';
import type { Job } from '../interfaces/job.interface';

export const nriJob: Job = {
  id: JobId.Nri,
  name: 'NRI Indonesia',
  employer: 'PT. Nomura Research Institute Indonesia',
  role: 'Backend Engineer',
  dates: 'Dec 2022 – Jun 2025',
  story:
    'As technical lead on an enterprise project, I planned the work with our product manager. I designed the system, defined the API contracts and took responsibility for the AWS infrastructure and deployments.',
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
};
