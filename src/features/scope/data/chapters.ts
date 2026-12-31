import type { Glyph } from '../lib/glyphs';
import { operations } from './operations';

export type Service = [name: string, detail: string, glyph: Glyph, focus?: boolean];
export interface Chapter {
  topic: string;
  heading: string;
  note: string;
  stages: Service[][];
}

export const chapters: Chapter[] = [
  {
    topic: 'Services',
    heading: 'Service boundaries',
    note: 'At Dinotis, I connected the video platform to five outside services. Two are shown here. The backend handles each provider’s API so the app doesn’t have to.',
    stages: [
      [
        ['Fan', 'Video app', 'sphere'],
        ['Creator', 'Video app', 'sphere'],
      ],
      [['Backend', 'NestJS + Go', 'cube', true]],
      [
        ['Video calls', 'Dyte', 'orbit'],
        ['File storage', 'Google Cloud', 'store'],
      ],
    ],
  },
  {
    topic: 'Pricing',
    heading: 'Live pricing',
    note: 'A live connection can still show an old price. At Phillip, I built a monitor that compares the price the engine sends with the one traders see.',
    stages: [
      [['Price feed', 'Raw TCP', 'wave']],
      [['Price engine', 'Rust + Tokio', 'cube']],
      [
        ['Sent price', 'Engine output', 'wave'],
        ['Shown price', 'Trading app', 'wave'],
      ],
      [['Monitor', 'Compare', 'orbit', true]],
    ],
  },
  {
    topic: 'Payments',
    heading: 'Payment webhooks',
    note: 'Riders paid for their motorcycles in daily installments. At Aizen, I used webhooks from both providers to track each payment after checkout.',
    stages: [
      [
        ['Xendit', 'Provider', 'sphere'],
        ['Midtrans', 'Provider', 'sphere'],
      ],
      [['Webhook', 'Payment event', 'orbit', true]],
      [['Backend', 'Match payment', 'cube']],
      [['Installment', 'Update status', 'store']],
    ],
  },
  ...operations,
];
