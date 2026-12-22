-- Données d'initialisation fictives pour démonstration Supabase
insert into public.categories (id, slug, label, sort_order) values
  ('cat-auto', 'auto-ecole', 'Auto-école', 1),
  ('cat-pro', 'formation-professionnelle', 'Formation professionnelle', 2),
  ('cat-pre', 'preformation', 'Préformation', 3),
  ('cat-para', 'parascolaire', 'Parascolaire', 4)
on conflict (id) do nothing;

insert into public.centres (id, slug, name, city, district, address, phone, whatsapp, email, opening_hours, short_description, full_description, accent_tone, is_main_campus) values
  ('centre-cotonou', 'centre-horizon-cotonou', 'Centre Horizon Cotonou', 'Cotonou', 'Haie Vive (secteur fictif)', 'Rue 402, Parcelle D — Haie Vive, Cotonou', '+229 01 00 00 01 10', '+229 01 00 00 01 11', 'cotonou@horizon-formation.example', 'Lun – Ven : 08h00 – 18h30 · Sam : 08h30 – 13h00', 'Siège principal doté d’une piste auto-école.', 'Description détaillée du centre de Cotonou (à remplacer avant mise en ligne).', 'navy', true),
  ('centre-porto-novo', 'centre-horizon-porto-novo', 'Centre Horizon Porto-Novo', 'Porto-Novo', 'Ouando (secteur fictif)', 'Avenue des Jardins, Lot 18 — Ouando, Porto-Novo', '+229 01 00 00 01 20', '+229 01 00 00 01 21', 'portonovo@horizon-formation.example', 'Lun – Ven : 08h00 – 18h00 · Sam : 09h00 – 13h00', 'Centre de proximité axé sur l’auto-école et le soutien scolaire.', 'Description détaillée du centre de Porto-Novo (à remplacer avant mise en ligne).', 'steel', false),
  ('centre-abomey-calavi', 'centre-horizon-abomey-calavi', 'Centre Horizon Abomey-Calavi', 'Abomey-Calavi', 'Arconville (secteur fictif)', 'Carrefour du Campus, Ilot 7 — Arconville, Abomey-Calavi', '+229 01 00 00 01 30', '+229 01 00 00 01 31', 'calavi@horizon-formation.example', 'Lun – Ven : 08h00 – 18h30 · Sam : 08h30 – 13h30', 'Campus dynamique proche de la zone universitaire.', 'Description détaillée du centre d’Abomey-Calavi (à remplacer avant mise en ligne).', 'amber', false)
on conflict (id) do nothing;

insert into public.site_settings (id, phone, whatsapp, email, address, opening_hours, general_registration_url, carousel_interval_seconds, external_api_connected) values
  ('default', '+229 01 00 00 01 00', '+229 01 00 00 01 01', 'contact@horizon-formation.example', 'Boulevard de la Marina (adresse fictive), Haie Vive, Cotonou', 'Lundi – Vendredi : 08h00 – 18h30 · Samedi : 08h30 – 13h00', 'https://inscription-demo.horizon-formation.example/inscription', 15, false)
on conflict (id) do nothing;
