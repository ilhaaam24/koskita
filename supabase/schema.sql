-- Create Custom Enum Constraints via Check Constraints for simplicity and compatibility
-- Enable UUID extension if not enabled
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- 1. Rooms Table
CREATE TABLE IF NOT EXISTS public.rooms (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    room_number TEXT UNIQUE NOT NULL,
    name TEXT NOT NULL,
    type TEXT NOT NULL CHECK (type IN ('putra', 'putri', 'campur')),
    description TEXT,
    price INTEGER NOT NULL,
    size_sqm NUMERIC,
    floor INTEGER,
    status TEXT NOT NULL DEFAULT 'available' CHECK (status IN ('available', 'occupied', 'maintenance')),
    facilities JSONB NOT NULL DEFAULT '[]'::jsonb,
    is_featured BOOLEAN NOT NULL DEFAULT false,
    is_deleted BOOLEAN NOT NULL DEFAULT false,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- 2. Room Images Table
CREATE TABLE IF NOT EXISTS public.room_images (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    room_id UUID REFERENCES public.rooms(id) ON DELETE CASCADE NOT NULL,
    storage_path TEXT NOT NULL,
    url TEXT NOT NULL,
    is_primary BOOLEAN NOT NULL DEFAULT false,
    order_index INTEGER NOT NULL DEFAULT 0,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- 3. Promos Table
CREATE TABLE IF NOT EXISTS public.promos (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name TEXT NOT NULL,
    description TEXT,
    discount_type TEXT NOT NULL CHECK (discount_type IN ('percent', 'fixed')),
    discount_value NUMERIC NOT NULL,
    start_date DATE NOT NULL,
    end_date DATE NOT NULL,
    is_all_rooms BOOLEAN NOT NULL DEFAULT false,
    status TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'inactive')),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- 4. Promo Rooms Table (Many-to-Many join)
CREATE TABLE IF NOT EXISTS public.promo_rooms (
    promo_id UUID REFERENCES public.promos(id) ON DELETE CASCADE NOT NULL,
    room_id UUID REFERENCES public.rooms(id) ON DELETE CASCADE NOT NULL,
    PRIMARY KEY (promo_id, room_id)
);

-- 5. Tenants Table
CREATE TABLE IF NOT EXISTS public.tenants (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    full_name TEXT NOT NULL,
    phone TEXT NOT NULL,
    email TEXT,
    origin_address TEXT,
    id_type TEXT CHECK (id_type IN ('ktp', 'ktm', 'other')),
    id_number TEXT,
    id_photo_url TEXT,
    emergency_contact_name TEXT,
    emergency_contact_phone TEXT,
    status TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'inactive')),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- 6. Rentals Table
CREATE TABLE IF NOT EXISTS public.rentals (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID REFERENCES public.tenants(id) ON DELETE RESTRICT NOT NULL,
    room_id UUID REFERENCES public.rooms(id) ON DELETE RESTRICT NOT NULL,
    start_date DATE NOT NULL,
    end_date DATE NOT NULL,
    duration_months INTEGER NOT NULL,
    monthly_price INTEGER NOT NULL,
    deposit_amount INTEGER NOT NULL DEFAULT 0,
    status TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'completed', 'terminated')),
    notes TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- 7. Invoices Table
CREATE TABLE IF NOT EXISTS public.invoices (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    rental_id UUID REFERENCES public.rentals(id) ON DELETE CASCADE NOT NULL,
    tenant_id UUID REFERENCES public.tenants(id) NOT NULL,
    room_id UUID REFERENCES public.rooms(id) NOT NULL,
    invoice_number TEXT UNIQUE NOT NULL,
    amount INTEGER NOT NULL,
    due_date DATE NOT NULL,
    billing_period_start DATE NOT NULL,
    billing_period_end DATE NOT NULL,
    status TEXT NOT NULL DEFAULT 'unpaid' CHECK (status IN ('unpaid', 'paid', 'overdue', 'cancelled')),
    paid_at TIMESTAMP WITH TIME ZONE,
    payment_method TEXT,
    payment_proof_url TEXT,
    notes TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- 8. Expenses Table
CREATE TABLE IF NOT EXISTS public.expenses (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    category TEXT NOT NULL CHECK (category IN ('electricity', 'water', 'salary', 'repair', 'other')),
    amount INTEGER NOT NULL,
    expense_date DATE NOT NULL,
    description TEXT,
    receipt_url TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- 9. Contact Messages Table
CREATE TABLE IF NOT EXISTS public.contact_messages (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name TEXT NOT NULL,
    email TEXT,
    phone TEXT,
    message TEXT NOT NULL,
    is_read BOOLEAN NOT NULL DEFAULT false,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- 10. Maintenance Tickets Table
CREATE TABLE IF NOT EXISTS public.maintenance_tickets (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID REFERENCES public.tenants(id) ON DELETE RESTRICT NOT NULL,
    room_id UUID REFERENCES public.rooms(id) ON DELETE RESTRICT NOT NULL,
    category TEXT,
    title TEXT NOT NULL,
    description TEXT,
    photo_url TEXT,
    status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'on_progress', 'solved', 'cancelled')),
    admin_notes TEXT,
    resolved_at TIMESTAMP WITH TIME ZONE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- Trigger for Auto-Updating updated_at field
CREATE OR REPLACE FUNCTION public.handle_updated_at()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = now();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Assign triggers to tables
CREATE OR REPLACE TRIGGER trigger_rooms_updated_at
    BEFORE UPDATE ON public.rooms
    FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at();

CREATE OR REPLACE TRIGGER trigger_rentals_updated_at
    BEFORE UPDATE ON public.rentals
    FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at();

-- Enable Row Level Security (RLS)
ALTER TABLE public.rooms ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.room_images ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.promos ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.promo_rooms ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.tenants ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.rentals ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.invoices ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.expenses ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.contact_messages ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.maintenance_tickets ENABLE ROW LEVEL SECURITY;

-- Setup RLS Policies

-- Rooms policies
CREATE POLICY "Allow public select rooms" ON public.rooms FOR SELECT USING (is_deleted = false);
CREATE POLICY "Allow admin manage rooms" ON public.rooms FOR ALL TO authenticated USING (true) WITH CHECK (true);

-- Room Images policies
CREATE POLICY "Allow public select room images" ON public.room_images FOR SELECT USING (true);
CREATE POLICY "Allow admin manage room images" ON public.room_images FOR ALL TO authenticated USING (true) WITH CHECK (true);

-- Promos policies
CREATE POLICY "Allow public select promos" ON public.promos FOR SELECT USING (true);
CREATE POLICY "Allow admin manage promos" ON public.promos FOR ALL TO authenticated USING (true) WITH CHECK (true);

-- Promo Rooms policies
CREATE POLICY "Allow public select promo rooms" ON public.promo_rooms FOR SELECT USING (true);
CREATE POLICY "Allow admin manage promo rooms" ON public.promo_rooms FOR ALL TO authenticated USING (true) WITH CHECK (true);

-- Contact Messages policies
CREATE POLICY "Allow public insert messages" ON public.contact_messages FOR INSERT WITH CHECK (true);
CREATE POLICY "Allow admin manage messages" ON public.contact_messages FOR ALL TO authenticated USING (true) WITH CHECK (true);

-- Admin-only tables policies (Tenants, Rentals, Invoices, Expenses, Maintenance Tickets)
CREATE POLICY "Allow admin manage tenants" ON public.tenants FOR ALL TO authenticated USING (true) WITH CHECK (true);
CREATE POLICY "Allow admin manage rentals" ON public.rentals FOR ALL TO authenticated USING (true) WITH CHECK (true);
CREATE POLICY "Allow admin manage invoices" ON public.invoices FOR ALL TO authenticated USING (true) WITH CHECK (true);
CREATE POLICY "Allow admin manage expenses" ON public.expenses FOR ALL TO authenticated USING (true) WITH CHECK (true);
CREATE POLICY "Allow admin manage maintenance tickets" ON public.maintenance_tickets FOR ALL TO authenticated USING (true) WITH CHECK (true);

-- Seed Data (Initial Rooms)
INSERT INTO public.rooms (id, room_number, name, type, description, price, size_sqm, floor, status, facilities, is_featured)
VALUES 
('a0000000-0000-0000-0000-000000000001', '101', 'Kamar Deluxe Executive (Putra)', 'putra', 'Kamar tipe Deluxe dengan rancangan interior minimalis modern. Dilengkapi dengan meja belajar ergonomis, lemari wardrobe, lemari pendingin portable, kamar mandi dalam dengan water heater, dan ranjang springbed berkualitas tinggi.', 1850000, 16.0, 1, 'available', '["wifi", "ac", "km-dalam", "parkir", "security"]'::jsonb, true),
('a0000000-0000-0000-0000-000000000002', '102', 'Kamar Deluxe Classic (Putra)', 'putra', 'Kamar tipe Deluxe dengan nuansa klasik yang hangat. Fasilitas lengkap: AC, ranjang spring bed single, lemari pakaian, meja kerja, dan kamar mandi dalam dengan shower air hangat.', 1750000, 15.0, 1, 'available', '["wifi", "ac", "km-dalam", "parkir"]'::jsonb, false),
('a0000000-0000-0000-0000-000000000003', '201', 'Kamar Deluxe Cozy (Putri)', 'putri', 'Kamar eksklusif putri di lantai 2 yang tenang dan nyaman. Dilengkapi AC, kamar mandi dalam dengan shower, lemari, meja rias, dan jemuran mini.', 1800000, 15.0, 2, 'available', '["wifi", "ac", "km-dalam", "parkir", "security"]'::jsonb, false),
('a0000000-0000-0000-0000-000000000004', '203', 'Kamar Emerald Suite (Putri)', 'putri', 'Kamar premium tipe Suite eksklusif dengan area yang lebih luas dan pencahayaan alami yang melimpah. Dilengkapi dengan meja rias, smart TV, AC 1 PK, kamar mandi dalam dengan shower pancuran hangat, dan spring bed queen-size.', 2200000, 20.0, 2, 'available', '["wifi", "ac", "km-dalam", "parkir", "security", "dapur"]'::jsonb, true),
('a0000000-0000-0000-0000-000000000005', '301', 'Kamar Standard Room (Campur)', 'campur', 'Kamar standard yang ekonomis namun tetap nyaman dan bersih. Fasilitas AC, kamar mandi dalam, meja belajar, dan lemari pakaian.', 1500000, 14.0, 3, 'available', '["wifi", "ac", "km-dalam"]'::jsonb, false),
('a0000000-0000-0000-0000-000000000006', '305', 'Kamar Aura Grand Executive (Campur)', 'campur', 'Tipe kamar terbaik di Aura Premium House dengan pemandangan langsung ke luar. Kamar ekstra luas, dilengkapi sofa santai, meja kerja besar, kulkas pribadi, kamar mandi dalam dengan bath-tub & water heater, dan ranjang king-size.', 2600000, 24.0, 3, 'available', '["wifi", "ac", "km-dalam", "parkir", "security", "dapur", "laundry", "cleaning"]'::jsonb, true)
ON CONFLICT (room_number) DO NOTHING;

-- Seed Data (Initial Room Images)
INSERT INTO public.room_images (id, room_id, storage_path, url, is_primary, order_index)
VALUES
('b0000000-0000-0000-0000-000000000001', 'a0000000-0000-0000-0000-000000000001', 'rooms/room1.jpg', 'https://images.unsplash.com/photo-1522771739844-6a9f6d5f14af?auto=format&fit=crop&w=600&q=80', true, 0),
('b0000000-0000-0000-0000-000000000002', 'a0000000-0000-0000-0000-000000000002', 'rooms/room2.jpg', 'https://images.unsplash.com/photo-1598928506311-c55ded91a20c?auto=format&fit=crop&w=600&q=80', true, 0),
('b0000000-0000-0000-0000-000000000003', 'a0000000-0000-0000-0000-000000000003', 'rooms/room3.jpg', 'https://images.unsplash.com/photo-1598928506311-c55ded91a20c?auto=format&fit=crop&w=600&q=80', true, 0),
('b0000000-0000-0000-0000-000000000004', 'a0000000-0000-0000-0000-000000000004', 'rooms/room4.jpg', 'https://images.unsplash.com/photo-1598928506311-c55ded91a20c?auto=format&fit=crop&w=600&q=80', true, 0),
('b0000000-0000-0000-0000-000000000005', 'a0000000-0000-0000-0000-000000000005', 'rooms/room5.jpg', 'https://images.unsplash.com/photo-1505691938895-1758d7feb511?auto=format&fit=crop&w=600&q=80', true, 0),
('b0000000-0000-0000-0000-000000000006', 'a0000000-0000-0000-0000-000000000006', 'rooms/room6.jpg', 'https://images.unsplash.com/photo-1505691938895-1758d7feb511?auto=format&fit=crop&w=600&q=80', true, 0)
ON CONFLICT (id) DO NOTHING;
