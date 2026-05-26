const mongoose = require("mongoose");
require("dotenv").config();
const Order = require("./models/Order");
const User = require("./models/User");
const connectDB = require("./config/db");

const seedHistoricalOrders = async () => {
  try {
    await connectDB();
    console.log("Connected to DB...");

    const customer = await User.findOne({ role: "customer" });
    const restaurant = await User.findOne({ role: "restaurant" });

    if (!customer || !restaurant) {
      console.log("Seed users not found. Run main seeder first.");
      process.exit(1);
    }

    const itemPool = ["Burger", "Pizza", "Pasta", "Coke", "Fries", "Momo", "Chowmein"];
    const orders = [];

    // Create 50 orders spread across the last 7 days and different hours
    for (let i = 0; i < 50; i++) {
      const daysAgo = Math.floor(Math.random() * 7);
      const hour = Math.floor(Math.random() * 24);
      const date = new Date();
      date.setDate(date.getDate() - daysAgo);
      date.setHours(hour, 0, 0, 0);

      const itemsCount = Math.floor(Math.random() * 3) + 1;
      const orderItems = [];
      let total = 0;
      for (let j = 0; j < itemsCount; j++) {
        const name = itemPool[Math.floor(Math.random() * itemPool.length)];
        const price = Math.floor(Math.random() * 500) + 100;
        orderItems.push({ name, quantity: 1, price });
        total += price;
      }

      orders.push({
        userId: customer._id,
        restaurantId: restaurant._id,
        customerName: customer.name,
        items: orderItems,
        total,
        status: "delivered",
        address: "Kathmandu, Nepal",
        createdAt: date
      });
    }

    await Order.insertMany(orders);
    console.log(`Seeded ${orders.length} historical orders!`);
    process.exit(0);
  } catch (err) {
    console.error(err);
    process.exit(1);
  }
};

seedHistoricalOrders();
