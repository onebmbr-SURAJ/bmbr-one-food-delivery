create table public.restaurants (
  id text primary key,
  name text not null,
  category text not null,
  cuisines text not null,
  area text not null,
  image_url text not null,
  rating numeric(2,1) not null,
  delivery_mins integer not null,
  price_for_two integer not null,
  offer text,
  sort_order integer not null default 0,
  created_at timestamptz not null default now()
);

create table public.menu_items (
  id text primary key,
  restaurant_id text not null references public.restaurants(id) on delete cascade,
  name text not null,
  description text not null default '',
  price integer not null check (price >= 0),
  is_veg boolean not null,
  is_bestseller boolean not null default false,
  is_available boolean not null default true,
  sort_order integer not null default 0,
  created_at timestamptz not null default now()
);

create index menu_items_restaurant_id_idx on public.menu_items (restaurant_id, sort_order);

grant select on public.restaurants, public.menu_items to anon, authenticated;
grant update on public.menu_items to authenticated;
grant all on public.restaurants, public.menu_items to service_role;

alter table public.restaurants enable row level security;
alter table public.menu_items enable row level security;

create policy "Anyone can read restaurants" on public.restaurants
for select to anon, authenticated using (true);

create policy "Anyone can read menu items" on public.menu_items
for select to anon, authenticated using (true);

create policy "Admins can update menu items" on public.menu_items
for update to authenticated
using ((select public.has_role((select auth.uid()), 'admin')))
with check ((select public.has_role((select auth.uid()), 'admin')));

insert into public.restaurants (id, name, category, cuisines, area, image_url, rating, delivery_mins, price_for_two, offer, sort_order) values
  ('nawab-biryani-house', 'Nawab Biryani House', 'biryani', 'Biryani, Hyderabadi, Kebabs', '2.1 km', '/__l5e/assets-v1/2e47e5d2-5f43-4101-bb57-7b5a66acb4aa/rest-biryani.jpg', 4.5, 30, 500, '20% off up to ₹100', 1),
  ('pizza-junction', 'Pizza Junction', 'pizza', 'Pizza, Italian, Garlic Bread', '1.4 km', '/__l5e/assets-v1/bf66984f-e85b-46e2-bcbb-d7d3593d1fa7/rest-pizza.jpg', 4.3, 25, 600, 'Free garlic bread above ₹499', 2),
  ('burger-adda', 'Burger Adda', 'burger', 'Burgers, Fries, Shakes', '0.9 km', '/__l5e/assets-v1/42d72901-c297-4f55-bde2-d968e30ec65a/rest-burger.jpg', 4.2, 20, 350, 'Flat ₹50 off', 3),
  ('annapurna-thali', 'Shree Annapurna Thali', 'thali', 'North Indian, Thali, Pure Veg', '3.0 km', '/__l5e/assets-v1/b1e2f19f-9fd8-469c-b80f-02ec660c8590/rest-thali.jpg', 4.6, 35, 400, 'Pure veg kitchen', 4),
  ('dragon-wok', 'Dragon Wok', 'chinese', 'Chinese, Indo-Chinese, Momos', '2.6 km', '/__l5e/assets-v1/892149d4-32e5-4a8c-965a-1233890286e5/rest-chinese.jpg', 4.1, 28, 450, 'Buy 1 get 1 on momos', 5),
  ('mithai-and-more', 'Mithai & More', 'desserts', 'Desserts, Mithai, Ice Cream', '1.8 km', '/__l5e/assets-v1/1034483a-c63b-4f8e-908a-ab02e8615bac/rest-desserts.jpg', 4.7, 22, 250, '10% off on first order', 6);

insert into public.menu_items (id, restaurant_id, name, description, price, is_veg, is_bestseller, sort_order) values
  ('nb-1', 'nawab-biryani-house', 'Hyderabadi Chicken Dum Biryani', 'Long-grain basmati slow-cooked with chicken, saffron and whole spices.', 279, false, true, 1),
  ('nb-2', 'nawab-biryani-house', 'Mutton Biryani', 'Tender mutton on the bone layered with fragrant rice and fried onions.', 369, false, false, 2),
  ('nb-3', 'nawab-biryani-house', 'Paneer Biryani', 'Marinated paneer cubes with mint, saffron rice and a boiled-onion raita.', 239, true, false, 3),
  ('nb-4', 'nawab-biryani-house', 'Veg Dum Biryani', 'Seasonal vegetables and basmati sealed and cooked on dum.', 199, true, true, 4),
  ('nb-5', 'nawab-biryani-house', 'Egg Biryani', 'Two masala eggs tucked into spiced rice, served with salan.', 219, false, false, 5),
  ('nb-6', 'nawab-biryani-house', 'Chicken 65', 'Crispy fried chicken tossed with curry leaves and green chillies.', 229, false, false, 6),
  ('nb-7', 'nawab-biryani-house', 'Double Ka Meetha', 'Hyderabadi bread pudding with saffron milk and dry fruits.', 99, true, false, 7),
  ('pj-1', 'pizza-junction', 'Margherita', 'Classic tomato sauce, mozzarella and fresh basil.', 199, true, false, 1),
  ('pj-2', 'pizza-junction', 'Paneer Tikka Pizza', 'Tandoori paneer, capsicum, onion and a makhani base.', 329, true, true, 2),
  ('pj-3', 'pizza-junction', 'Farmhouse', 'Onion, capsicum, tomato, mushroom and sweet corn.', 299, true, false, 3),
  ('pj-4', 'pizza-junction', 'Chicken Tikka Pizza', 'Smoky chicken tikka, red onion and coriander.', 379, false, true, 4),
  ('pj-5', 'pizza-junction', 'Pepperoni', 'Chicken pepperoni with extra mozzarella.', 399, false, false, 5),
  ('pj-6', 'pizza-junction', 'Cheesy Garlic Bread', 'Four pieces baked with garlic butter and cheese.', 149, true, false, 6),
  ('pj-7', 'pizza-junction', 'Choco Lava Cake', 'Warm chocolate cake with a molten centre.', 109, true, false, 7),
  ('ba-1', 'burger-adda', 'Aloo Tikki Burger', 'Crispy potato patty, onion, tomato and mint mayo.', 89, true, true, 1),
  ('ba-2', 'burger-adda', 'Paneer Makhani Burger', 'Grilled paneer slab with makhani sauce and lettuce.', 159, true, false, 2),
  ('ba-3', 'burger-adda', 'Crispy Chicken Burger', 'Fried chicken fillet, cheese slice and spicy mayo.', 179, false, true, 3),
  ('ba-4', 'burger-adda', 'Double Chicken Cheese Burger', 'Two grilled chicken patties with double cheese.', 249, false, false, 4),
  ('ba-5', 'burger-adda', 'Peri Peri Fries', 'Skin-on fries dusted with peri peri masala.', 119, true, false, 5),
  ('ba-6', 'burger-adda', 'Chicken Nuggets (6 pc)', 'Golden nuggets with a tangy dip.', 149, false, false, 6),
  ('ba-7', 'burger-adda', 'Cold Coffee', 'Thick, chilled and lightly sweet.', 99, true, false, 7),
  ('at-1', 'annapurna-thali', 'Mini Thali', 'Dal, one sabzi, rice, 2 rotis and salad.', 149, true, false, 1),
  ('at-2', 'annapurna-thali', 'Special Punjabi Thali', 'Dal makhani, paneer butter masala, jeera rice, 3 rotis, raita and gulab jamun.', 249, true, true, 2),
  ('at-3', 'annapurna-thali', 'Rajasthani Thali', 'Dal baati churma, gatte ki sabzi, bajra roti and chaas.', 299, true, false, 3),
  ('at-4', 'annapurna-thali', 'Gujarati Thali', 'Kadhi, undhiyu, thepla, khichdi and shrikhand.', 269, true, false, 4),
  ('at-5', 'annapurna-thali', 'Paneer Butter Masala', 'Soft paneer in a rich tomato and cashew gravy.', 219, true, false, 5),
  ('at-6', 'annapurna-thali', 'Butter Roti (2 pc)', 'Whole-wheat rotis fresh off the tawa.', 40, true, false, 6),
  ('at-7', 'annapurna-thali', 'Sweet Lassi', 'Thick Punjabi lassi topped with malai.', 79, true, false, 7),
  ('dw-1', 'dragon-wok', 'Veg Hakka Noodles', 'Wok-tossed noodles with crunchy vegetables.', 169, true, true, 1),
  ('dw-2', 'dragon-wok', 'Chicken Hakka Noodles', 'Noodles with shredded chicken and spring onion.', 199, false, false, 2),
  ('dw-3', 'dragon-wok', 'Gobi Manchurian', 'Crispy cauliflower in a garlicky Manchurian sauce.', 179, true, false, 3),
  ('dw-4', 'dragon-wok', 'Chilli Chicken', 'Fried chicken with capsicum, onion and green chilli.', 239, false, true, 4),
  ('dw-5', 'dragon-wok', 'Veg Fried Rice', 'Fragrant rice with vegetables and soy.', 159, true, false, 5),
  ('dw-6', 'dragon-wok', 'Chicken Momos (8 pc)', 'Steamed dumplings with a fiery red chutney.', 149, false, false, 6),
  ('dw-7', 'dragon-wok', 'Veg Spring Rolls (4 pc)', 'Crisp rolls filled with cabbage and carrot.', 139, true, false, 7),
  ('mm-1', 'mithai-and-more', 'Gulab Jamun (2 pc)', 'Warm, soft and soaked in cardamom syrup.', 69, true, true, 1),
  ('mm-2', 'mithai-and-more', 'Rasmalai (2 pc)', 'Chenna discs in chilled saffron milk.', 99, true, true, 2),
  ('mm-3', 'mithai-and-more', 'Gajar Ka Halwa', 'Slow-cooked carrot halwa with ghee and nuts.', 119, true, false, 3),
  ('mm-4', 'mithai-and-more', 'Kaju Katli (250 g)', 'Thin cashew fudge with silver varq.', 289, true, false, 4),
  ('mm-5', 'mithai-and-more', 'Chocolate Truffle Pastry', 'Layered chocolate sponge with ganache. Contains egg.', 129, false, false, 5),
  ('mm-6', 'mithai-and-more', 'Kesar Pista Kulfi', 'Dense, creamy kulfi on a stick.', 79, true, false, 6),
  ('mm-7', 'mithai-and-more', 'Brownie with Ice Cream', 'Walnut brownie with vanilla ice cream. Contains egg.', 159, false, false, 7);

alter table public.orders
  add column status text not null default 'placed'
    check (status in ('placed', 'preparing', 'ready', 'out_for_delivery', 'delivered', 'cancelled')),
  add constraint orders_restaurant_id_fkey foreign key (restaurant_id) references public.restaurants(id);

create index orders_status_created_at_idx on public.orders (status, created_at desc);
create index orders_restaurant_id_created_at_idx on public.orders (restaurant_id, created_at desc);

grant update on public.orders to authenticated;

create policy "Admins can update orders" on public.orders
for update to authenticated
using ((select public.has_role((select auth.uid()), 'admin')))
with check ((select public.has_role((select auth.uid()), 'admin')));

-- Totals for the admin dashboard. Runs as the caller, so row-level security decides what is counted.
create or replace function public.order_stats()
returns jsonb
language sql
stable
security invoker
set search_path = public
as $$
  select jsonb_build_object(
    'total', count(*),
    'today', count(*) filter (
      where created_at >= (date_trunc('day', now() at time zone 'Asia/Kolkata') at time zone 'Asia/Kolkata')
    ),
    'active', count(*) filter (where status in ('placed', 'preparing', 'ready', 'out_for_delivery')),
    'delivered', count(*) filter (where status = 'delivered'),
    'cancelled', count(*) filter (where status = 'cancelled'),
    'revenue', coalesce(sum(total) filter (where status = 'delivered'), 0)
  )
  from public.orders
$$;

revoke execute on function public.order_stats() from public, anon;
grant execute on function public.order_stats() to authenticated, service_role;
