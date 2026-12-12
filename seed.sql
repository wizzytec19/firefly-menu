-- Firefly Café full menu. Run once in the Supabase SQL editor, AFTER schema.sql.
-- WARNING: first two lines clear existing categories/items (removes the sample rows). Don't re-run after editing in the dashboard.
alter table menu_categories add column if not exists note text;
delete from menu_items; delete from menu_categories;
insert into menu_categories(name,slug,display_order)
select n,trim(both '-' from lower(regexp_replace(n,'[^A-Za-z0-9]+','-','g'))),k from unnest(array['Breakfast','Desserts','Appetizers','Peppered Corner','Soups','Salad','Italian Pasta','Main Course','Side Dishes','Special Side Dishes','Pizzas','Burgers & Wraps','Signature Platters','Grill Corner','Cocktails','Mocktails','Smoothies','Milkshakes','Mixers','Fresh Juice','Shots','Whiskeys','Champagne','Cognac','Tequila','Vodka','Wines','Smoker Corner','Tea','Coffee']) with ordinality t(n,k);
update menu_categories set note='All served with bread roll' where name='Soups';
update menu_categories set note='All served with your choice of sides' where name='Main Course';
update menu_categories set note='All served with choice of fries and coleslaw' where name='Grill Corner';
insert into menu_items(category_id,name,description,price,display_order,is_featured)
select c.id,v.n,v.d,v.p,row_number() over(partition by v.k order by v.rn),v.n in ('Firefly Special Breakfast','Parfait','Spring Rolls','Shrimp Avocado Salad','Spaghetti Al Bolognese','Penne Arrabbiata','Chicken Escalope','Seafood Rice','Firefly Signature Burger','Chicken Platter','Adios Motherfucker','Arabian Tea')
from (select row_number() over() rn,* from (values
(1,'English Breakfast','Sausage, Poached eggs, Toast bread, Baked beans, Cup of tea or Glass of fresh juice',13000),
(1,'American Breakfast','Omelette, Waffles, Baked beans, Sausage, Bacon, Grilled tomatoes, Cup of tea or Glass of fresh juice',13000),
(1,'Firefly Special Breakfast','Pancakes, Omelette, Baked beans, Grilled tomatoes, Cup of tea or Glass of juice',12000),
(1,'Mama''s Morning Special',null,10000),(1,'Street Morning Combo',null,9000),
(2,'Parfait',null,10000),(2,'Cake Slice',null,5000),
(3,'Spring Rolls',null,6000),(3,'Samosa',null,7500),(3,'Crispy Crabs',null,12000),(3,'BBQ Chicken Wings',null,12000),(3,'Buffalo Wings',null,13000),(3,'Calamari Rings',null,13000),(3,'Shrimp Tempura',null,20000),
(4,'Peppered Wings',null,11000),(4,'Peppered Snail',null,15000),(4,'Peppered Goat Meat',null,14000),(4,'Peppered Chicken',null,11000),(4,'Peppered Gizzard',null,12000),(4,'Peppered Turkey',null,10000),(4,'Small Peppered Turkey',null,7000),(4,'Peppered Beef',null,10000),
(5,'Creamy Sweet Potato Soup',null,13000),(5,'Continental Spring Soup',null,12000),(5,'Chicken Pepper Soup',null,10000),(5,'Goat Meat Pepper Soup',null,15000),
(6,'Chicken Caesar Salad',null,14000),(6,'Shrimp Avocado Salad',null,19000),(6,'Russian Salad',null,12000),
(7,'Pasta De Mare','Seafood',20000),(7,'Spaghetti Al Bolognese',null,15000),(7,'Pollo Alfredo','Chicken',17000),(7,'Penne Arrabbiata',null,13000),
(8,'Norwegian Salmon Fillet',null,42000),(8,'Rib Eye Steak',null,45000),(8,'T-Bone Steak',null,40000),(8,'Lamb Chops',null,42000),(8,'BBQ Prawns',null,25000),(8,'Amigo Fajitas',null,20000),(8,'Chicken Escalope',null,20000),(8,'Tomahawk Steak',null,150000),
(9,'Coconut Rice',null,5500),(9,'Jollof Rice',null,3500),(9,'Fried Rice',null,4000),(9,'Mashed Potatoes',null,5000),(9,'French Fries',null,4000),(9,'Fried Yam',null,3500),(9,'Fried Plantain',null,3500),(9,'White Rice',null,3000),
(10,'Chinese Fried Rice',null,10000),(10,'Special Caribbean Rice',null,9000),(10,'Seafood Rice',null,20000),(10,'Riz D''Anana',null,25000),(10,'Special Asun Rice',null,18000),
(11,'Pizza Di Mare','Seafood',18000),(11,'Margherita Pizza',null,13000),(11,'Pepperoni Pizza',null,15000),(11,'Al Pollo Pizza','Chicken',15000),
(12,'Firefly Signature Burger',null,17000),(12,'Crispy Chicken Burger',null,13500),(12,'Tacos',null,14000),(12,'Chicken Shawarma',null,7000),(12,'Beef Shawarma',null,6500),
(13,'Chicken Platter','Buffalo wings, Peppered gizzard, Peppered chicken, Sausage, French fries, Grilled veggies, Jollof rice, Yam, Plantain, Coleslaw',55000),
(13,'Seafood Platter','Prawns, Peppered snail, Crab, Calamari, French fries, Croaker fish, Jollof rice, Plantain, Samosa',110000),
(13,'Firefly Platter','Peppered Chicken, Goat meat, Turkey, Wings, Snail, Fries, Spring roll, Rice, Corn dog.',100000),
(14,'Croaker Fish',null,26000),(14,'Whole Grilled Chicken',null,23000),(14,'Half Grilled Chicken',null,13000),(14,'Prawn Shish Kebab',null,23000),(14,'Chicken Shish Kebab',null,18000),(14,'Pork Shish Kebab',null,19000),(14,'Suya Bite',null,10000),
(15,'Margarita','Salt, Tequila, Triple sec, Lime juice',7500),
(15,'Sex on the Beach','Vodka, Orange juice, Grenadine, Schnapps, Cranberry juice',7500),
(15,'Long Island','Vodka, Tequila, Gin, Rum, Cointreau, Lime juice, Coke',9000),
(15,'Adios Motherfucker','Vodka, Rum, Gin, Blue curacao, Triple sec, 7up',9000),
(15,'Pina Colada','Vodka, Coconut cream, Coconut milk, Pineapple juice, Fresh pineapple',8000),
(15,'Cosmopolitan','Vodka, Cranberry juice, Lemon juice',7500),
(15,'Strawberry Margarita','Salt, Tequila, Triple sec, Lime juice, Strawberry flavour',8000),
(15,'Baileys Russian','Baileys, Vodka, Liquid milk, Kahlua liquor',8000),
(15,'White Russian','Vodka, Liquid milk, Kahlua liquor',7500),
(15,'Long Beach','Vodka, Gin, Rum, Grenadine, Lemon juice, Orange juice',8000),
(15,'Tequila Sunrise','Tequila, Grenadine, Orange juice',8000),
(15,'Firefly Signature Cocktail',null,10000),
(16,'Chapman','Fanta, Sprite, Grenadine, Orange juice, Ribena, Bitters',6000),
(16,'Virgin Colada','Pineapple juice, Coconut cream, Coconut milk',6500),
(16,'Sunrise','Orange juice, Grenadine, Orange slice',5000),
(16,'Pineapple Cobbler','Fresh pineapple, Strawberry syrup, Simple syrup, Lime, Pineapple juice',6000),
(17,'Banana Boat','Banana, Peak milk, Yoghurt, Powdered milk, Sugar',7000),
(17,'Tropical Sunset','Banana, Pineapple, Watermelon, Orange juice, Grenadine',5500),
(17,'Paradise Nectar','Banana, Pineapple, Watermelon, Orange juice, Grenadine, Condensed milk, Liquid milk',6500),
(18,'Vanilla Milkshake','Vanilla ice cream, Vanilla syrup, Milk, Whipped cream',6000),
(18,'Strawberry Milkshake','Strawberry syrup, Strawberry ice cream, Milk',6000),
(18,'Chocolate Milkshake','Chocolate syrup, Chocolate ice cream, Milk',6500),
(19,'Can Coke',null,1500),(19,'Can Sprite',null,1500),(19,'Can Heineken',null,2000),(19,'Can Budweiser',null,2000),(19,'Bottle Water',null,1000),(19,'Can Star',null,2000),
(20,'Watermelon',null,9000),(20,'Pineapple',null,10000),
(21,'Whiskey Shot',null,3500),(21,'Jameson Black Shot',null,5000),(21,'Tequila Shot',null,3000),(21,'Vodka Shot',null,2500),(21,'Rum Shot',null,3000),
(22,'Jameson Green',null,45000),(22,'Jameson Stout Edition',null,55000),(22,'Jameson Black Barrel',null,70000),(22,'Monkey Shoulder',null,85000),(22,'Glenmorangie 10 Years',null,100000),(22,'Glenmorangie 12 Years',null,110000),(22,'Glenmorangie 18 Years',null,230000),(22,'Glenfiddich 12 Years',null,120000),(22,'Glenfiddich 15 Years',null,150000),(22,'Glenfiddich 18 Years',null,230000),(22,'Glenfiddich 21 Years',null,600000),(22,'Green Label',null,200000),(22,'Famous Grouse',null,30000),
(23,'Martini Rose',null,30000),(23,'Belaire Black',null,110000),(23,'Moet & Chandon Brut',null,160000),(23,'Moet & Chandon Rose',null,200000),(23,'Veuve Clicquot',null,180000),
(24,'Black Mustang',null,60000),(24,'Martell VS',null,100000),(24,'Martell Blue Swift',null,150000),(24,'Hennessy VS',null,110000),(24,'Hennessy VSOP',null,160000),(24,'Remy Martin VSOP',null,150000),(24,'Remy Martin 1738',null,160000),
(25,'Olmeca Silver',null,50000),(25,'Casamigos White',null,250000),(25,'Casamigos Gold',null,250000),(25,'Don Julio 1942',null,500000),
(26,'Absolut Vodka',null,50000),
(27,'Agor Sweet Red',null,20000),(27,'Copper and Thief',null,80000),(27,'Escudo Rojo',null,40000),(27,'Nederburg',null,40000),(27,'Silk and Spice',null,30000),(27,'Lamonthe Parrot',null,20000),(27,'Sweet Lips Red',null,20000),(27,'Sweet Lips Rose',null,20000),(27,'Sweet Lips White',null,20000),(27,'Grand Hill',null,20000),(27,'Bamoc',null,15000),(27,'Millium Wine Red',null,25000),(27,'Millium Wine White',null,25000),
(28,'Shisha',null,10000),
(29,'Arabian Tea',null,8000),
(30,'Espresso',null,3500),(30,'Cappuccino',null,6000)
) x(k,n,d,p)) v join menu_categories c on c.display_order=v.k;
