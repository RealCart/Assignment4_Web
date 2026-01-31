const express = require("express");
const session = require("express-session");
const dotenv = require("dotenv");
const connectDB = require("./config/db");
const authRoutes = require("./routes/authRoutes");

dotenv.config();

const app = express();
const PORT = process.env.PORT || 3000;

console.log("Booting server...");
console.log("PORT =", PORT);
console.log("MONGO_URI present =", Boolean(process.env.MONGO_URI));
console.log("SESSION_SECRET present =", Boolean(process.env.SESSION_SECRET));

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.use(
  session({
    name: "sid",
    secret: process.env.SESSION_SECRET || "fallback_secret",
    resave: false,
    saveUninitialized: false,
    cookie: { httpOnly: true, maxAge: 60 * 60 * 1000 }
  })
);

app.use(express.static("public"));
app.use("/api/auth", authRoutes);

app.use((req, res) => res.status(404).json({ error: "Not found" }));

connectDB(process.env.MONGO_URI)
  .then(() => {
    console.log("MongoDB connected");
    app.listen(PORT, () => console.log(`Server running on http://localhost:${PORT}`));
  })
  .catch((err) => {
    console.error("MongoDB connection failed:", err.message);
    process.exit(1);
  });