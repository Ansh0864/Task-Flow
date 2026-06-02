const mongoose = require('mongoose');
const logger = require('../utils/logger'); 

const connectDB = async () => {
  try {
    const conn = await mongoose.connect(process.env.MONGODB_URI);
    console.log(`info: ✅ MongoDB connected successfully: ${conn.connection.host}`);
  } catch (error) {
    console.error(`❌ CRITICAL DATABASE CONNECTION ERROR: ${error.message}`);
    console.error(error);
    process.exit(1);
  }
};

module.exports = { connectDB };