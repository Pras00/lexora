import { getCurrentUser } from '@/lib/auth';
import { sql } from '@/lib/db/neon';
import { LexoraLanding } from '@/components/landing/LexoraLanding';
import {
  CURATED_SHELF_BOOKS,
  mergeShelfBooks,
  type ShelfBook,
} from '@/components/landing/types';
import type { BookWithCategory } from '@/types';

export const dynamic = 'force-dynamic';

export default async function HomePage() {
  let shelfBooks: ShelfBook[] = CURATED_SHELF_BOOKS;

  const { user, profile: userProfile } = await getCurrentUser();
  const userRole =
    userProfile?.role ||
    (typeof user?.user_metadata?.role === 'string'
      ? user.user_metadata.role
      : 'member');

  if (process.env.DATABASE_URL) {
    try {
      const dbBooks = await sql`
        SELECT b.*, json_build_object('id', c.id, 'name', c.name, 'slug', c.slug) as category
        FROM books b
        LEFT JOIN categories c ON b.category_id = c.id
        WHERE b.status = 'active' AND b.available_stock > 0
        ORDER BY (b.cover_url LIKE '/covers/%') DESC, b.available_stock DESC, b.created_at ASC
        LIMIT 8
      `;
      if (dbBooks && dbBooks.length > 0) {
        shelfBooks = mergeShelfBooks(dbBooks as unknown as BookWithCategory[]);
      }
    } catch (neonErr) {
      console.warn('NeonDB query books warning:', neonErr);
    }
  }

  return (
    <LexoraLanding
      books={shelfBooks}
      user={
        user
          ? {
              id: user.id,
              email: user.email,
              user_metadata: user.user_metadata,
              profile: userProfile,
            }
          : null
      }
      userRole={userRole}
    />
  );
}
