// Everything the restaurant sells and says. Change this file to make the site yours.
const photo = (name) => `/gallery/photos/${name}.webp`;

export const COURSES = [
  { id: "burgers", label: "Burgers", image: photo("burger") },
  { id: "pizza", label: "Pizza", image: photo("margherita") },
  { id: "grill", label: "From the grill", image: photo("skewers") },
  { id: "bowls", label: "Bowls and pasta", image: photo("green-bowl") },
  { id: "sides", label: "Sides and drinks", image: photo("fries") },
  { id: "sweets", label: "Sweets", image: photo("cake") },
];

export const DISHES = [
  { id: "ember-burger", course: "burgers", name: "Ember burger", detail: "Two smashed patties, cheddar, pickles, house sauce", price: 13, image: photo("burger"), alt: "Double cheeseburger with pickles in a glossy bun" },
  { id: "burger-fries", course: "burgers", name: "Burger and fries", detail: "One thick patty, red onion, lettuce, skin-on fries", price: 16, image: photo("burger-fries"), alt: "Tall burger next to a steel cup of fries" },
  { id: "chicken-bun", course: "burgers", name: "Hot chicken bun", detail: "Fried thigh, slaw, chilli mayo", price: 12, tag: "Spicy", image: photo("chicken-bun"), alt: "Fried chicken bun dripping with chilli mayo" },
  { id: "margherita", course: "pizza", name: "Margherita", detail: "San Marzano tomato, mozzarella, basil", price: 14, tag: "Vegetarian", image: photo("margherita"), alt: "Margherita pizza with a charred crust and basil leaves" },
  { id: "three-cheese", course: "pizza", name: "Three cheese", detail: "Mozzarella, provolone, parmesan, rosemary", price: 16, tag: "Vegetarian", image: photo("pizza"), alt: "Sliced cheese pizza beside rosemary and small tomatoes" },
  { id: "skewers", course: "grill", name: "Mixed skewers", detail: "Chicken, lamb and peppers over olive wood", price: 22, image: photo("skewers"), alt: "Grilled meat skewers with potatoes, peppers and dips" },
  { id: "ribs", course: "grill", name: "Slow ribs", detail: "Six hours in smoke, sticky glaze, pickles", price: 26, image: photo("grill"), alt: "A rack of glazed ribs on a board with tomatoes" },
  { id: "wings", course: "grill", name: "Glazed wings", detail: "Eight wings, sesame, yoghurt dip", price: 12, tag: "Spicy", image: photo("wings"), alt: "Glazed chicken wings with sesame and a white dip" },
  { id: "fried-chicken", course: "grill", name: "Fried chicken", detail: "Buttermilk brine, four pieces", price: 15, image: photo("fried-chicken"), alt: "Crisp fried chicken pieces beside a frying basket" },
  { id: "green-bowl", course: "bowls", name: "Green bowl", detail: "Avocado, chickpeas, sweet potato, leaves", price: 13, tag: "Vegetarian", image: photo("green-bowl"), alt: "Bowl of avocado, chickpeas, tomatoes and leaves" },
  { id: "penne", course: "bowls", name: "Penne arrabbiata", detail: "Slow tomato, chilli, parmesan", price: 14, tag: "Vegetarian", image: photo("penne"), alt: "Penne in tomato sauce with grated parmesan" },
  { id: "salmon-bowl", course: "bowls", name: "Salmon bowl", detail: "Seared salmon, egg, corn, red cabbage", price: 17, image: photo("salad"), alt: "Salmon bowl with egg, corn, cucumber and cabbage" },
  { id: "fries", course: "sides", name: "Parmesan fries", detail: "Twice fried, parsley, sea salt", price: 6, tag: "Vegetarian", image: photo("fries"), alt: "Basket of fries with parmesan and parsley" },
  { id: "mint-soda", course: "sides", name: "Mint and lime soda", detail: "Pressed to order, no syrup", price: 5, image: photo("mint-soda"), alt: "Glass of sparkling water with mint and lime" },
  { id: "iced-tea", course: "sides", name: "Iced black tea", detail: "Cold brewed overnight, lime", price: 5, image: photo("iced-tea"), alt: "Iced tea with a slice of lime" },
  { id: "chocolate-cake", course: "sweets", name: "Chocolate cake", detail: "A thick slice, whipped ganache", price: 8, tag: "Vegetarian", image: photo("cake"), alt: "Chocolate cake with dripping ganache" },
  { id: "caramel-sundae", course: "sweets", name: "Caramel sundae", detail: "Brownie, vanilla ice cream, hot caramel", price: 9, tag: "Vegetarian", image: photo("dessert"), alt: "Hot caramel poured over ice cream and brownie" },
];

// `was` is what the same dishes cost one by one.
export const DEALS = [
  { id: "deal-family", name: "Family fire box", detail: "Slow ribs, mixed skewers, two parmesan fries and four sodas. Feeds four.", price: 66, was: 80, image: photo("skewers"), alt: "Skewers, potatoes and dips laid out to share" },
  { id: "deal-lunch", name: "Burger lunch", detail: "Ember burger, parmesan fries and an iced tea.", price: 19, was: 24, image: photo("burger-basket"), alt: "Burger on a wooden board with a basket of fries" },
  { id: "deal-pizza", name: "Two pizza night", detail: "A Margherita, a Three cheese and two sodas.", price: 32, was: 40, image: photo("pizza-pull"), alt: "Hot slice of pizza lifted with strings of melted cheese" },
];

export const PRODUCTS = Object.fromEntries([...DISHES, ...DEALS].map((item) => [item.id, item]));

const MAINS = ["ember-burger", "margherita", "skewers", "green-bowl", "penne"];
const VEGETARIAN_MAINS = ["margherita", "green-bowl", "three-cheese", "penne"];

/** A sensible order for a group: one main each, a side for every two, a sweet for every three. */
export function planOrder(people, vegetarian) {
  const mains = vegetarian ? VEGETARIAN_MAINS : MAINS;
  const plan = {};
  for (let person = 0; person < people; person += 1) {
    const id = mains[person % mains.length];
    plan[id] = (plan[id] ?? 0) + 1;
  }
  plan.fries = Math.ceil(people / 2);
  plan["chocolate-cake"] = Math.ceil(people / 3);
  return plan;
}

export const STEPS = [
  { title: "You order", text: "Choose dishes now, or plan a day and time up to a month ahead.", image: photo("burger-lift"), alt: "Burger layers floating between two hands" },
  { title: "We cook", text: "Nothing goes on the fire until your slot is close, so it leaves hot.", image: photo("chef-plating"), alt: "A chef plating food under copper lamps" },
  { title: "It travels well", text: "Our own riders, one order per bag, crisp food kept away from steam.", image: photo("rider"), alt: "A courier cycling down a narrow street with a food box" },
];

export const SERVICES = [
  { title: "Delivery", text: "Within 5 km, every open evening. Free over $40.", action: "Order delivery", href: "#menu", image: photo("pizza-party"), alt: "Pizza with olives and dips on an orange table" },
  { title: "Pickup", text: "Ready at the side door in 20 minutes. No fee.", action: "Order pickup", href: "#menu", image: photo("counter"), alt: "A customer paying by phone at the counter" },
  { title: "Dine in", text: "Thirty seats around the hearth, open late at weekends.", action: "Book a table", href: "#book", image: photo("room"), alt: "Dining room at dusk with low lamps" },
  { title: "Catering", text: "Office lunches and garden parties, from 10 to 80 people.", action: "Plan a big order", href: "#plan", image: photo("buffet"), alt: "Warm dishes set out for a large party" },
];

export const FACTS = [
  { title: "Allergens", text: "Call us before you order. We will tell you exactly what is in a dish and what we can leave out." },
  { title: "Delivery area", text: "5 km around Mill Lane for $4, or free over $40. Pickup never has a fee." },
  { title: "Packaging", text: "Card and paper only. Put it in with your household paper once it is empty." },
  { title: "Changes", text: "Edit or cancel a planned order for free until two hours before its slot." },
];

export const FAQS = [
  { title: "How far ahead can I plan an order?", content: "Up to 30 days. Pick the day and time in the planner, and we start cooking shortly before your slot." },
  { title: "How long does delivery take tonight?", content: "Usually 35 to 45 minutes inside 5 km. Fridays between 19:00 and 20:30 are slower, so plan ahead if you can." },
  { title: "Can I change my order after I send it?", content: "Yes. Planned orders can change until two hours before the slot. For tonight's orders, call us within five minutes." },
  { title: "Do you have vegetarian food?", content: "Yes, it is marked on the menu. The order planner can also build a box with only vegetarian dishes." },
  { title: "What happens if something is missing?", content: "Send us a photo or call. We bring the missing dish, or refund it the same day. You choose." },
  { title: "Do you cater for events?", content: "Yes, for 10 to 80 people. We need three days' notice for groups larger than 20." },
];

export const HOURS = [["Monday", "Closed"], ["Tue to Thu", "17:00 to 22:00"], ["Fri and Sat", "17:00 to 23:30"], ["Sunday", "12:00 to 21:00"]];
export const SLOTS = ["17:00", "17:30", "18:00", "18:30", "19:00", "19:30", "20:00", "20:30"];
