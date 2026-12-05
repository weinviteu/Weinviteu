-- Two Luxury designs (₹3,999): "Royal Little Prince" (Birthday) and "Ganesh Chaturthi Utsav" (Traditional).
-- The HTML lives in public/templates/, media in public/template-assets/premium/. Safe to run more than once.
BEGIN;
SELECT setval(pg_get_serial_sequence('public.templates', 'id'), GREATEST((SELECT max(id) FROM public.templates), 1));
INSERT INTO public.templates (title, filename, category, category_id, badge, tier, price, original_price, enabled, slug, created_at)
SELECT 'Royal Little Prince', 'birthday-royal-prince.html', 'Birthday', c.id, 'BOW DOORS', 'luxury', '3999', '', true,
  CASE WHEN EXISTS (SELECT 1 FROM public.templates t WHERE t.slug = 'royal-little-prince-birthday-invitation')
       THEN 'royal-little-prince-birthday-invitation-2' ELSE 'royal-little-prince-birthday-invitation' END,
  '2026-12-05T10:00:00.000Z'::timestamptz
FROM (SELECT 1) AS one
LEFT JOIN public.categories c ON lower(trim(c.name)) = 'birthday'
WHERE NOT EXISTS (SELECT 1 FROM public.templates t WHERE t.filename = 'birthday-royal-prince.html');
INSERT INTO public.templates (title, filename, category, category_id, badge, tier, price, original_price, enabled, slug, created_at)
SELECT 'Ganesh Chaturthi Utsav', 'ganesh-chaturthi-luxury.html', 'Traditional', c.id, 'TEMPLE DOORS', 'luxury', '3999', '', true,
  CASE WHEN EXISTS (SELECT 1 FROM public.templates t WHERE t.slug = 'ganesh-chaturthi-utsav-traditional-invitation')
       THEN 'ganesh-chaturthi-utsav-traditional-invitation-2' ELSE 'ganesh-chaturthi-utsav-traditional-invitation' END,
  '2026-12-05T10:00:00.000Z'::timestamptz
FROM (SELECT 1) AS one
LEFT JOIN public.categories c ON lower(trim(c.name)) = 'traditional'
WHERE NOT EXISTS (SELECT 1 FROM public.templates t WHERE t.filename = 'ganesh-chaturthi-luxury.html');
COMMIT;
