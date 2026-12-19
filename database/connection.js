const path = require('path');

let mongoose;
try {
  mongoose = require('mongoose');
} catch (err) {
  mongoose = require(path.join(__dirname, '..', 'backend', 'node_modules', 'mongoose'));
}

let dotenv;
try {
  dotenv = require('dotenv');
} catch (err) {
  dotenv = require(path.join(__dirname, '..', 'backend', 'node_modules', 'dotenv'));
}

dotenv.config({ path: path.join(__dirname, '..', 'backend', '.env') });

const connectDB = async (uri = process.env.MONGO_URI) => {
  const connectionString = uri || 'mongodb://localhost:27017/itsolutionzone';
  const conn = await mongoose.connect(connectionString, {
    serverSelectionTimeoutMS: 10000,
  });

  console.log(`MongoDB Connected: ${conn.connection.host}`);
  return conn;
};

const disconnectDB = async () => {
  if (mongoose.connection.readyState !== 0) {
    await mongoose.disconnect();
  }
};

module.exports = {
  connectDB,
  disconnectDB,
  mongoose,
};
