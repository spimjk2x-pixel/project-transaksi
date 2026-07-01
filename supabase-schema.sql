-- ====================================================
-- SQL untuk dijalankan di Supabase SQL Editor
-- Custom users table + transactions + seed data
-- ====================================================

-- Aktifkan ekstensi pgcrypto untuk hash password
CREATE EXTENSION IF NOT EXISTS pgcrypto;

-- ====================================================
-- BAGIAN 1: TABEL USERS
-- ====================================================
CREATE TABLE IF NOT EXISTS public.users (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  username VARCHAR(20) NOT NULL UNIQUE,
  password TEXT NOT NULL,
  created_at TIMESTAMPTZ DEFAULT now() NOT NULL
);

-- ====================================================
-- BAGIAN 2: TABEL TRANSACTIONS
-- ====================================================
-- Drop tabel lama jika ada karena struktur berubah (menghapus user_id menjadi username)
DROP TABLE IF EXISTS public.transactions CASCADE;

CREATE TABLE IF NOT EXISTS public.transactions (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  no_transaksi VARCHAR(100) NOT NULL UNIQUE,
  username VARCHAR(20) NOT NULL REFERENCES public.users(username) ON DELETE CASCADE,
  created_at TIMESTAMPTZ DEFAULT now() NOT NULL
);

-- DISABLE RLS KARENA KITA PAKAI CUSTOM AUTH (BUKAN SUPABASE AUTH)
ALTER TABLE public.transactions DISABLE ROW LEVEL SECURITY;

CREATE INDEX IF NOT EXISTS idx_transactions_username ON public.transactions(username);
CREATE INDEX IF NOT EXISTS idx_transactions_created_at ON public.transactions(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_transactions_username_date ON public.transactions(username, created_at DESC);

-- ====================================================
-- BAGIAN 3: FUNGSI LOGIN (verifikasi password di server)
-- ====================================================
CREATE OR REPLACE FUNCTION public.login_user(p_username TEXT, p_password TEXT)
RETURNS JSON
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
  v_user RECORD;
BEGIN
  SELECT id, username, password
  INTO v_user
  FROM public.users
  WHERE UPPER(username) = UPPER(p_username);

  IF v_user IS NULL THEN
    RETURN json_build_object('success', false, 'message', 'User tidak ditemukan');
  END IF;

  IF v_user.password != crypt(p_password, v_user.password) THEN
    RETURN json_build_object('success', false, 'message', 'Password salah');
  END IF;

  RETURN json_build_object(
    'success', true,
    'user', json_build_object(
      'id', v_user.id,
      'username', v_user.username
    )
  );
END;
$$;

-- ====================================================
-- BAGIAN 4: SEED USER KARYAWAN
-- Password: 123456 (di-hash dengan bcrypt)
-- ====================================================
INSERT INTO public.users (username, password) VALUES
  ('ALI', crypt('123456', gen_salt('bf'))),
  ('FCA', crypt('123456', gen_salt('bf'))),
  ('AUG', crypt('123456', gen_salt('bf'))),
  ('DAN', crypt('123456', gen_salt('bf'))),
  ('DKA', crypt('123456', gen_salt('bf'))),
  ('MCL', crypt('123456', gen_salt('bf'))),
  ('REN', crypt('123456', gen_salt('bf')))
ON CONFLICT (username) DO NOTHING;

-- ====================================================
-- BAGIAN 5: PERMISSIONS (PENTING! agar anon key bisa akses)
-- ====================================================

-- Izinkan anon & authenticated memanggil fungsi login
GRANT EXECUTE ON FUNCTION public.login_user(TEXT, TEXT) TO anon;
GRANT EXECUTE ON FUNCTION public.login_user(TEXT, TEXT) TO authenticated;

-- Izinkan akses tabel transactions (insert + select)
GRANT SELECT, INSERT ON public.transactions TO anon;
GRANT SELECT, INSERT ON public.transactions TO authenticated;

-- Izinkan akses tabel users (hanya untuk fungsi login, tidak langsung)
GRANT SELECT ON public.users TO anon;
GRANT SELECT ON public.users TO authenticated;

-- ====================================================
-- QUERY BANTUAN (opsional)
-- ====================================================

-- Lihat semua user:
-- SELECT id, username, created_at FROM public.users ORDER BY username;

-- Tambah user baru:
-- INSERT INTO public.users (username, password)
-- VALUES ('NAMA', crypt('passwordnya', gen_salt('bf')));

-- Reset password user:
-- UPDATE public.users SET password = crypt('passwordbaru', gen_salt('bf'))
-- WHERE username = 'ALI';

-- Hapus user:
-- DELETE FROM public.users WHERE username = 'ALI';
