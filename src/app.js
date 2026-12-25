
const express = require("express");
require("dotenv").config();

const pool = require("./config/db");

const app = express();

app.use(express.json());

// Import routes and middleware
const authRoutes = require("./routes/authRoutes");
const authenticateUser = require("./middleware/authMiddleware");
const deviceRoutes = require("./routes/deviceRoutes");
const bookmarkRoutes = require("./routes/bookmarkRoutes");

// API routes
app.use("/api/auth", authRoutes);
app.use("/api/devices", deviceRoutes);
app.use("/api/bookmarks", bookmarkRoutes);

// Home route
app.get("/", (req, res) => {
    res.status(200).json({
        success: true,
        message: "Chronis Bookmark Backend is running!"
    });
});

// Authenticated user route
app.get("/api/auth/me", authenticateUser, (req, res) => {
    res.status(200).json({
        success: true,
        message: "Authenticated successfully",
        user: req.user
    });
});

// Database health check
app.get("/health/db", async (req, res) => {
    try {
        const result = await pool.query("SELECT NOW()");

        res.status(200).json({
            success: true,
            message: "Database connected successfully!",
            databaseTime: result.rows[0].now
        });

    } catch (error) {
        console.error("Database connection failed:", error.message);

        res.status(500).json({
            success: false,
            message: "Database connection failed"
        });
    }
});

// Export app for automated testing
module.exports = app;
