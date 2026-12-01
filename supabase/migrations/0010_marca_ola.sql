-- Identidad «Ola» de Marea: nuevo color de marca (Pacífico #0D6B67).
-- Cambia el valor predeterminado y el del estudio solo si seguía con el verde anterior (#5B7F6E).
alter table public.settings alter column brand_color set default '#0D6B67';
update public.settings set brand_color = '#0D6B67' where upper(brand_color) = '#5B7F6E';
