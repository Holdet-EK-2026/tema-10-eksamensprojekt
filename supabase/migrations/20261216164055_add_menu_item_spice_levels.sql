alter table public.menu_items
  add column spice_level smallint constraint menu_items_spice_level_check check (spice_level between 1 and 3);
comment on column public.menu_items.spice_level is 'Chili level: 1 mild, 2 medium, 3 strong; NULL means not specified.';
update public.menu_items m
set spice_level = v.spice_level
from (values
    ('food-1', 'Tom Yum Goong', 3),
    ('food-1', 'Thailandske betelbladswraps', 1),
    ('food-1', 'Saltstegte kyllingevinger', 1),
    ('food-3', 'Grøn papayasalat', 3),
    ('food-4', 'Grøn karry med store rejer', 2),
    ('food-4', 'Panang-karry med svinekød', 1),
    ('food-4', 'Massaman-karry med oksekød', 1),
    ('food-5', 'Sprødt svinekød med hellig basilikum', 2),
    ('food-5', 'Hakket oksekød med hellig basilikum', 2),
    ('food-5', 'Wokstegte asiatiske sæsongrøntsager', 1),
    ('food-5', 'Thai Grilled Crying Tiger Beef', 2),
    ('food-7', 'Thailandsk seafoodsauce', 2),
    ('food-7', 'Fiskesauce med chili', 2),
    ('food-7', 'Nordøstthailandsk dip', 2),
    ('food-7', 'Frisk rød chili', 3)
) as v(category_id, name, spice_level)
where m.category_id = v.category_id and m.name = v.name;
