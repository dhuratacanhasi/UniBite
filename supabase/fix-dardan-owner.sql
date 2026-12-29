-- 1) konfirmo
update auth.users
set email_confirmed_at = now(), updated_at = now()
where id = 'cfb4d604-b3a2-46a1-9927-4e08ae967759';

-- 2) rol pronar
update public.profiles
set role = 'restaurant_owner'
where id = 'cfb4d604-b3a2-46a1-9927-4e08ae967759';

-- 3) lidhe urbanin
update public.restaurants
set pronari_id = 'cfb4d604-b3a2-46a1-9927-4e08ae967759'
where id = 'b9fb855f-fc36-49cb-b5a5-f398f21bf339';
