import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Cellular Division 3D Simulator | Mitosis, Meiosis & Gametogenesis',
  description: 'Interactive 3D educational simulation platform covering Somatic Mitosis, Meiosis I/II, Human Oogenesis, and Human Spermatogenesis across 12 semantic zoom scales.',
};

export default function BiologyLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
