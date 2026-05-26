const mongoose = require('mongoose');
const Restaurant = require('./models/Restaurant');

async function migrate() {
    try {
        await mongoose.connect('mongodb://127.0.0.1:27017/fyp'); // Adjust DB name if needed
        console.log("Connected to MongoDB");
        
        const result = await Restaurant.updateMany(
            { status: { $exists: false } },
            { $set: { status: 'approved' } }
        );
        console.log(`Updated ${result.modifiedCount} restaurants to approved.`);
        
        // Also update any that are pending but should be approved for existing data
        const result2 = await Restaurant.updateMany(
            { status: 'pending' },
            { $set: { status: 'approved' } }
        );
        console.log(`Updated ${result2.modifiedCount} pending restaurants to approved.`);

        process.exit(0);
    } catch (err) {
        console.error(err);
        process.exit(1);
    }
}

migrate();
