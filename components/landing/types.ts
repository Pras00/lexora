import type { BookWithCategory, Profile } from '@/types';

export interface LandingUser {
  id: string;
  email?: string;
  user_metadata?: Record<string, unknown>;
  profile: Profile | null;
}

export interface ShelfBook {
  id: string;
  title: string;
  author: string;
  category: string;
  coverUrl: string;
  availableStock: number;
  totalStock: number;
  shelfCode: string;
  year: number;
  description: string;
  spineColorClass: string;
}

export const HERO_SHOWCASE_BOOKS = {
  main: {
    id: 'hero-laskar-pelangi',
    title: 'Laskar Pelangi',
    author: 'Andrea Hirata',
    category: 'Petualangan & Sastra',
    coverUrl: '/covers/laskar-pelangi.jpg',
    availableStock: 5,
    totalStock: 5,
    shelfCode: 'RAK C-04',
    year: 2005,
    description:
      'Kisah hangat sepuluh anak Belitong yang menyalakan mimpi besar dari ruang kelas sederhana.',
    spineColorClass: 'bg-lib-gold',
  },
  leftCompanion: {
    title: 'Harry Potter',
    coverUrl: '/covers/harry-potter.jpg',
    shelfCode: 'RAK F-01',
  },
  rightCompanion: {
    title: 'Bumi Manusia',
    coverUrl: '/covers/bumi-manusia.jpg',
    shelfCode: 'RAK C-01',
  },
};

export const CURATED_SHELF_BOOKS: ShelfBook[] = [
  HERO_SHOWCASE_BOOKS.main,
  {
    id: 'shelf-harry-potter',
    title: 'Harry Potter',
    author: 'J.K. Rowling',
    category: 'Fantasi & Remaja',
    coverUrl: '/covers/harry-potter.jpg',
    availableStock: 4,
    totalStock: 5,
    shelfCode: 'RAK F-01',
    year: 1997,
    description:
      'Petualangan sihir legendaris di Hogwarts yang selalu jadi pintu masuk paling seru ke dunia membaca.',
    spineColorClass: 'bg-lib-vermilion',
  },
  {
    id: 'shelf-bumi-manusia',
    title: 'Bumi Manusia',
    author: 'Pramoedya Ananta Toer',
    category: 'Sastra Indonesia',
    coverUrl: '/covers/bumi-manusia.jpg',
    availableStock: 4,
    totalStock: 5,
    shelfCode: 'RAK C-01',
    year: 1980,
    description:
      'Kisah Minke di tengah Hindia Belanda awal abad ke-20 — mahakarya sastra Indonesia yang selalu jadi favorit.',
    spineColorClass: 'bg-lib-cobalt',
  },
  {
    id: 'shelf-kosmos',
    title: 'Kosmos',
    author: 'Carl Sagan',
    category: 'Sains & Semesta',
    coverUrl: '/covers/kosmos.jpg',
    availableStock: 3,
    totalStock: 4,
    shelfCode: 'RAK E-07',
    year: 1980,
    description:
      'Perjalanan mengagumkan menjelajahi bintang, galaksi, dan rasa ingin tahu manusia tentang alam semesta.',
    spineColorClass: 'bg-lib-cobalt',
  },
  {
    id: 'shelf-laut-bercerita',
    title: 'Laut Bercerita',
    author: 'Leila S. Chudori',
    category: 'Fiksi Sejarah',
    coverUrl: '/covers/laut-bercerita.jpg',
    availableStock: 3,
    totalStock: 4,
    shelfCode: 'RAK D-08',
    year: 2017,
    description:
      'Novel menyentuh tentang persahabatan, keberanian, dan harapan yang tak lekang oleh waktu.',
    spineColorClass: 'bg-lib-vermilion',
  },
  {
    id: 'shelf-filosofi-teras',
    title: 'Filosofi Teras',
    author: 'Henry Manampiring',
    category: 'Pengembangan Diri',
    coverUrl: '/covers/filosofi-teras.jpg',
    availableStock: 3,
    totalStock: 4,
    shelfCode: 'RAK B-05',
    year: 2018,
    description:
      'Pengantar filsafat Stoa yang ringan dan menyenangkan untuk menjaga pikiran tetap tenang setiap hari.',
    spineColorClass: 'bg-lib-sage',
  },
  {
    id: 'shelf-gadis-kretek',
    title: 'Gadis Kretek',
    author: 'Ratih Kumala',
    category: 'Fiksi Sejarah',
    coverUrl: '/covers/gadis-kretek.jpg',
    availableStock: 3,
    totalStock: 4,
    shelfCode: 'RAK D-11',
    year: 2012,
    description:
      'Pencarian jejak Jeng Yah yang merentang melintasi sejarah dan kisah cinta yang memikat di tanah Jawa.',
    spineColorClass: 'bg-lib-gold',
  },
  {
    id: 'shelf-sapiens',
    title: 'Sapiens',
    author: 'Yuval Noah Harari',
    category: 'Sejarah & Sains',
    coverUrl: '/covers/sapiens.jpg',
    availableStock: 4,
    totalStock: 5,
    shelfCode: 'RAK E-02',
    year: 2011,
    description:
      'Riwayat ringkas umat manusia dari era pemburu-pengumpul hingga dunia modern yang saling terhubung.',
    spineColorClass: 'bg-lib-sage',
  },
];

const SHELF_CODES = [
  'RAK C-04',
  'RAK F-01',
  'RAK C-01',
  'RAK E-07',
  'RAK D-08',
  'RAK B-05',
  'RAK D-11',
  'RAK E-02',
];

const SPINE_COLORS = [
  'bg-lib-gold',
  'bg-lib-vermilion',
  'bg-lib-cobalt',
  'bg-lib-sage',
];

export function mergeShelfBooks(dbBooks: BookWithCategory[]): ShelfBook[] {
  const validDbBooks = (dbBooks || []).filter(
    (b) => b.cover_url && b.cover_url.startsWith('/covers/')
  );

  // Always keep our joyful all-ages curated classics first, enriched with live DB books
  const result: ShelfBook[] = [...CURATED_SHELF_BOOKS.slice(0, 4)];
  const existingTitles = new Set(result.map((b) => b.title.toLowerCase()));

  for (const book of validDbBooks) {
    if (result.length >= 8) break;
    if (existingTitles.has(book.title.toLowerCase())) continue;
    existingTitles.add(book.title.toLowerCase());
    const idx = result.length;
    result.push({
      id: book.id,
      title: book.title,
      author: book.author,
      category: book.category?.name || 'Koleksi Pilihan',
      coverUrl: book.cover_url!,
      availableStock: book.available_stock,
      totalStock: book.total_stock,
      shelfCode: SHELF_CODES[idx % SHELF_CODES.length],
      year: book.published_year || 2020,
      description:
        book.description ||
        'Tersedia di rak perpustakaan fisik Lexora dan bisa langsung kamu reservasi dari akun anggota.',
      spineColorClass: SPINE_COLORS[idx % SPINE_COLORS.length],
    });
  }

  for (const fallback of CURATED_SHELF_BOOKS) {
    if (result.length >= 8) break;
    if (!existingTitles.has(fallback.title.toLowerCase())) {
      result.push(fallback);
    }
  }

  return result;
}
