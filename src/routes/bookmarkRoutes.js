const express = require("express");

const router = express.Router();

const authenticateDevice = require("../middleware/authenticateDevice");
const authenticateUser = require("../middleware/authMiddleware");

const {
    uploadBookmark,
    getBookmarks
} = require("../controllers/bookmarkController");

// Device authentication for uploading
router.post("/upload", authenticateDevice, uploadBookmark);

// User authentication for retrieving bookmarks
router.get("/", authenticateUser, getBookmarks);

module.exports = router;