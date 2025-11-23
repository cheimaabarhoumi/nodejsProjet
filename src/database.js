const mongoose = require("mongoose");

async function connectDB() {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log("✔ MongoDB connecté");
  } catch (error) {
    console.error("❌ Erreur connexion MongoDB :", error.message);
  }
}

module.exports = { connectDB };
