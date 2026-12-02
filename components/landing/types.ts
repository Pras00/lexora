import type { BookWithCategory, Profile } from '@/types';
import type { CollectorArtKey } from './CollectorBookCover';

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
  artKey: CollectorArtKey;
  availableStock: number;
  totalStock: number;
  shelfCode: string;
  year: number;
  description: string;
  spineColorClass: string;
}

export const CURATED_SHELF_BOOKS: ShelfBook[] = [
  {
    id: 'shelf-laskar-pelangi',
    title: 'Laskar Pelangi',
    author: 'Andrea Hirata',
    category: 'Petualangan & Sastra',
    artKey: 'laskar-pelangi',
    availableStock: 5,
    totalStock: 5,
    shelfCode: 'RAK C-04',
    year: 2005,
    description:
      'Kisah hangat sepuluh anak Belitong yang menyalakan mimpi besar dari ruang kelas sederhana.',
    spineColorClass: 'bg-lib-gold',
  },
  {
    id: 'shelf-harry-potter',
    title: 'Harry Potter',
    author: 'J.K. Rowling',
    category: 'Fantasi & Remaja',
    artKey: 'harry-potter',
    availableStock: 4,
    totalStock: 5,
    shelfCode: 'RAK F-01',
    year: 1997,
    description:
      'Petualangan sihir legendaris menuju Hogwarts yang selalu jadi pintu masuk paling seru ke dunia membaca.',
    spineColorClass: 'bg-lib-vermilion',
  },
  {
    id: 'shelf-bumi-manusia',
    title: 'Bumi Manusia',
    author: 'Pramoedya Ananta Toer',
    category: 'Sastra Indonesia',
    artKey: 'bumi-manusia',
    availableStock: 4,
    totalStock: 5,
    shelfCode: 'RAK C-01',
    year: 1980,
    description:
      'Kisah Minke di tengah Hindia Belanda awal abad ke-20 — mahakarya sastra Indonesia yang selalu jadi favorit.',
    spineColorClass: 'bg-lib-sage',
  },
  {
    id: 'shelf-kosmos',
    title: 'Kosmos',
    author: 'Carl Sagan',
    category: 'Sains & Semesta',
    artKey: 'kosmos',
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
    artKey: 'laut-bercerita',
    availableStock: 3,
    totalStock: 4,
    shelfCode: 'RAK D-08',
    year: 2017,
    description:
      'Novel menyentuh tentang persahabatan, keberanian, dan harapan yang tak lekang oleh waktu.',
    spineColorClass: 'bg-lib-cobalt',
  },
  {
    id: 'shelf-filosofi-teras',
    title: 'Filosofi Teras',
    author: 'Henry Manampiring',
    category: 'Pengembangan Diri',
    artKey: 'filosofi-teras',
    availableStock: 3,
    totalStock: 4,
    shelfCode: 'RAK B-05',
    year: 2018,
    description:
      'Pengantar filsafat Stoa yang ringan dan menyenangkan untuk menjaga pikiran tetap tenang setiap hari.',
    spineColorClass: 'bg-lib-vermilion',
  },
  {
    id: 'shelf-gadis-kretek',
    title: 'Gadis Kretek',
    author: 'Ratih Kumala',
    category: 'Fiksi Sejarah',
    artKey: 'gadis-kretek',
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
    artKey: 'sapiens',
    availableStock: 4,
    totalStock: 5,
    shelfCode: 'RAK E-02',
    year: 2011,
    description:
      'Riwayat ringkas umat manusia dari era pemburu-pengumpul hingga dunia modern yang saling terhubung.',
    spineColorClass: 'bg-lib-sage',
  },
];

/**
 * Enrich our HD collector showcase books with live NeonDB stock numbers whenever titles match.
 */
export function mergeShelfBooks(dbBooks: BookWithCategory[]): ShelfBook[] {
  if (!dbBooks || dbBooks.length === 0) {
    return CURATED_SHELF_BOOKS;
  }

  return CURATED_SHELF_BOOKS.map((curated) => {
    const match = dbBooks.find((db) =>
      db.title.toLowerCase().includes(curated.title.toLowerCase())
    );
    if (!match) return curated;
    return {
      ...curated,
      id: match.id,
      availableStock: match.available_stock,
      totalStock: match.total_stock,
    };
  });
}
