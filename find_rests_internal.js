const mongoose = require('mongoose');
const Restaurant = require('./models/Restaurant');

async function findRestaurants() {
  try {
    await mongoose.connect('mongodb://127.0.0.1:27017/fyp');
    const res = await Restaurant.find({ 
      name: { $regex: /Utpala|Cooker|Burger/i } 
    });
    console.log("RESULT_START");
    console.log(JSON.stringify(res, null, 2));
    console.log("RESULT_END");
    await mongoose.connection.close();
  } catch (err) {
    console.error(err);
    process.exit(1);
  }
}

findRestaurants();
