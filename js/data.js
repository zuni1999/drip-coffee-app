/* What Drip sells. Names, prices and pictures are the ones in the design. */
window.CATALOG = (() => {
  const hot = 'hot', iced = 'iced', bake = 'bakery', C = {};
  const add = (name, img, price, kind, desc, note) => { C[name] = { name, img, price, kind, desc, note }; };
  add('Spanish Latte', 'd1c3380b', 850, iced, 'Espresso and sweetened milk over ice.', 'Iced, regular, less sweet');
  add('Iced Latte', 'd1c3380b', 699, iced, 'Espresso and cold milk, no syrup.', 'Iced, regular, no sugar');
  add('Cappuccino', 'a548e27b', 699, hot, 'Espresso under a deep cap of milk foam.', 'Hot, regular');
  add('Americano', '6daa4d9a', 599, iced, 'Espresso and cold water over ice.', 'Iced, regular');
  add('Flat White', 'e987ddf2', 780, hot, 'Espresso with silky steamed milk.', 'Hot, regular');
  add('Mocha Latte', 'e46f051b', 899, iced, 'Espresso, chocolate and cold milk.', 'Iced, regular');
  add('Espresso', '5caa3151', 499, hot, 'Short, strong and straight.', 'Hot, single');
  add('Cortado', 'edb348f5', 699, hot, 'Equal parts espresso and warm milk.', 'Hot, regular');
  add('Tiramisu Latte', 'd1c3380b', 850, iced, 'Espresso, cocoa and mascarpone cream.', 'Iced, regular');
  add('Matcha Latte', '09f51e9e', 920, iced, 'Earthy, hot or cold', 'Iced, regular');
  add('Strawberry Matcha', 'c15abb12', 1100, iced, 'Strawberry, milk, then matcha', 'Iced, regular');
  add('Pistachio Matcha', 'a19ce815', 1100, iced, 'Topped with crushed pistachio', 'Iced, regular');
  add('Peach Iced Tea', 'bfc1568a', 680, iced, 'Black tea with ripe peach', 'Iced, regular');
  add('Butter Croissant', '8220792e', 600, bake, 'Flaky, all butter', 'Warmed');
  add('Almond Croissant', 'b8c747df', 700, bake, 'Almond cream, toasted flakes', 'Warmed');
  add('Cookies', 'f0237ebf', 600, bake, 'Soft centre, chocolate chips', 'Box of two');
  add('Brownie', '7706836e', 480, bake, 'Dense, dark, fudgy', 'Warmed');
  add('Drip Deal', 'd1c3380b', 1395, 'deal', 'Spanish Latte with a Thai chili jam chicken sandwich', 'Latte and sandwich');
  return C;
})();
