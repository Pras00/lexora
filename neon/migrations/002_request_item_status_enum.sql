-- ==============================================================================
-- Migration 002: Tambah status 'expired' dan 'cancelled' pada request_item_status
-- ==============================================================================

ALTER TYPE public.request_item_status ADD VALUE IF NOT EXISTS 'expired';
ALTER TYPE public.request_item_status ADD VALUE IF NOT EXISTS 'cancelled';

-- Pastikan backfill dijalankan pada statement/transaksi terpisah jika memakai PostgreSQL < 12.
-- Pada PostgreSQL 15+ (NeonDB), nilai enum baru bisa langsung dipakai setelah commit ALTER TYPE.
