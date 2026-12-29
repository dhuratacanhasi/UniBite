-- 6) Urban · kafe përballë Universitetit Isa Boletini (pronar: Dardan Ibishi)
-- Oferta e mëngjesit 07:00–11:00 (kafe/çaj 0.70€) zbatohet në aplikacion.
insert into public.restaurants (id, name, name_sq, category, city, address, delivery_time, rating, image_url, description_sq, is_active)
values
  ('b9fb855f-fc36-49cb-b5a5-f398f21bf339', 'Urban', 'Urban', 'Kafe/Restorant', 'Mitrovicë', 'Përballë Universitetit Isa Boletini, Mitrovicë', '10-20 min', 4.7, 'https://images.unsplash.com/photo-1554118811-1e0d58224f24?auto=format&fit=crop&w=1200&q=70', 'Kafe dhe ushqim i shpejtë përballë Universitetit Isa Boletini. Nga ora 07:00–11:00 të gjitha qajrat dhe kafetë 0.70€. Pronar: Dardan Ibishi.', true)
on conflict (id) do nothing;

insert into public.menu_items (id, restaurant_id, name, name_sq, description_sq, price, image_url, category, is_available)
values
  ('0cbb8fbf-5603-4659-bd2f-a07e2b855f8d', 'b9fb855f-fc36-49cb-b5a5-f398f21bf339', 'Omlet natyral', 'Omletë natyrale', 'Omletë klasike e freskët', 2.3, null, 'Omleta', true),
  ('058e9c14-b8f4-453e-b4d1-1c00f9d68c63', 'b9fb855f-fc36-49cb-b5a5-f398f21bf339', 'Omlet me përshutë', 'Omletë me përshutë', 'Omletë me përshutë', 2.5, null, 'Omleta', true),
  ('d79f906b-e37e-43a5-bbd9-ba370d2eab1e', 'b9fb855f-fc36-49cb-b5a5-f398f21bf339', 'Omlet me suxhuk', 'Omletë me suxhuk', 'Omletë me suxhuk', 2.5, null, 'Omleta', true),
  ('0b7e6cae-176c-404a-83c5-d72de1e58fcc', 'b9fb855f-fc36-49cb-b5a5-f398f21bf339', 'Omlet Urban', 'Omletë Urban', 'Omleta speciale e shtëpisë', 2.8, null, 'Omleta', true),
  ('db0b17fc-cc9a-4c2f-90b6-c52a37b4c03e', 'b9fb855f-fc36-49cb-b5a5-f398f21bf339', 'Tost me përshutë', 'Tost me përshutë', 'Tost i ngrohtë me përshutë', 1.2, null, 'Toste', true),
  ('ff64cc29-f752-423d-ae7a-d50791b85b6d', 'b9fb855f-fc36-49cb-b5a5-f398f21bf339', 'Tost me suxhuk', 'Tost me suxhuk', 'Tost i ngrohtë me suxhuk', 1.2, null, 'Toste', true),
  ('b7aa9858-4db3-4c5f-9aa7-ac96f0b2b87b', 'b9fb855f-fc36-49cb-b5a5-f398f21bf339', 'Tost pule', 'Tost pule', 'Tost i ngrohtë me pulë', 1.2, null, 'Toste', true),
  ('2588a71f-3df4-4f87-90b4-a644dabc7556', 'b9fb855f-fc36-49cb-b5a5-f398f21bf339', 'Sandwich pule', 'Sanduiç pule', 'Sanduiç me pulë të freskët', 2.3, null, 'Sanduiçe', true),
  ('60ac104e-db3e-465a-8fa4-dde345c24adb', 'b9fb855f-fc36-49cb-b5a5-f398f21bf339', 'Sandwich me përshutë', 'Sanduiç me përshutë', 'Sanduiç me përshutë', 2.3, null, 'Sanduiçe', true),
  ('917b5cf1-5597-4310-a197-e7a1065b12f6', 'b9fb855f-fc36-49cb-b5a5-f398f21bf339', 'Sandwich me suxhuk', 'Sanduiç me suxhuk', 'Sanduiç me suxhuk', 2.3, null, 'Sanduiçe', true),
  ('cf1fea38-df30-45c3-8568-ac71b46b40e6', 'b9fb855f-fc36-49cb-b5a5-f398f21bf339', 'Sandwich tuna', 'Sanduiç tuna', 'Sanduiç me tuna', 2.5, null, 'Sanduiçe', true),
  ('df0de8ca-6529-48cc-8bcf-54321a045e01', 'b9fb855f-fc36-49cb-b5a5-f398f21bf339', 'Sandwich Urban', 'Sanduiç Urban', 'Sanduiçi special i shtëpisë', 2.8, null, 'Sanduiçe', true),
  ('dddf0eee-b7fd-480f-920b-1e649f4ec4e0', 'b9fb855f-fc36-49cb-b5a5-f398f21bf339', 'Pizza Margarita e vogël', 'Picë Margarita e vogël', 'Picë margarita (e vogël)', 2, null, 'Pica', true),
  ('d85d0296-e91c-42e2-8edc-b60aacb2104f', 'b9fb855f-fc36-49cb-b5a5-f398f21bf339', 'Pizza me përshutë e vogël', 'Picë me përshutë e vogël', 'Picë me përshutë (e vogël)', 2.5, null, 'Pica', true),
  ('57aa1afe-9c05-451c-bd46-f8e28cdb97d8', 'b9fb855f-fc36-49cb-b5a5-f398f21bf339', 'Pizza me suxhuk e vogël', 'Picë me suxhuk e vogël', 'Picë me suxhuk (e vogël)', 2.5, null, 'Pica', true),
  ('cafe080a-66cd-4d90-b09b-04d35b3d9416', 'b9fb855f-fc36-49cb-b5a5-f398f21bf339', 'Pizza tuna e vogël', 'Picë tuna e vogël', 'Picë me tuna (e vogël)', 2.5, null, 'Pica', true),
  ('71ac9677-a023-4952-9eef-c71328d97ebd', 'b9fb855f-fc36-49cb-b5a5-f398f21bf339', 'Pizza Urban e vogël', 'Picë Urban e vogël', 'Pica speciale e shtëpisë (e vogël)', 3, null, 'Pica', true),
  ('44e1c9b6-c526-47b8-b112-a9fbd99dda7c', 'b9fb855f-fc36-49cb-b5a5-f398f21bf339', 'Pizza Margarita e madhe', 'Picë Margarita e madhe', 'Picë margarita (e madhe)', 3, null, 'Pica', true),
  ('efbc594d-4a08-437c-aa37-085e47dbb4fa', 'b9fb855f-fc36-49cb-b5a5-f398f21bf339', 'Pizza me përshutë e madhe', 'Picë me përshutë e madhe', 'Picë me përshutë (e madhe)', 3.5, null, 'Pica', true),
  ('4986a5b0-ffe9-4b8d-bc02-3d686fc60869', 'b9fb855f-fc36-49cb-b5a5-f398f21bf339', 'Pizza me suxhuk e madhe', 'Picë me suxhuk e madhe', 'Picë me suxhuk (e madhe)', 3.5, null, 'Pica', true),
  ('c3c2d5c3-ead0-4bf0-ac5f-4a6755d9c2b6', 'b9fb855f-fc36-49cb-b5a5-f398f21bf339', 'Pizza tuna e madhe', 'Picë tuna e madhe', 'Picë me tuna (e madhe)', 3.5, null, 'Pica', true),
  ('ff30fda3-e7a7-4252-b566-4198c1994c60', 'b9fb855f-fc36-49cb-b5a5-f398f21bf339', 'Pizza Urban e madhe', 'Picë Urban e madhe', 'Pica speciale e shtëpisë (e madhe)', 4, null, 'Pica', true),
  ('015a0f24-a171-4f05-ba36-a8214e1c4527', 'b9fb855f-fc36-49cb-b5a5-f398f21bf339', 'Hamburger Classic', 'Hamburger Classic', 'Hamburger klasik', 2.3, null, 'Burger', true),
  ('020495cd-22f5-4816-a6da-634f005b89ad', 'b9fb855f-fc36-49cb-b5a5-f398f21bf339', 'Hamburger me vezë', 'Hamburger me vezë', 'Hamburger me vezë', 2.5, null, 'Burger', true),
  ('08d80c39-3acb-49ac-96be-878f97e98d0f', 'b9fb855f-fc36-49cb-b5a5-f398f21bf339', 'Hamburger Urban', 'Hamburger Urban', 'Hamburger special i shtëpisë', 3, null, 'Burger', true),
  ('9f3f6612-2fa7-40ff-9d0f-6ddc633b0a12', 'b9fb855f-fc36-49cb-b5a5-f398f21bf339', 'Chicken Burger', 'Chicken Burger', 'Burger me pulë', 2.3, null, 'Burger', true),
  ('2921d4ee-a3d0-4237-ab08-62ca559852c5', 'b9fb855f-fc36-49cb-b5a5-f398f21bf339', 'Hot Dog', 'Hot Dog', 'Hot dog klasik', 2, null, 'Burger', true),
  ('3a59fe9b-d626-465b-964c-d775f415320b', 'b9fb855f-fc36-49cb-b5a5-f398f21bf339', 'Chicken Wrap', 'Chicken Wrap', 'Wrap me pulë', 2.8, null, 'Burger', true),
  ('807a08dc-4e9a-478d-bd8d-0b8be3c6025e', 'b9fb855f-fc36-49cb-b5a5-f398f21bf339', 'Samun me përshutë', 'Samun me përshutë', 'Samun i ngrohtë me përshutë', 2.5, null, 'Samuna', true),
  ('bdf2f0cb-471e-4a7b-b077-64ca8a74764c', 'b9fb855f-fc36-49cb-b5a5-f398f21bf339', 'Samun me suxhuk', 'Samun me suxhuk', 'Samun i ngrohtë me suxhuk', 2.5, null, 'Samuna', true),
  ('0479edb2-0fe2-46c1-971c-48270800379f', 'b9fb855f-fc36-49cb-b5a5-f398f21bf339', 'Samun Urban', 'Samun Urban', 'Samun special i shtëpisë', 3, null, 'Samuna', true),
  ('e1a71dc9-58c5-4c96-9ece-e4526459fdb3', 'b9fb855f-fc36-49cb-b5a5-f398f21bf339', 'Macchiato', 'Macchiato', 'Macchiato', 1, null, 'Pije të ngrohta', true),
  ('d5c584df-91b8-4e73-a57e-79cd8ae40b8d', 'b9fb855f-fc36-49cb-b5a5-f398f21bf339', 'Macchiato pa plumb', 'Macchiato pa plumb', 'Macchiato pa kafeinë', 0.7, null, 'Pije të ngrohta', true),
  ('767bcee9-c02b-4d70-931b-28e9b8816205', 'b9fb855f-fc36-49cb-b5a5-f398f21bf339', 'Espresso', 'Espresso', 'Espresso', 0.7, null, 'Pije të ngrohta', true),
  ('bde5da04-bd4b-4c26-b07c-39b8f2f4d3b8', 'b9fb855f-fc36-49cb-b5a5-f398f21bf339', 'Nescafe Classic', 'Nescafe Classic', 'Nescafe klasik', 1, null, 'Pije të ngrohta', true),
  ('fbbd476d-38af-4ac6-b1e3-993298a2d45d', 'b9fb855f-fc36-49cb-b5a5-f398f21bf339', 'Nescafe Vanille', 'Nescafe Vanille', 'Nescafe vanilje', 1, null, 'Pije të ngrohta', true),
  ('ed9ba3f9-e2c3-4cce-a2ed-69e6ba6deecd', 'b9fb855f-fc36-49cb-b5a5-f398f21bf339', 'Cappuccino', 'Cappuccino', 'Cappuccino', 1, null, 'Pije të ngrohta', true),
  ('aa0b050f-600c-4cdc-b50c-1dc59d41b8e4', 'b9fb855f-fc36-49cb-b5a5-f398f21bf339', 'Hot Chocolate', 'Çokollatë e ngrohtë', 'Çokollatë e ngrohtë', 1.2, null, 'Pije të ngrohta', true),
  ('2eaf8f35-78ab-41f6-b4ed-fa2cab8b1dd5', 'b9fb855f-fc36-49cb-b5a5-f398f21bf339', 'Çaj fruta mali', 'Çaj fruta mali', 'Çaj me fruta mali', 1, null, 'Pije të ngrohta', true),
  ('403154d4-d0b9-4dce-837f-a7a2a3f9fc36', 'b9fb855f-fc36-49cb-b5a5-f398f21bf339', 'Çaj kamomil', 'Çaj kamomil', 'Çaj kamomili', 1, null, 'Pije të ngrohta', true),
  ('de6fefbe-b7ce-49d1-a88e-5948bdbfae0a', 'b9fb855f-fc36-49cb-b5a5-f398f21bf339', 'Çaj i zi', 'Çaj i zi', 'Çaj i zi', 1, null, 'Pije të ngrohta', true),
  ('39a0b748-c01b-4d9b-8a3e-942363f7a6e9', 'b9fb855f-fc36-49cb-b5a5-f398f21bf339', 'Çaj hibiskus', 'Çaj hibiskus', 'Çaj hibiskusi', 1, null, 'Pije të ngrohta', true)
on conflict (id) do nothing;
