const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");
require("dotenv").config();
const User = require("./models/User");
const Restaurant = require("./models/Restaurant");
const MenuItem = require("./models/MenuItem");
const PromoCode = require("./models/PromoCode");
const Order = require("./models/Order");
const Delivery = require("./models/Delivery");
const connectDB = require("./config/db");

const seedDatabase = async () => {
  try {
    await connectDB();
    console.log("Connected to DB...");

    // Clear existing data
    await User.deleteMany({});
    await Restaurant.deleteMany({});
    await MenuItem.deleteMany({});
    await PromoCode.deleteMany({});
    await Order.deleteMany({});
    await Delivery.deleteMany({});
    console.log("Cleared existing data...");

    const hashedPassword = await bcrypt.hash("password123", 10);

    // 1. Create Users
    const admin = await User.create({
      name: "Admin User",
      email: "admin@example.com",
      password: hashedPassword,
      role: "admin",
      phone: "9800000000",
      isVerified: true
    });

    const customer = await User.create({
      name: "John Doe",
      email: "customer@example.com",
      password: hashedPassword,
      role: "customer",
      phone: "9811111111",
      isVerified: true
    });

    const deliveryPerson = await User.create({
      name: "Fast Rider",
      email: "delivery@example.com",
      password: hashedPassword,
      role: "delivery",
      phone: "9822222222",
      isVerified: true,
      location: { type: "Point", coordinates: [85.3240, 27.7172] },
      isAvailable: true
    });

    const restaurantOwner = await User.create({
      name: "Chef Gordon",
      email: "restaurant@example.com",
      password: hashedPassword,
      role: "restaurant",
      phone: "9833333333",
      isVerified: true
    });

    // 2. Create Restaurants
    const restaurants = await Restaurant.insertMany([
      {
        name: "Pizza Palace",
        owner: restaurantOwner._id,
        address: "Kathmandu",
        phone: "9833333333",
        category: "Italian",
        rating: 4.5,
        image: "https://images.unsplash.com/photo-1513104890138-7c749659a591?w=400",
        description: "Best pizza in town",
        isOpen: true,
        status: "approved"
      },
      {
        name: "Burger King",
        owner: restaurantOwner._id,
        address: "Lalitpur",
        phone: "9833333334",
        category: "Fast Food",
        rating: 4.2,
        image: "https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=400",
        description: "Juicy burgers",
        isOpen: true,
        status: "approved"
      },
      {
        name: "Royal Tandoor",
        owner: restaurantOwner._id,
        address: "Kathmandu",
        phone: "9833333335",
        category: "Indian",
        rating: 4.7,
        image: "https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?w=400",
        description: "Authentic Indian flavors",
        isOpen: true,
        status: "approved"
      },
      {
        name: "Golden Dragon",
        owner: restaurantOwner._id,
        address: "Kathmandu",
        phone: "9833333336",
        category: "Chinese",
        rating: 4.4,
        image: "https://images.unsplash.com/photo-1525755662778-989d0524087e?w=400",
        description: "Fresh Chinese cuisine",
        isOpen: true,
        status: "approved"
      },
      {
        name: "Utpala Cafe",
        owner: restaurantOwner._id,
        address: "Boudha, Kathmandu",
        phone: "9833333337",
        category: "Nepali",
        rating: 4.6,
        image: "https://images.unsplash.com/photo-1544025162-d76694265947?w=400",
        description: "Peaceful vegetarian and vegan cafe",
        isOpen: true,
        status: "approved"
      },
      {
        name: "Cooker Coffee",
        owner: restaurantOwner._id,
        address: "Patan, Lalitpur",
        phone: "9833333338",
        category: "Bakery",
        rating: 4.3,
        image: "https://images.unsplash.com/photo-1495474472287-4d71bcdd2085?w=400",
        description: "Freshly brewed coffee and baked goods",
        isOpen: true,
        status: "approved"
      }
    ]);

    // 3. Create Menu Items
    const menuItems = await MenuItem.insertMany([
      {
        restaurant: restaurants[0]._id,
        name: "Margherita Pizza",
        price: 750,
        description: "Classic Italian pizza",
        image: "https://images.unsplash.com/photo-1574071318508-1cdbab80d002?w=300",
        category: "Main Course"
      },
      {
        restaurant: restaurants[0]._id,
        name: "Garlic Bread",
        price: 350,
        description: "Cheesy garlic bread",
        image: "https://images.unsplash.com/photo-1573140247632-f8fd74997d5c?w=300",
        category: "Appetizer"
      },
      {
        restaurant: restaurants[1]._id,
        name: "Classic Burger",
        price: 450,
        description: "Beef burger with fries",
        image: "https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=300",
        category: "Main Course"
      },
      {
        restaurant: restaurants[1]._id,
        name: "Veggie Burger",
        price: 380,
        description: "Delicious plant-based burger",
        image: "https://images.unsplash.com/photo-1550547660-d9450f859349?w=300",
        category: "Main Course"
      },
      {
        restaurant: restaurants[1]._id,
        name: "Whopper Meal",
        price: 750,
        description: "Classic flame-grilled beef burger with fries and drink.",
        image: "https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=400",
        category: "Fast Food"
      },
      {
        restaurant: restaurants[1]._id,
        name: "Chicken Fries",
        price: 400,
        description: "Crispy chicken fries with dipping sauce.",
        image: "https://images.unsplash.com/photo-1562967914-608f82629710?w=400",
        category: "Fast Food"
      },
      {
        restaurant: restaurants[2]._id,
        name: "Butter Chicken",
        price: 650,
        description: "Creamy tomato based chicken curry",
        image: "https://images.unsplash.com/photo-1603894584373-5ac82b2ae398?w=300",
        category: "Main Course"
      },
      {
        restaurant: restaurants[2]._id,
        name: "Paneer Tikka",
        price: 450,
        description: "Grilled marinated paneer cubes",
        image: "https://images.unsplash.com/photo-1567184109411-47a7a3928a6f?w=300",
        category: "Appetizer"
      },
      {
        restaurant: restaurants[2]._id,
        name: "Chicken Biryani",
        price: 550,
        description: "Aromatic basmati rice with spiced chicken",
        image: "https://images.unsplash.com/photo-1563379091339-03b21bc4a4f8?w=300",
        category: "Main Course"
      },
      {
        restaurant: restaurants[3]._id,
        name: "Chicken Momos",
        price: 250,
        description: "Steamed chicken dumplings",
        image: "https://images.unsplash.com/photo-1625220194771-7ebdea0b70b9?w=300",
        category: "Appetizer"
      },
      {
        restaurant: restaurants[3]._id,
        name: "Schezwan Fried Rice",
        price: 400,
        description: "Spicy fried rice with vegetables",
        image: "https://images.unsplash.com/photo-1603133872878-684f208fb84b?w=300",
        category: "Main Course"
      },
      {
        restaurant: restaurants[3]._id,
        name: "Veg Chowmein",
        price: 300,
        description: "Stir-fried noodles with veggies",
        image: "https://images.unsplash.com/photo-1585032226651-759b368d7246?w=300",
        category: "Main Course"
      },
      {
        restaurant: restaurants[4]._id,
        name: "Vegan Burger",
        price: 550,
        description: "Plant-based patty with fresh veggies and vegan mayo.",
        image: "https://images.unsplash.com/photo-1512152272829-e3139592d56f?w=400",
        category: "Nepali"
      },
      {
        restaurant: restaurants[4]._id,
        name: "Buddha Bowl",
        price: 650,
        description: "Quinoa, avocado, chickpeas, and seasonal greens.",
        image: "https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=400",
        category: "Healthy / Salad"
      },
      {
        restaurant: restaurants[5]._id,
        name: "Espresso",
        price: 150,
        description: "Strong and bold single shot of coffee.",
        image: "https://images.unsplash.com/photo-1510591509098-f4fdc6d0ff04?w=400",
        category: "Beverage"
      },
      {
        restaurant: restaurants[5]._id,
        name: "Cheese Croissant",
        price: 200,
        description: "Buttery, flaky croissant filled with melted cheese.",
        image: "https://images.unsplash.com/photo-1555507036-ab1f4038808a?w=400",
        category: "Bakery"
      }
    ]);

    // 4. Create Sample Orders
    const orders = await Order.insertMany([
      {
        userId: customer._id,
        restaurantId: restaurants[0]._id,
        customerName: customer.name,
        items: [
          { name: "Margherita Pizza", price: 750, quantity: 1 }
        ],
        total: 750,
        paymentMethod: "ESEWA",
        status: "Completed",
        address: "New Baneshwor, Kathmandu",
        deliveryPersonId: deliveryPerson._id,
        assignmentStatus: "assigned"
      },
      {
        userId: customer._id,
        restaurantId: restaurants[1]._id,
        customerName: customer.name,
        items: [
          { name: "Classic Burger", price: 450, quantity: 2 }
        ],
        total: 900,
        paymentMethod: "COD",
        status: "Delivered",
        address: "Putalisadak, Kathmandu",
        deliveryPersonId: deliveryPerson._id,
        assignmentStatus: "assigned"
      }
    ]);

    // 5. Create Delivery Records
    await Delivery.insertMany([
      {
        order: orders[0]._id,
        deliveryPersonnel: deliveryPerson._id,
        status: "delivered"
      },
      {
        order: orders[1]._id,
        deliveryPersonnel: deliveryPerson._id,
        status: "delivered"
      }
    ]);

    // 6. Create Promo Codes
    await PromoCode.insertMany([
      { code: "WELCOME10", discountPercentage: 10, isActive: true },
      { code: "FYP20", discountPercentage: 20, isActive: true }
    ]);

    console.log("Database seeded successfully!");
    console.log("--- CREDENTIALS ---");
    console.log("Admin: admin@example.com / password123");
    console.log("Customer: customer@example.com / password123");
    console.log("Delivery: delivery@example.com / password123");
    console.log("Restaurant: restaurant@example.com / password123");
    
    process.exit(0);
  } catch (error) {
    console.error("Error seeding database:", error);
    process.exit(1);
  }
};

seedDatabase();
