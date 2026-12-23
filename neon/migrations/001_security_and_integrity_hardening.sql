-- ==============================================================================
-- LEXORA MIGRATION 001 — Security & Data Integrity Hardening
-- Aman dijalankan berulang kali (idempotent) di Neon SQL Editor.
-- ==============================================================================

-- 1. Pastikan sequence nomor anggota selalu lebih tinggi dari jumlah akun eksisting
SELECT setval(
    'member_number_seq',
    GREATEST(
        (SELECT COALESCE(MAX(NULLIF(regexp_replace(member_number, '[^0-9]', '', 'g'), '')::INT), 0) FROM public.profiles),
        2
    )
);

-- 2. Constraint integritas harga & nominal denda tidak negatif
DO $$ BEGIN
    ALTER TABLE public.books ADD CONSTRAINT chk_books_price_non_negative CHECK (price >= 0);
EXCEPTION
    WHEN duplicate_object THEN null;
END $$;

DO $$ BEGIN
    ALTER TABLE public.fines ADD CONSTRAINT chk_fines_amount_non_negative CHECK (amount >= 0);
EXCEPTION
    WHEN duplicate_object THEN null;
END $$;

-- 3. Cegah duplikasi buku yang sama dalam 1 pengajuan pinjaman
DO $$ BEGIN
    ALTER TABLE public.loan_request_items
        ADD CONSTRAINT uq_loan_request_items_request_book UNIQUE (request_id, book_id);
EXCEPTION
    WHEN duplicate_object THEN null;
END $$;

-- 4. Index performa query & cegah duplikasi tagihan overdue per item
CREATE INDEX IF NOT EXISTS idx_books_category_status ON public.books (category_id, status);
CREATE INDEX IF NOT EXISTS idx_loan_requests_user_status ON public.loan_requests (user_id, status);
CREATE INDEX IF NOT EXISTS idx_loan_requests_pending_expires ON public.loan_requests (expires_at) WHERE status = 'pending';
CREATE INDEX IF NOT EXISTS idx_loan_requests_approved_deadline ON public.loan_requests (pickup_deadline) WHERE status = 'approved';
CREATE INDEX IF NOT EXISTS idx_loan_request_items_request ON public.loan_request_items (request_id);
CREATE INDEX IF NOT EXISTS idx_loans_user_status ON public.loans (user_id, status);
CREATE INDEX IF NOT EXISTS idx_loan_items_loan ON public.loan_items (loan_id);
CREATE INDEX IF NOT EXISTS idx_loan_items_status_due ON public.loan_items (status, due_date);
CREATE INDEX IF NOT EXISTS idx_fines_user_status ON public.fines (user_id, status);
CREATE INDEX IF NOT EXISTS idx_fines_loan_item ON public.fines (loan_item_id);
CREATE UNIQUE INDEX IF NOT EXISTS idx_fines_unique_overdue_per_item ON public.fines (loan_item_id) WHERE type = 'overdue';
CREATE INDEX IF NOT EXISTS idx_notifications_user_unread ON public.notifications (user_id, is_read);
