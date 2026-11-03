-- Données d'exemple pour tester l'accueil sans passer par le formulaire.
-- 1. Remplace l'e-mail ci-dessous par celui de ton compte Orbit.
-- 2. Exécute dans Supabase > SQL Editor.
-- Les dates sont calculées à partir d'aujourd'hui pour montrer chaque rappel.

with me as (
  select id from auth.users where email = 'missanonymeuh@gmail.com'
),
streaming as (
  insert into public.tags (user_id, name, color)
  select id, 'Streaming', '#C9372F' from me
  returning id, user_id
)
insert into public.subscriptions (user_id, name, price, billing_cycle, start_date, tag_id, website, is_paused)
select streaming.user_id, v.name, v.price, v.billing_cycle, v.start_date,
       case when v.tagged then streaming.id end, v.website, v.is_paused
from streaming, (values
  ('Netflix',        13.49, 'monthly', current_date + 1,   true,  'netflix.com', false),
  ('Spotify',        11.12, 'monthly', current_date + 3,   false, 'spotify.com', false),
  ('Salle de sport', 29.90, 'monthly', current_date,       false, null,          false),
  ('Disney+',         8.99, 'monthly', current_date + 12,  true,  null,          false),
  ('Assurance',     120.00, 'yearly',  current_date - 200, false, null,          false),
  ('Adobe',          19.99, 'monthly', current_date + 5,   false, 'adobe.com',   true)
) as v(name, price, billing_cycle, start_date, tagged, website, is_paused);
