const mongoose = require('mongoose');
require('dotenv').config();

const Order = require('./models/Order');
const Restaurant = require('./models/Restaurant');
const User = require('./models/User');

const MONGO_URI = process.env.MONGO_URI || 'mongodb://localhost:27017/food_delivery_db';

const seedOrders = async () => {
  try {
    await mongoose.connect(MONGO_URI);
    console.log('Connected to MongoDB');

    const restaurant = await Restaurant.findOne();
    const user = await User.findOne({ role: 'customer' });

    if (!restaurant || !user) {
      console.log('Need at least one restaurant and one customer user to seed orders.');
      process.exit(1);
    }

    const today = new Date();
    
    const ordersToCreate = [
      {
        userId: user._id,
        restaurantId: restaurant._id,
        customerName: user.name,
        items: "Burger, Pizza",
        total: 1200,
        address: "Kathmandu",
        paymentMethod: "COD",
        status: "delivered",
        createdAt: today
      },
      {
        userId: user._id,
        restaurantId: restaurant._id,
        customerName: user.name,
        items: "MoMo, Coke",
        total: 500,
        address: "Lalitpur",
        paymentMethod: "eSewa",
        status: "completed",
        createdAt: today
      },
      {
        userId: user._id,
        restaurantId: restaurant._id,
        customerName: user.name,
        items: "Chowmein",
        total: 300,
        address: "Bhaktapur",
        paymentMethod: "Khalti",
        status: "preparing",
        createdAt: today
      },
      {
        userId: user._id,
        restaurantId: restaurant._id,
        customerName: user.name,
        items: "Chicken Biryani",
        total: 850,
        address: "Kathmandu",
        paymentMethod: "COD",
        status: "pending",
        createdAt: today
      },
      {
        userId: user._id,
        restaurantId: restaurant._id,
        customerName: user.name,
        items: "Pizza",
        total: 1500,
        address: "Kathmandu",
        paymentMethod: "COD",
        status: "delivered",
        createdAt: today
      }
    ];

    await Order.insertMany(ordersToCreate);
    console.log('Successfully seeded 5 orders for today.');

    mongoose.connection.close();
  } catch (err) {
    console.error('Error seeding orders:', err);
    process.exit(1);
  }
};

seedOrders();
