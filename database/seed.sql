-- =========================================================
-- seed.sql — fills the dishes table with the real ZERNO menu   (Kairat)
-- Run AFTER schema.sql:  psql -d zerno -f database/seed.sql
-- 12 real dishes; id and created_at are filled by the database.
-- =========================================================

INSERT INTO dishes (name, category, price, image, description, details, weight, tag) VALUES
  ('Tandyr Samsa', 'starters', 900, 'images/samsa.jpg', 'Puff pastry with lamb and onion, baked in a clay oven.', 'Our samsa is baked on the hot walls of a real clay tandyr. Thin layers of hand-rolled pastry, juicy chopped lamb, onion, cumin and black pepper. Best with a cup of green tea.', '180 g', ''),
  ('Zerno Salad', 'starters', 2100, 'images/salad-green.jpg', 'Fresh greens, red onion, walnuts and pomegranate dressing.', 'Our signature salad: crisp lettuce, rocket, red onion, roasted walnuts and toasted grains with a sweet-and-sour pomegranate dressing. Light, fresh and vegetarian.', '250 g', ''),
  ('Chicken Bowl', 'starters', 2400, 'images/salad-bowl.jpg', 'Grilled chicken, egg, tomatoes, corn, cucumber and red cabbage.', 'Warm grilled chicken breast on a bed of fresh vegetables with a boiled egg and our light yoghurt-herb sauce. A full meal in one bowl.', '320 g', 'New'),
  ('Tashkent Plov', 'mains', 3200, 'images/plov.jpg', 'Rice, lamb, yellow carrots, chickpeas, raisins and quail egg.', 'Cooked every morning in a big cast-iron kazan over fire. Devzira rice, tender lamb, sweet yellow carrots, chickpeas and raisins, served with a quail egg and fresh salad.', '400 g', 'Hit'),
  ('Fried Lagman', 'mains', 2900, 'images/lagman.jpg', 'Hand-pulled noodles fried with beef, peppers and tomatoes.', 'Our cook pulls the noodles by hand right before frying. Wok-fried with beef, bell peppers, tomatoes, garlic and a little chili.', '380 g', ''),
  ('Kazan Kebab', 'mains', 3600, 'images/dishes.jpg', 'Beef and potatoes slow-cooked in a kazan with herbs and garlic.', 'Pieces of beef and golden potatoes slowly cooked in a kazan with onion, garlic and fresh herbs until everything is soft and full of flavour.', '450 g', ''),
  ('Lamb Shashlik', 'grill', 2800, 'images/shashlik.jpg', 'Juicy lamb pieces marinated overnight, with onion and bread.', 'Lamb marinated overnight with onion and spices, then grilled on charcoal. Served with pickled onion, fresh bread and tomato sauce.', '250 g', 'Hit'),
  ('Beef Steak', 'grill', 5900, 'images/steak.jpg', 'Ribeye steak grilled to your taste, served with grilled vegetables.', 'A thick ribeye steak grilled over charcoal exactly the way you like it. Served with grilled vegetables and our green herb sauce.', '300 g', ''),
  ('Lamb Ribs', 'grill', 4300, 'images/ribs.jpg', 'Tender lamb ribs with fresh tomatoes and homemade sauce.', 'Lamb ribs slowly grilled until the meat comes off the bone. Served with fresh tomatoes, herbs and our homemade sauce.', '400 g', ''),
  ('Silk Road Feast', 'grill', 14500, 'images/feast.jpg', 'A big grill plate for 4 friends: lamb, beef, chicken and sides.', 'The best way to try everything: lamb and beef shashlik, chicken wings, lamb ribs, grilled vegetables, fresh bread and three sauces. Enough for 4 people.', '1.8 kg', 'New'),
  ('Homemade Lemonade', 'drinks', 1900, 'images/lemonade.jpg', 'Fresh lemons, mint and a little honey. 1 litre jug.', 'We make it every day from fresh lemons, mint leaves and a little honey. Cold, sour-sweet and perfect after the grill.', '1 L', ''),
  ('Navat Tea with Spices', 'drinks', 1200, 'images/tea.jpg', 'Black tea with cinnamon, cardamom and navat crystal sugar.', 'A full teapot of black tea brewed with cinnamon, cardamom and cloves, served with navat — the traditional crystal sugar of Central Asia.', 'Teapot', '');
