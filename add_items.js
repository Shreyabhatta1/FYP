const mongoose = require('mongoose');
const MenuItem = require('./models/MenuItem');

const items = [
  // Burger King
  {
    restaurant: "69edd79a988772c49527cbed",
    name: "Whopper Meal",
    price: 750,
    description: "Classic flame-grilled beef burger with fries and drink.",
    category: "Fast Food",
    image: "https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=400"
  },
  {
    restaurant: "69edd79a988772c49527cbed",
    name: "Chicken Fries",
    price: 400,
    description: "Crispy chicken fries with dipping sauce.",
    category: "Fast Food",
    image: "https://images.unsplash.com/photo-1562967914-608f82629710?w=400"
  },
  // Utpala
  {
    restaurant: "69ef2193ceb27a4cdfeaddca",
    name: "Vegan Burger",
    price: 550,
    description: "Plant-based patty with fresh veggies and vegan mayo.",
    category: "Nepali", // Using one of our new categories
    image: "https://images.unsplash.com/photo-1512152272829-e3139592d56f?w=400"
  },
  {
    restaurant: "69ef2193ceb27a4cdfeaddca",
    name: "Buddha Bowl",
    price: 650,
    description: "Quinoa, avocado, chickpeas, and seasonal greens.",
    category: "Healthy / Salad",
    image: "https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=400"
  },
  // Cooker Coffee
  {
    restaurant: "69ef221bceb27a4cdfeaddd3",
    name: "Espresso",
    price: 150,
    description: "Strong and bold single shot of coffee.",
    category: "Beverage",
    image: "https://images.unsplash.com/photo-1510591509098-f4fdc6d0ff04?w=400"
  },
  {
    restaurant: "69ef221bceb27a4cdfeaddd3",
    name: "Cheese Croissant",
    price: 200,
    description: "Buttery, flaky croissant filled with melted cheese.",
    category: "Bakery",
    image: "https://images.unsplash.com/photo-1555507036-ab1f4038808a?w=400"
  }
];

async function addItems() {
  try {
    await mongoose.connect('mongodb://127.0.0.1:27017/fyp');
    console.log("Connected to MongoDB");
    
    for (const item of items) {
      await MenuItem.findOneAndUpdate(
        { name: item.name, restaurant: item.restaurant },
        item,
        { upsert: true, new: true }
      );
      console.log(`Added/Updated: ${item.name}`);
    }
    
    await mongoose.connection.close();
    console.log("Done!");
  } catch (err) {
    console.error(err);
    process.exit(1);
  }
}

addItems();
