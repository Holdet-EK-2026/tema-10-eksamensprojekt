-- Kilde: Endelig Prototype, Figma-side 1:5.
-- Eksempelpriser og koncertdatoer er beskyttet mod offentlig visning.
-- Seed til initialisering; eksisterende poster ændres ikke ved genkørsel.
-- Permanente menu-ID’er: behold UUID’en, selv når navn eller kategori ændres.
-- En reel konflikt på en anden unik nøgle skal afklares, ikke ignoreres.
begin;

insert into public.menu_categories (id, section, name, note, portion, sort_order, is_published)
values
  ('food-1', 'food', 'Småretter og supper', null, null, 1, true),
  ('food-2', 'food', 'Forretter og deleretter', null, null, 2, true),
  ('food-3', 'food', 'Salater', null, null, 3, true),
  ('food-4', 'food', 'Karryretter', null, null, 4, true),
  ('food-5', 'food', 'Klassiske hovedretter', null, null, 5, true),
  ('food-6', 'food', 'Nudler og ris', null, null, 6, true),
  ('food-7', 'food', 'Tilbehør', null, null, 7, true),
  ('food-8', 'food', 'Desserter', null, null, 8, true),
  ('drinks-1', 'drinks', 'Uden alkohol', null, null, 1, true),
  ('drinks-2', 'drinks', 'Med alkohol', null, null, 2, true),
  ('cocktails-1', 'cocktails', 'Cocktails kun hos Kinzo', 'Alle cocktails kan også bestilles i en alkoholfri udgave.', null, 1, false),
  ('cocktails-2', 'cocktails', 'Klassiske cocktails', 'Priserne er eksempler. Alle cocktails kan også bestilles i en alkoholfri udgave.', null, 2, false),
  ('cocktails-3', 'cocktails', 'Rom', 'Udvalg og priser er eksempler', '3 cl', 3, false),
  ('cocktails-4', 'cocktails', 'Whisky og bourbon', 'Udvalg og priser er eksempler', '3 cl', 4, false),
  ('cocktails-5', 'cocktails', 'Avec', 'Udvalg og priser er eksempler', '3 cl', 5, false),
  ('cocktails-6', 'cocktails', 'Varme drikke', 'Udvalg og priser er eksempler', null, 6, false),
  ('cocktails-7', 'cocktails', 'Sodavand og vand', 'Priserne er eksempler', null, 7, false),
  ('cocktails-8', 'cocktails', 'Juice og lemonade', 'Priserne er eksempler', null, 8, false)
on conflict (id) do nothing;

insert into public.menu_items (id, category_id, name, description, price_dkk, dietary_label, is_alcohol_free, sort_order, spice_level)
values
  ('49d2a0a3-dc9d-8fa2-0555-9a522b2f9a0a', 'food-1', 'Sprødt kyllingeskind', 'Nang Gai Tod Krob · Sprødt kyllingeskind vendt i sursød chilisauce.', 85, null, null, 1, null),
  ('b211577a-147a-9f62-e533-586ddec18d74', 'food-1', 'Thailandske betelbladswraps', 'Miang Kham · Ristet kokos, lime, ingefær, peanuts, skalotteløg og chili med karamelliseret palmesukkersirup.', 85, null, null, 2, 1),
  ('61ba8ea7-52cb-babc-9898-db0d077bea58', 'food-1', 'Saltstegte kyllingevinger', 'Gai Tod Kluea · Med sprøde makrutlimeblade og røget Nam Jim Jeaw.', 85, null, null, 3, 1),
  ('49bbae7b-203a-bb54-b5e8-ecbd4a36636e', 'food-1', 'Tom Yum Goong', 'Cremet, stærk og syrlig suppe med store rejer, kokosmælk, citrongræs, galanga, makrutlimeblade, chili og lime. Fås også med svampe.', 105, null, null, 4, 3),
  ('a5fe6a79-820c-dcde-026c-f70250bf499a', 'food-2', 'Kyllingesatay', 'Gai Satay · Grillede kyllingespyd med peanutsauce og syltet agurk.', 85, null, null, 1, null),
  ('3bf7d6f1-32b6-2a32-805c-a3ddacd99003', 'food-2', 'Sprøde wontons', 'Kiew Tod · Friterede wontons med kylling og rejer, tamarindsauce og knuste peanuts.', 85, null, null, 2, null),
  ('6fdff5be-1eed-9e35-bae8-1352e2d5b45e', 'food-2', 'Vegetariske forårsruller', 'Por Pia Tod · Sprøde hjemmelavede grøntsagsruller med sød chilisauce.', 85, 'V', null, 3, null),
  ('6826fbb9-cb95-df21-840b-6b17f5f00f0e', 'food-2', 'Friske sommerruller', 'Por Pia Sod · Rispapir med avocado, grøntsager og urter, serveret med peanutdip.', 85, 'V', null, 4, null),
  ('c0d5296e-79dd-8077-5d9a-700c4a4c68a6', 'food-3', 'Grøn papayasalat', 'Som Tam Thai · Grøn papaya, ristede peanuts, tomater, lange bønner og chili med lime-tamarinddressing.', 185, 'V', null, 1, 3),
  ('5c07902c-fef1-2c93-dee0-1eaf4dc1e929', 'food-4', 'Massaman-karry med oksekød', 'Massaman Neua · Langtidsbraiseret oksekød i kokoskarry med kardemomme, kanel og peanuts.', 195, null, null, 1, 1),
  ('62961446-b093-0a1b-575b-57248cc87976', 'food-4', 'Grøn karry med store rejer', 'Gaeng Keow Wan Goong · Kokosmælk, thailandsk basilikum, grøntsager og bambusskud.', 215, null, null, 2, 2),
  ('e6ed982b-0290-a47c-9fda-23efee0a8e96', 'food-4', 'Panang-karry med svinekød', 'Panang Moo · Mørt svinekød i cremet kokoskarry med makrutlimeblade.', 195, null, null, 3, 1),
  ('450fc9c6-0970-fe93-b35c-3da23a738093', 'food-5', 'Sprødt svinekød med hellig basilikum', 'Pad Kra Pao Moo Krob · Sprødt svinebryst stegt i wok med hvidløg og chili, toppet med spejlæg.', 195, null, null, 1, 2),
  ('31f0e1e4-1592-3783-ff1f-13cb8c305d35', 'food-5', 'Hakket oksekød med hellig basilikum', 'Pad Kra Pao Neua · Wokstegt oksekød med hvidløg og chili, toppet med spejlæg.', 195, null, null, 2, 2),
  ('71c466b7-a1c1-1079-5290-5817028b0f3e', 'food-5', 'Wokstegte asiatiske sæsongrøntsager', 'Phàt Phàk Ee-Chia Taam Rú-Duu-Kaan · Med hvidløg, rød chili og fermenteret sojabønnesauce.', 175, 'V', null, 3, 1),
  ('4e8201e8-9b3e-53d9-10fc-248c2c62d1d6', 'food-5', 'Sprødstegt fisk med thailandske urter', 'Pla Tup Tim Dang Tod Samunprai · Rød tilapia med sprødt citrongræs, makrutlimeblade, hvidløg, friske urter og sød chilidressing.', 375, null, null, 4, null),
  ('54c4a563-cbe9-d7f1-4955-dad6e027e562', 'food-5', 'Thai Grilled Crying Tiger Beef', 'Nuea Yang Suea Rong Hai · Grillet marineret oksespidsbryst med stærk, syrlig dip og klæberis.', 235, null, null, 5, 2),
  ('129dea44-6ae8-cd6c-6087-915b618256fb', 'food-6', 'Kinzos stegte signaturris', 'Khao Pad Kinzo · Stegte ris med and, ananas, cashewnødder, æg og thailandske krydderier.', 185, null, null, 1, null),
  ('4e23b693-f937-0f2f-7d53-06191ca6904a', 'food-6', 'Pad Thai med store rejer', 'Pad Thai Goong · Risnudler med rejer, æg, bønnespirer, peanuts og tamarindsauce.', 215, null, null, 2, null),
  ('f1f8cd19-9665-b89e-dcef-a3e1be868593', 'food-6', 'Brede risnudler med kylling eller svinekød', 'Pad See Ew · Wokstegte risnudler med grønne grøntsager, æg og sød, mørk soja.', 185, null, null, 3, null),
  ('c6c0617b-7f2e-8488-ba32-5ce90c6daa67', 'food-7', 'Jasmin- og riceberryris', 'Khao Kinzo', 35, null, null, 1, null),
  ('474f4c03-3879-c623-01db-6ae03bb1b2fe', 'food-7', 'Thailandske klæberis', 'Khao Niew', 40, null, null, 2, null),
  ('5c630513-e038-7242-f4dc-518cb39964a1', 'food-7', 'Thailandsk seafoodsauce', 'Nam Jim Talay', 25, null, null, 3, 2),
  ('3071cc42-9588-9ea9-0a79-86faa5af4c31', 'food-7', 'Fiskesauce med chili', 'Prik Nam Pla', 25, null, null, 4, 2),
  ('72be3bf4-36cc-e84d-99de-8e305c26b8ae', 'food-7', 'Nordøstthailandsk dip', 'Nam Jim Jeaw', 25, null, null, 5, 2),
  ('ff504847-91d4-2e4d-fa41-fdf34f224f24', 'food-7', 'Frisk rød chili', 'På forespørgsel.', 0, null, null, 6, 3),
  ('73dd4264-723c-b5b6-2681-bfc3ae2b905d', 'food-8', 'Klæberis med mango', 'Khao Niew Mamuang · Søde kokosris med moden mango, kokoscreme og sprøde mungbønner.', 95, null, null, 1, null),
  ('4862c4cf-e6ee-4f20-5a4d-a6e2cca582e7', 'food-8', 'Sprødstegt banan med vaniljeis', 'Kluay Tod with Ice Cream · Gylden, sprød banan serveret varm med vaniljeis.', 95, null, null, 2, null)
on conflict (id) do nothing;

insert into public.menu_items (id, category_id, name, description, price_dkk, dietary_label, is_alcohol_free, sort_order)
values
  ('15724195-c879-7bc7-8691-5e28966697a3', 'drinks-1', 'Coca-Cola', null, 35, null, true, 1),
  ('92428806-2fd7-ab6f-de0b-461c0ded35d1', 'drinks-1', 'Coca-Cola Zero', null, 35, null, true, 2),
  ('e2da8edf-5814-49ae-22d7-56cc4833bba8', 'drinks-1', 'Fanta Orange', null, 35, null, true, 3),
  ('f691aca9-3d81-b021-fcfe-835939f26a71', 'drinks-1', 'Sprite', null, 35, null, true, 4),
  ('8995f424-85a1-af4c-cc01-31a3c4829757', 'drinks-1', 'Thai Iced Tea', null, 55, null, true, 5),
  ('e2dcc555-7f37-bd8e-3c48-b728dcb232f7', 'drinks-1', 'Danskvand', null, 30, null, true, 6),
  ('e0287e79-6dfc-0f9e-0445-f1415e41c174', 'drinks-2', 'Singha', null, 55, null, false, 1),
  ('e8df2bb6-ea65-ac0c-e0e2-d928f5947e4e', 'drinks-2', 'Chang', null, 55, null, false, 2),
  ('613ddc88-7768-bf50-2635-3f8ee573ae95', 'drinks-2', 'Hvidvin (glas)', null, 75, null, false, 3),
  ('a9f8f304-2dbf-432c-c076-c85f85c387ae', 'drinks-2', 'Rødvin (glas)', null, 75, null, false, 4),
  ('35fce507-20b7-66bc-e74b-4999888d9c1a', 'cocktails-1', 'Lychee Martini', 'Litchi og lime. Let og frisk.', 105, null, null, 1),
  ('e2715c08-354e-a1bf-aa8d-9ef4be40306a', 'cocktails-1', 'Thai Basil Smash', 'Frisk thaibasilikum · Vodka · Lime', 95, null, null, 2),
  ('7beb2cb5-c476-ebab-e664-3988129d4e7c', 'cocktails-1', 'Bangkok Sunset', 'Mørk rom · Passionsfrugt · Lime', 110, null, null, 3),
  ('5bd2b4f6-18d0-6124-d4b0-be1b75fa5326', 'cocktails-1', 'Tamarind Margarita', 'Blanco tequila · Tamarind · Lime', 115, null, null, 4),
  ('2b7a4f65-97fa-756a-7d78-9a4e73b2ffa4', 'cocktails-1', 'Coconut Pandan', 'Hvid rom · Kokosmælk · Pandansirup', 115, null, null, 5),
  ('defdff3c-ff5e-f7b3-42ab-9733eb41ef59', 'cocktails-1', 'Mango Twist', 'Bombay Sapphire Gin · Mango · Citron · Lemon soda', 100, null, null, 6),
  ('0e3d17ec-ad57-5b0d-a396-0cd4057c02c8', 'cocktails-1', 'Ginger Orchid', 'Gin · Hyldeblomstlikør · Ginger beer', 110, null, null, 7),
  ('1322e59c-a5b6-ff0b-3791-e163f1852d71', 'cocktails-1', 'Thai Tea Martini', 'Vodka · Thailandsk sort te · Kondenseret mælk', 110, null, null, 8),
  ('e419f46e-ef6a-f30c-a921-8033f3d89d00', 'cocktails-1', 'Chili Pineapple', 'Blanco tequila · Ananasjuice · Chilisirup', 115, null, null, 9),
  ('898edf23-1dc1-e938-fd16-e13422b22823', 'cocktails-1', 'Lemongrass Fizz', 'Citrongræssirup · Lime · Danskvand', 75, null, true, 10),
  ('5e78c683-20e5-a450-4b46-a9324d7495e6', 'cocktails-2', 'Daiquiri', 'Hvid rom · Lime · Sukkersirup', 98, null, null, 1),
  ('375a5d44-582f-8eaf-aa9e-47a2fa2101f6', 'cocktails-2', 'Mojito', 'Hvid rom · Lime · Mynte · Danskvand', 105, null, null, 2),
  ('1e27abe0-bc50-e626-7a13-0ec2817a5faa', 'cocktails-2', 'Moscow Mule', 'Vodka · Lime · Ginger beer', 110, null, null, 3),
  ('e353d5f1-3b0f-5a20-6d92-fd8370beafa7', 'cocktails-2', 'Whiskey Sour', 'Bourbon · Citron · Sukkersirup · Æggehvide', 115, null, null, 4),
  ('6c6ae01c-d1e8-664b-498a-ec95dd8b30d2', 'cocktails-2', 'Cosmopolitan', 'Vodka · Appelsinlikør · Tranebær · Lime', 112, null, null, 5),
  ('01c6f5e8-de65-d145-254e-91ac25191a35', 'cocktails-2', 'French 75', 'Gin · Citron · Sukkersirup · Mousserende vin', 120, null, null, 6),
  ('9dc988c2-bea3-2b59-ac82-b668e6bc6201', 'cocktails-2', 'Cuba Libre', 'Lys rom · Cola · Lime', 95, null, null, 7),
  ('011fa23d-7660-ec47-4bcc-981faedc07dc', 'cocktails-2', 'Gimlet', 'Gin · Lime · Sukkersirup', 100, null, null, 8),
  ('f56653a7-c2a4-4306-32a4-2e47d9973c84', 'cocktails-2', 'Bramble', 'Gin · Citron · Brombærlikør · Sukkersirup', 102, null, null, 9),
  ('919167f6-4a5c-21dd-43d9-60ba6a89111a', 'cocktails-2', 'Piña Colada', 'Rom · Ananas · Kokoscreme', 108, null, null, 10),
  ('a6253f28-f043-ef9f-ee17-e6cdb77f4b9e', 'cocktails-2', 'Boulevardier', 'Bourbon · Campari · Sød rød vermouth', 118, null, null, 11),
  ('ee913e9b-afa1-9461-65f5-4f43be6cb605', 'cocktails-2', 'Mai Tai', 'Rom · Appelsinlikør · Lime · Mandelsirup', 125, null, null, 12),
  ('89f68f47-c34f-f7b1-3d44-8eea4402fd2f', 'cocktails-3', 'Havana Club 7 Años', null, 70, null, false, 1),
  ('3ecf88d9-5b7f-a132-68a4-5dbfecb49454', 'cocktails-3', 'Appleton Estate 8 Year Reserve', null, 80, null, false, 2),
  ('001d3801-faf8-10a1-faf4-48f15621551e', 'cocktails-3', 'Diplomático Reserva Exclusiva', null, 90, null, false, 3),
  ('0dc0f138-e59b-5d0b-b863-a35e830b13cb', 'cocktails-3', 'Ron Zacapa 23', null, 105, null, false, 4),
  ('a8ecf2d9-c5d9-47d3-8a37-e1e245f1fb2f', 'cocktails-4', 'Maker’s Mark', null, 70, null, false, 1),
  ('40519e4e-0ab6-159f-8400-d6ca3549285f', 'cocktails-4', 'Bulleit Bourbon', null, 75, null, false, 2),
  ('e4542d2c-5e64-97d3-4b48-a18c1e0656bf', 'cocktails-4', 'Monkey Shoulder', null, 80, null, false, 3),
  ('c2320630-6887-417e-788f-6958025e8cf2', 'cocktails-4', 'Glenfiddich 12 Year Old', null, 95, null, false, 4),
  ('5dc13467-98f4-1639-41a0-e3535682108e', 'cocktails-5', 'Disaronno Originale', null, 55, null, false, 1),
  ('0a80cf20-7519-9fa2-e2cd-48f5bf108b64', 'cocktails-5', 'Baileys Original Irish Cream', null, 60, null, false, 2),
  ('e1f1db1d-bb8e-12d0-7821-d0e0294f89b3', 'cocktails-5', 'Rémy Martin VSOP', null, 95, null, false, 3),
  ('a8bf79b1-041c-fdd4-f2b0-2f069fcbbddd', 'cocktails-5', 'Hennessy XO', null, 165, null, false, 4),
  ('15fb006e-f7d0-ecc2-d3ae-edb58a6a8ae2', 'cocktails-6', 'Espresso', null, 30, null, null, 1),
  ('a4ebc7ad-d50d-db53-b6bd-f144a44dfdd1', 'cocktails-6', 'Kaffe', null, 35, null, null, 2),
  ('9120e64b-2605-3351-5cec-c0dbaee17bc1', 'cocktails-6', 'Jasminte', null, 40, null, null, 3),
  ('41457b56-c5ea-20c9-8765-44ee84386421', 'cocktails-6', 'Irish Coffee · Jameson', null, 90, null, null, 4),
  ('a0e4192d-3eb5-3e5c-2115-3d0725418d07', 'cocktails-7', 'Coca-Cola', null, 35, null, true, 1),
  ('3665c8c5-eb47-d533-6e53-89fb66bc2905', 'cocktails-7', 'Coca-Cola Zero', null, 35, null, true, 2),
  ('37f6ccbc-a01d-d778-275c-7cc6dccce85b', 'cocktails-7', 'Sprite', null, 35, null, true, 3),
  ('c673c2ef-d882-70c3-5bef-b44926fad48e', 'cocktails-7', 'Danskvand med lime', null, 38, null, true, 4),
  ('0cabf8b6-3532-6f2f-4902-1f31656130fc', 'cocktails-8', 'Appelsinjuice', null, 40, null, true, 1),
  ('5072cd29-c70f-5d82-e9fb-0fa0e1379c2d', 'cocktails-8', 'Æblejuice', null, 40, null, true, 2),
  ('0b4a6fcd-7d18-93a4-7c28-a85bda3abb45', 'cocktails-8', 'Mangojuice', null, 45, null, true, 3),
  ('a09f4b27-9c4d-4c22-ab2d-05e44915f8eb', 'cocktails-8', 'Limelemonade', null, 48, null, true, 4)
on conflict (id) do nothing;

insert into public.restaurant_info (id, name, address, phone, email, kitchen_closes_at, transport, booking_url, takeaway_url, instagram_url, tiktok_url)
values
  (true, 'Kinzo', '8-Tallet · Richard Mortensens Vej 81A
2300 København S', '+45 60 79 53 81', 'info@kinzo.dk', '21:00', 'Kort gåtur fra Vestamager Metro. Der er gadeparkering i området og p-hus på Richard Mortensens Vej 84.', 'https://booking.quickorder.io/book/2edd38b5-d82d-4437-96b6-31bb56a96d02', 'https://order.weorder.com/restaurant/25435', 'https://www.instagram.com/kinzo.copenhagen', 'https://www.tiktok.com/@kinzo.copenhagen')
on conflict (id) do nothing;

insert into public.opening_hours (weekday, opens_at, closes_at)
values
  (1, null, null),
  (2, '16:30', '21:30'),
  (3, '16:30', '21:30'),
  (4, '16:30', '21:30'),
  (5, '16:30', '22:00'),
  (6, '11:30', '22:00'),
  (7, '11:30', '21:30')
on conflict (weekday) do nothing;

insert into public.events (id, title, detail_title, description, details, practical_info, schedule_label, event_date, image_path, booking_url, is_published)
values
  ('julefest', 'Julefest med Fenjiu', 'Julefest hos Kinzo', null, null, 'Du kan komme til drinks og dans uden middagsreservation.', null, '2026-12-18', 'assets/images/kinzo/signaturcocktail.webp', 'https://booking.quickorder.io/book/2edd38b5-d82d-4437-96b6-31bb56a96d02', true),
  ('thai-brunch', 'Thai Brunch', 'Thai-brunch', 'Weekendbrunch med thailandske smage.', 'Kinzo serverer brunch med thailandske smage i weekenden.', 'Spørg om den aktuelle brunchmenu, pris og serveringstid.', 'WEEKEND', null, 'assets/images/kinzo/thai-brunch.webp', 'mailto:info@kinzo.dk?subject=Thai-brunch%20hos%20Kinzo', true),
  ('fenjiu-smagning', 'Fenjiu-smagning', 'Fenjiu-smagning', 'Guidet smagning af forskellige Fenjiu-varianter med mad til.', 'En guidet smagning i den kinesiske spiritus Fenjiu med mad til. Oplevelsen arrangeres for små grupper efter aftale.', 'Kontakt Kinzo om en smagning til din gruppe.', 'EFTER AFTALE', null, 'assets/images/kinzo/fenjiu-smagning.webp', 'mailto:info@kinzo.dk?subject=Fenjiu-smagning%20hos%20Kinzo', true),
  ('cocktailaften', 'Cocktailaften', 'Cocktailaften', 'Livebartending og et udvalg af eksperimenterende cocktails.', 'Oplev livebartending og et udvalg af eksperimenterende cocktails på Kinzos cocktailaften.', 'Spørg Kinzo om næste cocktailaften.', 'I BAREN', null, 'assets/images/kinzo/cocktailaften.webp', 'mailto:info@kinzo.dk?subject=Cocktailaften%20hos%20Kinzo', true)
on conflict (id) do nothing;

insert into public.special_menus (id, event_id, name, description, price_dkk, price_note, allergen_note, is_published)
values
  ('koncertmenu', null, 'Koncertmenu', 'To retter efter køkkenets valg – en forret og en hovedret. Menuen serveres på udvalgte koncertdage.', 275, 'Pr. person · På udvalgte koncertdage', 'Indeholder fisk', true),
  ('smagemenu', null, 'Smagemenu', 'Otte serveringer udvalgt af kokken, fra småretter og karry til klassiske hovedretter og dessert.', 375, 'Pr. person · minimum to personer', null, true),
  ('julemenu', 'julefest', 'Julemenu', null, 375, 'Pr. person · inkl. én cocktail', null, true)
on conflict (id) do nothing;

insert into public.special_menu_courses (menu_id, variant, sort_order, name, description)
values
  ('koncertmenu', '', 1, 'Forret', 'En forret efter køkkenets valg.'),
  ('koncertmenu', '', 2, 'Hovedret', 'En hovedret efter køkkenets valg.'),
  ('julemenu', 'Klassisk', 1, 'Forretter', 'Forårsruller, kyllingevinger og papayasalat.'),
  ('julemenu', 'Klassisk', 2, 'Hovedret', 'Crying Tiger Beef eller seafoodfad.'),
  ('julemenu', 'Klassisk', 3, 'Dessert', 'Stegt banan med is.'),
  ('julemenu', 'Vegetarisk', 1, 'Forretter', 'Sprøde vegetariske wontons, forårsruller og papayasalat.'),
  ('julemenu', 'Vegetarisk', 2, 'Hovedret', 'Wok med asiatiske svampe.'),
  ('julemenu', 'Vegetarisk', 3, 'Dessert', 'Stegt banan med is.')
on conflict (menu_id,variant,sort_order) do nothing;

insert into public.concert_dates (menu_id, concert_date, is_example)
values
  ('koncertmenu', '2026-12-04', true),
  ('koncertmenu', '2026-12-10', true),
  ('koncertmenu', '2026-12-16', true),
  ('koncertmenu', '2026-12-20', true),
  ('koncertmenu', '2026-12-29', true)
on conflict (menu_id,concert_date) do nothing;

insert into public.event_programs (event_id, sort_order, title, description, starts_at, ends_at, menu_id)
values
  ('julefest', 1, 'Jule-happy hour', 'To udvalgte cocktails til prisen for én. Kom forbi og start julefesten med venner eller kolleger.', (timestamp '2026-12-18 15:30' at time zone 'Europe/Copenhagen'), (timestamp '2026-12-18 17:30' at time zone 'Europe/Copenhagen'), null),
  ('julefest', 2, 'Thai-smagemiddag', null, (timestamp '2026-12-18 17:30' at time zone 'Europe/Copenhagen'), (timestamp '2026-12-18 20:30' at time zone 'Europe/Copenhagen'), 'julemenu'),
  ('julefest', 3, 'DJ-aften med Fenjiu', null, (timestamp '2026-12-18 20:30' at time zone 'Europe/Copenhagen'), (timestamp '2026-12-19 02:00' at time zone 'Europe/Copenhagen'), null)
on conflict (event_id,sort_order) do nothing;
commit;
