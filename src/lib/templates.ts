import type { Template, Slide } from '@/types';

function makeId(): string {
  return Math.random().toString(36).substring(2, 10);
}

export const TEMPLATES: Template[] = [
  {
    id: 'tips',
    name: 'Tips & Tricks',
    description: 'Carousel edukatif dengan format tips',
    slides: [
      { bg: '#241E33', textColor: 'light', eyebrow: '', heading: '5 tips yang bikin konten lo naik', subtext: 'Geser ke kanan →', fontFamily: 'Fraunces', layout: 'centered' },
      { bg: '#3457D5', textColor: 'light', eyebrow: 'TIPS 1', heading: 'Hook di slide pertama', subtext: 'Kalimat pertama nentuin orang lanjut geser apa nggak.', fontFamily: 'Fraunces', layout: 'split-left' },
      { bg: '#F5B700', textColor: 'dark', eyebrow: 'TIPS 2', heading: 'Satu ide per slide', subtext: 'Biar gampang dicerna sambil orang scroll cepat.', fontFamily: 'Fraunces', layout: 'split-right' },
      { bg: '#FF3D77', textColor: 'light', eyebrow: 'TIPS 3', heading: 'Kontras warna biar kebaca', subtext: 'Warna terang + teks gelap, atau sebaliknya.', fontFamily: 'Fraunces', layout: 'split-left' },
      { bg: '#14171A', textColor: 'light', eyebrow: 'TIPS 4', heading: 'Tutup dengan CTA', subtext: 'Follow buat tips konten lainnya ✌️', fontFamily: 'Fraunces', layout: 'centered' },
    ],
  },
  {
    id: 'quote',
    name: 'Quote / Inspirasi',
    description: 'Slide quote dengan tipografi bold',
    slides: [
      { bg: '#0D0D0D', textColor: 'light', eyebrow: '', heading: '"Satu-satunya batas adalah imajinasi lo."', subtext: '— Anonymous', fontFamily: 'Fraunces', layout: 'centered' },
      { bg: '#1A1A2E', textColor: 'light', eyebrow: '', heading: '"Jangan takut gagal. Takut ga coba sama sekali."', subtext: '', fontFamily: 'Fraunces', layout: 'centered' },
      { bg: '#16213E', textColor: 'light', eyebrow: '', heading: '"Konsistensi > Motivasi"', subtext: 'Motivasi datang dan pergi. Konsistensi yang bikin results.', fontFamily: 'Fraunces', layout: 'centered' },
    ],
  },
  {
    id: 'before-after',
    name: 'Before / After',
    description: 'Perbandingan sebelum dan sesudah',
    slides: [
      { bg: '#FF3D77', textColor: 'light', eyebrow: 'BEFORE', heading: 'Bikin konten tanpa strategi', subtext: 'Post sembarang, ga ada engagement, capek sendiri.', fontFamily: 'Fraunces', layout: 'split-left' },
      { bg: '#3457D5', textColor: 'light', eyebrow: 'AFTER', heading: 'Bikin konten dengan sistem', subtext: 'Plan → Create → Schedule → Analyze → Iterate.', fontFamily: 'Fraunces', layout: 'split-right' },
      { bg: '#F5B700', textColor: 'dark', eyebrow: 'HASIL', heading: 'Engagement naik 3x lipat', subtext: 'Dalam 30 hari konsisten pake sistem.', fontFamily: 'Fraunces', layout: 'centered' },
    ],
  },
  {
    id: 'statistic',
    name: 'Statistik / Data',
    description: 'Highlight angka atau data penting',
    slides: [
      { bg: '#241E33', textColor: 'light', eyebrow: 'DATA', heading: '93% konten viral punya 1 hal yang sama', subtext: 'Geser untuk tau apa itu →', fontFamily: 'Fraunces', layout: 'centered' },
      { bg: '#3457D5', textColor: 'light', eyebrow: 'INSIGHT', heading: 'Hook yang kuat di 3 detik pertama', subtext: 'Audience scroll rata-rata 1.7 detik per post.', fontFamily: 'Fraunces', layout: 'split-left' },
      { bg: '#14171A', textColor: 'light', eyebrow: 'ACTION', heading: 'Mulai dari sekarang', subtext: 'Save post ini dan coba praktekin hari ini.', fontFamily: 'Fraunces', layout: 'centered' },
    ],
  },
  {
    id: 'blank',
    name: 'Blank Canvas',
    description: 'Mulai dari nol',
    slides: [
      { bg: '#241E33', textColor: 'light', eyebrow: '', heading: 'Judul carousel lo', subtext: 'Geser ke kanan →', fontFamily: 'Fraunces', layout: 'default' },
    ],
  },
];

export function createSlideFromTemplate(template: Slide): Slide {
  return { ...template, id: makeId() };
}
