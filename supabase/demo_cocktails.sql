-- PostgreSQL (Supabase). Run in the Kinzo project’s SQL Editor as the project owner.
-- Read-only preview of unpublished cocktail prototype data and example prices.
select
  'Prototype · udvalg og priser er eksempler' as status,
  category.name as category,
  item.name,
  item.description,
  item.price_dkk as example_price_dkk,
  item.is_alcohol_free
from public.menu_categories category
join public.menu_items item on item.category_id = category.id
where category.section = 'cocktails' and not category.is_published
order by category.sort_order, item.sort_order;
