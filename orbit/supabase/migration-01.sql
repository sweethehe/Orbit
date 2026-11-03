-- Orbit : passage au cahier des charges complet.
-- À exécuter une seule fois dans Supabase > SQL Editor, après schema.sql.

-- 1. Couleurs de tag : on stocke désormais l'identifiant de la palette (theme.ts > tagColors),
--    et non plus un code hexadécimal. Les anciens codes sont convertis vers la couleur la plus proche.
alter table public.tags drop constraint if exists tags_color_check;

update public.tags set color = case color
  when '#C9372F' then 'coral'
  when '#B4317A' then 'plum'
  when '#2F62D9' then 'ocean'
  when '#6B46D6' then 'lavender'
  when '#0E7A6D' then 'pine'
  when '#3F7D20' then 'olive'
  when '#A65A08' then 'amber'
  else 'indigo'
end
where color like '#%';

alter table public.tags add constraint tags_color_check
  check (color in ('indigo', 'lavender', 'plum', 'coral', 'amber', 'olive', 'pine', 'ocean'));

-- 2. Abonnements : essai gratuit, lien de gestion, date de mise en pause.
alter table public.subscriptions
  add column is_trial boolean not null default false,
  add column manage_url text check (manage_url is null or manage_url like 'https://%'),
  add column paused_at timestamptz;

-- Les abonnements déjà en pause reçoivent une date de pause, pour le compteur d'économies.
update public.subscriptions set paused_at = now() where is_paused and paused_at is null;
