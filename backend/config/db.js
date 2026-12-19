const fs = require('fs');
const path = require('path');
const mongoose = require('mongoose');

const sharedDatabaseModulePath = path.resolve(__dirname, '..', '..', 'database', 'connection.js');

if (fs.existsSync(sharedDatabaseModulePath)) {
  module.exports = require(sharedDatabaseModulePath);
} else {
  const connectDB = async (uri = process.env.MONGO_URI) => {
    const targetUri = uri || 'mongodb://localhost:27017/itsolutionzone';
    const conn = await mongoose.connect(targetUri);
    console.log(`MongoDB Connected: ${conn.connection.host}`);
    return conn;
  };

  const disconnectDB = async () => {
    await mongoose.disconnect();
  };

  module.exports = { connectDB, disconnectDB };
}
