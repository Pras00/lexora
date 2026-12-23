-- ==============================================================================
-- LEXORA — SISTEM INFORMASI PERPUSTAKAAN
-- NeonDB PostgreSQL Database Migration Schema
-- ==============================================================================

-- 1. EXTENSIONS
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- 2. ENUMS
DO $$ BEGIN
    CREATE TYPE user_role AS ENUM ('admin', 'member');
EXCEPTION
    WHEN duplicate_object THEN null;
END $$;

DO $$ BEGIN
    CREATE TYPE user_status AS ENUM ('active', 'suspended', 'blocked');
EXCEPTION
    WHEN duplicate_object THEN null;
END $$;

DO $$ BEGIN
    CREATE TYPE book_status AS ENUM ('active', 'inactive');
EXCEPTION
    WHEN duplicate_object THEN null;
END $$;

DO $$ BEGIN
    CREATE TYPE request_status AS ENUM ('pending', 'approved', 'rejected', 'expired', 'cancelled', 'not_picked_up', 'completed');
EXCEPTION
    WHEN duplicate_object THEN null;
END $$;

DO $$ BEGIN
    CREATE TYPE request_item_status AS ENUM ('pending', 'approved', 'rejected', 'expired', 'cancelled');
EXCEPTION
    WHEN duplicate_object THEN null;
END $$;

DO $$ BEGIN
    CREATE TYPE pass_status AS ENUM ('active', 'used', 'expired', 'cancelled');
EXCEPTION
    WHEN duplicate_object THEN null;
END $$;

DO $$ BEGIN
    CREATE TYPE loan_status AS ENUM ('active', 'completed', 'overdue');
EXCEPTION
    WHEN duplicate_object THEN null;
END $$;

DO $$ BEGIN
    CREATE TYPE loan_item_status AS ENUM ('borrowed', 'returned', 'overdue', 'lost', 'damaged');
EXCEPTION
    WHEN duplicate_object THEN null;
END $$;

DO $$ BEGIN
    CREATE TYPE damage_level AS ENUM ('none', 'minor', 'major', 'lost');
EXCEPTION
    WHEN duplicate_object THEN null;
END $$;

DO $$ BEGIN
    CREATE TYPE extension_status AS ENUM ('pending', 'approved', 'rejected', 'auto_approved');
EXCEPTION
    WHEN duplicate_object THEN null;
END $$;

DO $$ BEGIN
    CREATE TYPE waitlist_status AS ENUM ('waiting', 'notified', 'fulfilled', 'cancelled');
EXCEPTION
    WHEN duplicate_object THEN null;
END $$;

DO $$ BEGIN
    CREATE TYPE fine_type AS ENUM ('overdue', 'damage_minor', 'damage_major', 'lost');
EXCEPTION
    WHEN duplicate_object THEN null;
END $$;

DO $$ BEGIN
    CREATE TYPE fine_status AS ENUM ('unpaid', 'paid');
EXCEPTION
    WHEN duplicate_object THEN null;
END $$;

-- 3. SEQUENCES UNTUK IDENTIFIER OTOMATIS
CREATE SEQUENCE IF NOT EXISTS member_number_seq START 3;
CREATE SEQUENCE IF NOT EXISTS request_number_seq START 1;

-- 4. TABEL PROFILES & AKUN
CREATE TABLE IF NOT EXISTS public.profiles (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    email TEXT UNIQUE NOT NULL,
    password_hash TEXT,
    role user_role DEFAULT 'member' NOT NULL,
    full_name TEXT NOT NULL,
    phone TEXT,
    member_number TEXT UNIQUE NOT NULL,
    status user_status DEFAULT 'active' NOT NULL,
    no_show_count INT DEFAULT 0 NOT NULL,
    suspended_until TIMESTAMPTZ,
    created_at TIMESTAMPTZ DEFAULT now() NOT NULL,
    updated_at TIMESTAMPTZ DEFAULT now() NOT NULL
);

-- 5. TABEL CATEGORIES
CREATE TABLE IF NOT EXISTS public.categories (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name TEXT NOT NULL,
    slug TEXT UNIQUE NOT NULL,
    description TEXT,
    created_at TIMESTAMPTZ DEFAULT now() NOT NULL
);

-- 6. TABEL BOOKS
CREATE TABLE IF NOT EXISTS public.books (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    title TEXT NOT NULL,
    author TEXT NOT NULL,
    isbn TEXT UNIQUE NOT NULL,
    category_id UUID REFERENCES public.categories(id) ON DELETE RESTRICT NOT NULL,
    publisher TEXT,
    published_year INT,
    description TEXT,
    cover_url TEXT,
    price NUMERIC(12, 2) NOT NULL DEFAULT 0 CHECK (price >= 0),
    total_stock INT DEFAULT 1 NOT NULL CHECK (total_stock >= 0),
    available_stock INT DEFAULT 1 NOT NULL CHECK (available_stock >= 0 AND available_stock <= total_stock),
    status book_status DEFAULT 'active' NOT NULL,
    created_at TIMESTAMPTZ DEFAULT now() NOT NULL,
    updated_at TIMESTAMPTZ DEFAULT now() NOT NULL
);

-- 7. TABEL LOAN REQUESTS
CREATE TABLE IF NOT EXISTS public.loan_requests (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    request_number TEXT UNIQUE NOT NULL,
    user_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE NOT NULL,
    status request_status DEFAULT 'pending' NOT NULL,
    admin_id UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
    admin_notes TEXT,
    requested_at TIMESTAMPTZ DEFAULT now() NOT NULL,
    processed_at TIMESTAMPTZ,
    expires_at TIMESTAMPTZ NOT NULL,
    pickup_deadline TIMESTAMPTZ,
    created_at TIMESTAMPTZ DEFAULT now() NOT NULL
);

-- 8. TABEL LOAN REQUEST ITEMS
CREATE TABLE IF NOT EXISTS public.loan_request_items (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    request_id UUID REFERENCES public.loan_requests(id) ON DELETE CASCADE NOT NULL,
    book_id UUID REFERENCES public.books(id) ON DELETE RESTRICT NOT NULL,
    status request_item_status DEFAULT 'pending' NOT NULL,
    rejection_reason TEXT,
    UNIQUE(request_id, book_id)
);

-- 9. TABEL PICKUP PASSES
CREATE TABLE IF NOT EXISTS public.pickup_passes (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    request_id UUID UNIQUE REFERENCES public.loan_requests(id) ON DELETE CASCADE NOT NULL,
    pickup_code TEXT UNIQUE NOT NULL,
    status pass_status DEFAULT 'active' NOT NULL,
    expires_at TIMESTAMPTZ NOT NULL,
    used_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ DEFAULT now() NOT NULL
);

-- 10. TABEL LOANS
CREATE TABLE IF NOT EXISTS public.loans (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    request_id UUID UNIQUE REFERENCES public.loan_requests(id) ON DELETE RESTRICT NOT NULL,
    user_id UUID REFERENCES public.profiles(id) ON DELETE RESTRICT NOT NULL,
    pickup_confirmed_at TIMESTAMPTZ DEFAULT now() NOT NULL,
    status loan_status DEFAULT 'active' NOT NULL,
    created_at TIMESTAMPTZ DEFAULT now() NOT NULL
);

-- 11. TABEL LOAN ITEMS
CREATE TABLE IF NOT EXISTS public.loan_items (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    loan_id UUID REFERENCES public.loans(id) ON DELETE CASCADE NOT NULL,
    book_id UUID REFERENCES public.books(id) ON DELETE RESTRICT NOT NULL,
    due_date TIMESTAMPTZ NOT NULL,
    status loan_item_status DEFAULT 'borrowed' NOT NULL,
    extension_count INT DEFAULT 0 NOT NULL,
    returned_at TIMESTAMPTZ,
    damage_level damage_level DEFAULT 'none' NOT NULL,
    replacement_cost NUMERIC(12, 2) DEFAULT 0 NOT NULL,
    admin_notes TEXT
);

-- 12. TABEL LOAN EXTENSIONS
CREATE TABLE IF NOT EXISTS public.loan_extensions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    loan_item_id UUID REFERENCES public.loan_items(id) ON DELETE CASCADE NOT NULL,
    user_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE NOT NULL,
    status extension_status DEFAULT 'pending' NOT NULL,
    old_due_date TIMESTAMPTZ NOT NULL,
    new_due_date TIMESTAMPTZ NOT NULL,
    admin_id UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
    requested_at TIMESTAMPTZ DEFAULT now() NOT NULL,
    processed_at TIMESTAMPTZ
);

-- 13. TABEL WAITLIST
CREATE TABLE IF NOT EXISTS public.waitlist (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE NOT NULL,
    book_id UUID REFERENCES public.books(id) ON DELETE CASCADE NOT NULL,
    status waitlist_status DEFAULT 'waiting' NOT NULL,
    position INT NOT NULL,
    created_at TIMESTAMPTZ DEFAULT now() NOT NULL,
    UNIQUE(user_id, book_id)
);

-- 14. TABEL FINES
CREATE TABLE IF NOT EXISTS public.fines (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    loan_item_id UUID REFERENCES public.loan_items(id) ON DELETE RESTRICT NOT NULL,
    user_id UUID REFERENCES public.profiles(id) ON DELETE RESTRICT NOT NULL,
    type fine_type NOT NULL,
    amount NUMERIC(12, 2) NOT NULL CHECK (amount >= 0),
    status fine_status DEFAULT 'unpaid' NOT NULL,
    days_overdue INT DEFAULT 0,
    paid_at TIMESTAMPTZ,
    confirmed_by UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
    created_at TIMESTAMPTZ DEFAULT now() NOT NULL
);

-- 15. TABEL NOTIFICATIONS
CREATE TABLE IF NOT EXISTS public.notifications (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE NOT NULL,
    type TEXT NOT NULL,
    title TEXT NOT NULL,
    message TEXT NOT NULL,
    is_read BOOLEAN DEFAULT false NOT NULL,
    related_id UUID,
    related_type TEXT,
    created_at TIMESTAMPTZ DEFAULT now() NOT NULL
);

-- ==============================================================================
-- 16. HELPER FUNCTIONS & TRIGGERS
-- ==============================================================================

-- Trigger: Otomatis generate request_number (BR-YYYY-00001)
CREATE OR REPLACE FUNCTION public.set_request_number()
RETURNS TRIGGER AS $$
DECLARE
    current_yr TEXT;
    seq_val TEXT;
BEGIN
    IF NEW.request_number IS NULL OR NEW.request_number = '' THEN
        current_yr := TO_CHAR(now(), 'YYYY');
        seq_val := LPAD(nextval('request_number_seq')::TEXT, 5, '0');
        NEW.request_number := 'BR-' || current_yr || '-' || seq_val;
    END IF;
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS trg_set_request_number ON public.loan_requests;
CREATE TRIGGER trg_set_request_number
    BEFORE INSERT ON public.loan_requests
    FOR EACH ROW EXECUTE FUNCTION public.set_request_number();

-- Stored Procedure: Atomic Approve Loan Request (Model 2: Soft-Hold Architecture)
CREATE OR REPLACE FUNCTION public.approve_loan_request(
    p_request_id UUID,
    p_admin_id UUID,
    p_approved_book_ids UUID[],
    p_pickup_deadline TIMESTAMPTZ,
    p_pickup_code TEXT
)
RETURNS BOOLEAN AS $$
DECLARE
    b_id UUID;
    req_status request_status;
BEGIN
    -- Validasi status request saat ini
    SELECT status INTO req_status FROM public.loan_requests WHERE id = p_request_id FOR UPDATE;
    IF req_status IS DISTINCT FROM 'pending' THEN
        RAISE EXCEPTION 'Pengajuan ini sudah tidak berstatus pending.';
    END IF;

    -- Tandai item buku yang disetujui (stok fisik telah di-soft hold saat pengajuan dibuat)
    FOREACH b_id IN ARRAY p_approved_book_ids
    LOOP
        UPDATE public.loan_request_items
        SET status = 'approved'
        WHERE request_id = p_request_id AND book_id = b_id;
    END LOOP;

    -- Kembalikan stok untuk buku-buku yang tidak disetujui dalam pengajuan ini (soft-hold release)
    UPDATE public.books b
    SET available_stock = LEAST(b.total_stock, b.available_stock + 1),
        updated_at = now()
    FROM public.loan_request_items lri
    WHERE lri.request_id = p_request_id
      AND NOT (lri.book_id = ANY(p_approved_book_ids))
      AND lri.status = 'pending'
      AND b.id = lri.book_id;

    -- Tandai buku yang tidak disetujui sebagai rejected
    UPDATE public.loan_request_items
    SET status = 'rejected', rejection_reason = 'Stok tidak mencukupi atau tidak disetujui petugas.'
    WHERE request_id = p_request_id AND status = 'pending';

    -- Update status loan_request menjadi approved
    UPDATE public.loan_requests
    SET status = 'approved',
        admin_id = p_admin_id,
        processed_at = now(),
        pickup_deadline = p_pickup_deadline
    WHERE id = p_request_id;

    -- Terbitkan Pickup Pass
    INSERT INTO public.pickup_passes (request_id, pickup_code, status, expires_at)
    VALUES (p_request_id, p_pickup_code, 'active', p_pickup_deadline);

    RETURN TRUE;
END;
$$ LANGUAGE plpgsql;

-- ==============================================================================
-- 17. INDEXES & INTEGRITY CONSTRAINTS
-- ==============================================================================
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

