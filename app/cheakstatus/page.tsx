import type { Metadata } from 'next';
import PerformerStatusClient from '@/components/PerformerStatusClient';

export const metadata: Metadata = {
  title: 'Check Performer Application Status | GGL',
  description: 'Check your Gorakhpur’s Got Latent performer application and detailed form status.',
  robots: {index:false,follow:false},
  referrer: 'no-referrer',
};
export default function Page() { return <PerformerStatusClient />; }
