-- ============================================================
-- MIGRACIÓN: Agregar columna role a profiles y actualizar salas
-- ============================================================

-- 1. Agregar columna role a profiles
ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS role TEXT NOT NULL DEFAULT 'cliente';

-- 2. Actualizar la función trigger para que guarde también el role
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS trigger AS $$
BEGIN
  INSERT INTO public.profiles (id, username, avatar_url, role)
  VALUES (
    NEW.id,
    COALESCE(NEW.raw_user_meta_data->>'username', split_part(NEW.email, '@', 1)),
    NULL,
    COALESCE(NEW.raw_user_meta_data->>'role', 'cliente')
  );
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- 3. Actualizar perfiles existentes (si ya tienen metadata con role)
UPDATE public.profiles SET role = COALESCE(
  (SELECT raw_user_meta_data->>'role' FROM auth.users WHERE auth.users.id = profiles.id),
  'cliente'
) WHERE role IS NULL OR role = '';

-- 4. Migrar tabla rooms al nuevo esquema (product_id, seller_id, client_id)
-- NOTA: Ejecuta solo si tu tabla rooms todavía usa el esquema antiguo (name, created_by)
ALTER TABLE public.rooms ADD COLUMN IF NOT EXISTS product_id UUID REFERENCES public.products(id);
ALTER TABLE public.rooms ADD COLUMN IF NOT EXISTS seller_id UUID REFERENCES public.profiles(id);
ALTER TABLE public.rooms ADD COLUMN IF NOT EXISTS client_id UUID REFERENCES public.profiles(id);
ALTER TABLE public.rooms ALTER COLUMN name DROP NOT NULL;
ALTER TABLE public.rooms ALTER COLUMN created_by DROP NOT NULL;

-- 5. Verificar que supabase_realtime incluya messages
SELECT EXISTS (
  SELECT 1 FROM pg_publication_tables
  WHERE pubname = 'supabase_realtime' AND tablename = 'messages'
);

-- Si devuelve false, ejecutar:
ALTER PUBLICATION supabase_realtime ADD TABLE public.messages;

-- 6. Crear tabla products si no existe
CREATE TABLE IF NOT EXISTS public.products (
    id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name        TEXT NOT NULL,
    description TEXT,
    price       DECIMAL(10,2) NOT NULL DEFAULT 0,
    image_url   TEXT,
    seller_id   UUID NOT NULL REFERENCES public.profiles(id),
    created_at  TIMESTAMPTZ DEFAULT NOW()
);

ALTER TABLE public.products ENABLE ROW LEVEL SECURITY;

CREATE POLICY "products_select" ON public.products
    FOR SELECT USING (auth.role() = 'authenticated');

CREATE POLICY "products_insert" ON public.products
    FOR INSERT WITH CHECK (auth.uid() = seller_id);

-- 7. Políticas para rooms con el nuevo esquema
DROP POLICY IF EXISTS "rooms_select" ON public.rooms;
DROP POLICY IF EXISTS "rooms_insert" ON public.rooms;

CREATE POLICY "rooms_select" ON public.rooms
    FOR SELECT USING (auth.role() = 'authenticated');

CREATE POLICY "rooms_insert" ON public.rooms
    FOR INSERT WITH CHECK (auth.role() = 'authenticated');
