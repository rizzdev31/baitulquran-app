import type {
  CampaignContent,
  NewsArticle,
  TestimonialItem,
} from '@/types/donation';

export const PRESET_NOMINALS: readonly number[] = [
  25_000,
  50_000,
  100_000,
  250_000,
  500_000,
  1_000_000,
] as const;

export const CAMPAIGN_CONTENT: CampaignContent[] = [
  {
    id: 'camp-pray-for-padang',
    slug: 'pray-for-padang',
    title: 'Pray for Padang',
    category: 'Kemanusiaan',
    badgeLabel: 'KEMANUSIAAN',
    imageUrl:
      'https://images.unsplash.com/photo-1488521787991-ed7bbaae773c?auto=format&fit=crop&w=1200&q=80',
    targetAmount: 100_000_000,
    daysLeft: 12,
    shortSummary:
      'Bantuan darurat pangan, selimut, perlengkapan anak, dan layanan medis bagi warga terdampak banjir di Kota Padang.',
    fullDescription: [
      'Hujan deras sejak Sabtu, 10 Oktober 2026 menyebabkan banjir bandang di sejumlah titik di Kota Padang, Sumatera Barat. Data sementara mencatat 498 jiwa terdampak, 672 jiwa harus mengungsi, dan 238 jiwa telah dievakuasi ke posko aman.',
      'Di balik angka-angka tersebut, ada keluarga yang terpaksa meninggalkan rumah mereka dalam sekejap, anak-anak yang membutuhkan makanan hangat serta pakaian kering, dan para lansia yang memerlukan layanan kesehatan segera.',
      'Melalui program Pray for Padang, Baitul Quran Indonesia menyalurkan paket sembako darurat, dapur umum, air bersih, obat-obatan, serta dukungan pemulihan pascabencana secara transparan dan amanah.',
      'Setiap kebaikan yang Anda titipkan hari ini adalah harapan baru bagi saudara-saudara kita untuk bangkit kembali.',
    ],
    updates: [
      {
        id: 'upd-1',
        date: '14 Oktober 2026',
        title: 'Tim Tanggap Darurat Tiba di Posko Pengungsian Padang Timur',
        content:
          'Alhamdulillah, relawan telah menyalurkan 120 paket makanan siap saji dan perlengkapan higienis untuk balita di 2 titik pengungsian utama.',
      },
    ],
  },
  {
    id: 'camp-zakat-bencana',
    slug: 'zakat-untuk-wilayah-bencana',
    title: 'Zakat untuk Wilayah Bencana',
    category: 'Zakat',
    badgeLabel: 'ZAKAT & BENCANA',
    imageUrl:
      'https://images.unsplash.com/photo-1593113598332-cd288d649433?auto=format&fit=crop&w=1200&q=80',
    targetAmount: 75_000_000,
    daysLeft: 287,
    shortSummary:
      'Salurkan zakat maal Anda untuk membantu pemulihan ekonomi dan kebutuhan pokok para mustahik di wilayah rawan bencana.',
    fullDescription: [
      'Banyak keluarga mustahik di wilayah terdampak bencana kehilangan mata pencaharian sekaligus tempat tinggalnya. Zakat Anda dapat menjadi penyangga kehidupan sekaligus modal bangkit bagi mereka.',
      'Dana zakat dikelola sesuai prinsip syariah untuk delapan asnaf, dengan prioritas penyaluran logistik pangan, tempat tinggal sementara, dan pemulihan usaha mikro keluarga terdampak.',
    ],
    updates: [],
  },
  {
    id: 'camp-bayar-fidyah',
    slug: 'bayar-fidyah',
    title: 'Bayar Fidyah',
    category: 'Sedekah',
    badgeLabel: 'SEDEKAH',
    imageUrl:
      'https://images.unsplash.com/photo-1532629345422-7515f3d16bb6?auto=format&fit=crop&w=1200&q=80',
    targetAmount: 50_000_000,
    daysLeft: null,
    shortSummary:
      'Tunaikan kewajiban fidyah dengan mudah dan tepat sasaran dalam bentuk makanan bergizi bagi kaum dhuafa dan santri penghafal Qur’an.',
    fullDescription: [
      'Fidyah adalah kewajiban bagi muslim yang berhalangan menjalankan puasa Ramadhan karena uzur syar’i seperti lansia, sakit menahun, atau ibu hamil dan menyusui.',
      'Baitul Quran Indonesia menyalurkan amanah fidyah Anda dalam bentuk paket makanan siap santap dan bahan pangan bergizi kepada fakir miskin serta santri yatim dhuafa.',
    ],
    updates: [
      {
        id: 'upd-f-1',
        date: '20 November 2026',
        title: 'Penyaluran 150 Paket Makanan Bergizi di Depok & Sukabumi',
        content:
          'Sebanyak 150 porsi makanan sehat telah dibagikan kepada keluarga prasejahtera dan lansia dhuafa.',
      },
    ],
  },
  {
    id: 'camp-wakaf-produktif',
    slug: 'wakaf-produktif',
    title: 'Wakaf Produktif',
    category: 'Wakaf',
    badgeLabel: 'WAKAF',
    imageUrl:
      'https://images.unsplash.com/photo-1500937386664-56d1dfef3854?auto=format&fit=crop&w=1200&q=80',
    targetAmount: 150_000_000,
    daysLeft: null,
    shortSummary:
      'Bangun kemandirian pangan pesantren dan petani lokal melalui aset wakaf produktif yang pahalanya terus mengalir abadi.',
    fullDescription: [
      'Wakaf produktif mengelola lahan pertanian dan unit usaha binaan bersama para santri serta petani desa. Hasil panen digunakan untuk membiayai operasional pendidikan gratis penghafal Al-Qur’an sekaligus meningkatkan kesejahteraan petani.',
      'InsyaAllah menjadi amal jariyah yang manfaatnya terus tumbuh dari generasi ke generasi.',
    ],
    updates: [],
  },
  {
    id: 'camp-qurban-pelosok',
    slug: 'qurban-pelosok-negeri',
    title: 'Tabungan Qurban Pelosok Negeri',
    category: 'Qurban',
    badgeLabel: 'QURBAN',
    imageUrl:
      'https://images.unsplash.com/photo-1516467508483-a7212febe31a?auto=format&fit=crop&w=1200&q=80',
    targetAmount: 60_000_000,
    daysLeft: 95,
    shortSummary:
      'Hadirkan kebahagiaan daging qurban bagi saudara kita di desa pelosok yang jarang menikmati santapan bergizi.',
    fullDescription: [
      'Program Qurban Pelosok Negeri memberdayakan peternak lokal sekaligus mendistribusikan daging qurban ke daerah 3T (Terdepan, Terluar, Tertinggal) yang minim pekurban.',
    ],
    updates: [],
  },
  {
    id: 'camp-donasi-otomatis-tahfidz',
    slug: 'donasi-rutin-beasiswa-tahfidz',
    title: 'Donasi Rutin Beasiswa Santri Tahfidz',
    category: 'Donasi Otomatis',
    badgeLabel: 'DONASI OTOMATIS',
    imageUrl:
      'https://images.unsplash.com/photo-1503676260728-1c00da094a0b?auto=format&fit=crop&w=1200&q=80',
    targetAmount: 50_000_000,
    daysLeft: null,
    shortSummary:
      'Jadikan sedekah rutin bulanan sebagai penopang makan, asrama, dan pendidikan ratusan santri yatim penghafal Al-Qur’an.',
    fullDescription: [
      'Amalan yang paling dicintai Allah adalah amalan yang konsisten meskipun sedikit. Dengan bergabung dalam program donasi rutin, Anda turut menjaga kesinambungan belajar para santri penghafal Al-Qur’an setiap bulan.',
    ],
    updates: [],
  },
];

export const MOCK_NEWS: NewsArticle[] = [
  {
    id: 'news-1',
    tag: 'REFLEKSI',
    title: 'Perubahan Juga Berawal dari Langkah Kecil',
    excerpt:
      'Perubahan tak selalu bermula dari panggung besar. Tindakan sederhana yang konsisten setiap hari juga membawa dampak nyata.',
    imageUrl:
      'https://images.unsplash.com/photo-1522202176988-66273c2fd55f?auto=format&fit=crop&w=800&q=80',
    date: '18 Des 2026',
  },
  {
    id: 'news-2',
    tag: 'INKLUSI',
    title: 'PNM Bertamu ke Rumah Qur’an Inklusi di Jakarta Selatan',
    excerpt:
      'Kunjungan silaturahmi sekaligus dukungan fasilitas belajar bagi santri disabilitas di Rumah Qur’an Inklusi binaan Baitul Quran.',
    imageUrl:
      'https://images.unsplash.com/photo-1529390079861-591de354faf5?auto=format&fit=crop&w=800&q=80',
    date: '15 Des 2026',
  },
  {
    id: 'news-3',
    tag: 'PENDIDIKAN',
    title: 'Daarut Tarmizi Bahas Pendidikan dan Buka Penerimaan Santri',
    excerpt:
      'Pesantren binaan di Sukabumi menggelar sesi berbagi kurikulum tahfidz modern dan membuka kesempatan beasiswa santri baru.',
    imageUrl:
      'https://images.unsplash.com/photo-1524178232363-1fb2b075b655?auto=format&fit=crop&w=800&q=80',
    date: '10 Des 2026',
  },
];

export const MOCK_TESTIMONIALS: TestimonialItem[] = [
  {
    id: 'testi-1',
    badge: 'Pemberdayaan Ekonomi',
    badgeTone: 'amber',
    quote:
      'Gerobak bantuan membuat saya lebih tenang berjualan saat hujan atau cuaca terik. Alhamdulillah dagangan makin laris dan hasilnya membantu membiayai pendidikan anak di pesantren.',
    name: 'Yatiman',
    role: 'Penerima Manfaat — Pedagang UMKM',
    avatarInitials: 'YT',
  },
  {
    id: 'testi-2',
    badge: 'Dukungan Donatur',
    badgeTone: 'blue',
    quote:
      'Bagi saya, berdonasi adalah cara sederhana untuk saling menguatkan. Lewat dukungan pada program tahfidz Baitul Quran, saya berharap bisa ikut merasakan keberkahan kegiatan belajar Al-Qur’an.',
    name: 'Citra Yuliana',
    role: 'Donatur Tetap',
    avatarInitials: 'CY',
  },
  {
    id: 'testi-3',
    badge: 'Kolaborasi Kebaikan',
    badgeTone: 'emerald',
    quote:
      'Mengunjungi program Tuli Mengaji dan belajar Al-Fatihah bersama para santri adalah pengalaman yang sangat menyentuh. Semangat mereka belajar sungguh menginspirasi.',
    name: 'Vicky Shu',
    role: 'Artis & Sahabat Kebaikan',
    avatarInitials: 'VS',
  },
];

export const MEDIA_PARTNERS: readonly string[] = [
  'celebrities.id',
  'detikcom',
  'IDX Channel',
  'iNews',
  'kumparan',
  'merdeka.com',
  'MNC Portal',
  'Okezone',
] as const;

export function getCampaignBySlug(slug: string): CampaignContent | undefined {
  return CAMPAIGN_CONTENT.find((item) => item.slug === slug);
}