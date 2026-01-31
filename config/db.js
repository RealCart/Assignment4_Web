const mongoose = require("mongoose");

async function connectDB(mongoUri) {
  if (!mongoUri) {
    throw new Error("MONGO_URI is required");
  }

  try {
    await mongoose.connect(mongoUri, {
      autoIndex: true
    });
    return mongoose.connection;
  } catch (err) {
    err.statusCode = 500;
    throw err;
  }
}

module.exports = connectDB;
