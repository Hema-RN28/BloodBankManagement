const mongoose = require('mongoose');

const connectDB = async () => {
  const mongoUri = process.env.MONGO_URI;
  if (!mongoUri) throw new Error('MONGO_URI is required to connect to MongoDB Atlas');
  await mongoose.connect(mongoUri);
  console.log(`MongoDB Connected: ${mongoose.connection.host}`);
  return mongoose.connection;
};

const closeDB = async () => {
  if (mongoose.connection.readyState !== 0) await mongoose.connection.close();
};

module.exports = { connectDB, closeDB };
