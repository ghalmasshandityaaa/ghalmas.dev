import { aizenJob } from '@features/career/data/aizen-job';

export const paymentsStudy = {
  slug: 'payments',
  title: 'Payments',
  job: aizenJob,
  caption: 'Xendit and Midtrans webhooks',
  lead: 'I connected two payment gateways to a daily installment plan for electric motorcycles.',
  problemTitle: 'One day at a time',
  decisionTitle: 'Listening for payment updates',
  constraint:
    'Riders paid for their motorcycles one day at a time. Aizen needed to track the status of each installment, whether the rider paid through Xendit or Midtrans.',
  decision:
    'I integrated both gateways and handled their payment notifications through webhooks. I also cached data in Redis and tuned the way BullMQ processed background jobs to reduce database load.',
  outcome: 'A status for each payment',
  result:
    'The backend could track each rider’s payments across both gateways. I also designed a move from Express.js and MongoDB to Go and PostgreSQL. That work stopped at the design stage.',
  stack: 'Express.js, MongoDB, Redis, BullMQ, Xendit, Midtrans',
} as const;
