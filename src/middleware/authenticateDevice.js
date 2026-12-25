const bcrypt = require("bcrypt");
const pool = require("../config/db");

const authenticateDevice = async (req, res, next) => {
    try {
        // Get device credentials from request headers
        const deviceIdentifier = req.headers["x-device-id"];
        const deviceSecret = req.headers["x-device-secret"];

        // Check whether credentials are provided
        if (!deviceIdentifier || !deviceSecret) {
            return res.status(401).json({
                success: false,
                message: "Device credentials required"
            });
        }

        // Find the device in PostgreSQL
        const result = await pool.query(
            `SELECT id, user_id, device_identifier,
                    device_secret_hash, revoked_at
             FROM devices
             WHERE device_identifier = $1`,
            [deviceIdentifier]
        );

        // Check whether device exists
        if (result.rows.length === 0) {
            return res.status(401).json({
                success: false,
                message: "Invalid device credentials"
            });
        }

        const device = result.rows[0];

        // Check whether device has been revoked
        if (device.revoked_at !== null) {
            return res.status(403).json({
                success: false,
                message: "Device access has been revoked"
            });
        }

        // Verify the original secret against stored hash
        const isValid = await bcrypt.compare(
            deviceSecret,
            device.device_secret_hash
        );

        if (!isValid) {
            return res.status(401).json({
                success: false,
                message: "Invalid device credentials"
            });
        }

        // Attach authenticated device information
        req.device = {
            id: device.id,
            userId: device.user_id,
            deviceIdentifier: device.device_identifier
        };

        // Continue to the next handler
        next();

    } catch (error) {
        console.error("Device authentication error:", error);

        return res.status(500).json({
            success: false,
            message: "Internal server error"
        });
    }
};

module.exports = authenticateDevice;