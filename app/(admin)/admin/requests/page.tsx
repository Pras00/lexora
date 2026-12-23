import type { Metadata } from 'next';
import { sql } from '@/lib/db/neon';
import { processExpiredRequests } from '@/lib/services/request-expiry';
import { AdminRequestsClient } from './AdminRequestsClient';
import { LoanRequestWithDetails } from '@/types';

export const metadata: Metadata = {
  title: 'Pengajuan Peminjaman — Admin Lexora',
};

export default async function AdminRequestsPage() {
  let requests: LoanRequestWithDetails[] = [];

  try {
    // 1. Jalankan On-Demand Auto-Expire agar pengajuan yang lewat tenggat langsung kedaluwarsa secara realtime
    await processExpiredRequests();

    const rows = await sql`
      SELECT lr.*,
        json_build_object(
          'id', p.id,
          'full_name', p.full_name,
          'member_number', p.member_number,
          'phone', p.phone,
          'status', p.status
        ) as user,
        (
          SELECT json_agg(
            json_build_object(
              'id', lri.id,
              'book_id', lri.book_id,
              'status', lri.status,
              'rejection_reason', lri.rejection_reason,
              'book', json_build_object(
                'id', b.id,
                'title', b.title,
                'author', b.author,
                'cover_url', b.cover_url,
                'available_stock', b.available_stock,
                'isbn', b.isbn
              )
            )
          )
          FROM loan_request_items lri
          JOIN books b ON lri.book_id = b.id
          WHERE lri.request_id = lr.id
        ) as items
      FROM loan_requests lr
      LEFT JOIN profiles p ON lr.user_id = p.id
      ORDER BY lr.created_at DESC
    `;

    if (rows) requests = rows as unknown as LoanRequestWithDetails[];
  } catch (err) {
    console.warn('Error fetching admin requests from NeonDB:', err);
  }

  return <AdminRequestsClient initialRequests={requests} />;
}
