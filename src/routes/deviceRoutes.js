const express = require("express");

const router = express.Router();

const authenticateUser = require("../middleware/authMiddleware");
const authenticateDevice = require("../middleware/authenticateDevice");

const {
    registerDevice,
    revokeDevice
} = require("../controllers/deviceController");

router.post("/register", authenticateUser, registerDevice);

router.get("/test", authenticateDevice, (req, res) => {
    res.status(200).json({
        success: true,
        message: "Device authenticated successfully",
        device: req.device
    });
});

router.delete("/:deviceId", authenticateUser, revokeDevice);

module.exports = router;