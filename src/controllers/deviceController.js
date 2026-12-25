const crypto = require("crypto");
const bcrypt = require("bcrypt");
const pool = require("../config/db");




const revokeDevice = async (req, res) => {
    try {
        const userId = req.user.userId;
        const deviceId = req.params.deviceId;

        const result = await pool.query(
            `UPDATE devices
             SET revoked_at = CURRENT_TIMESTAMP
             WHERE id = $1
             AND user_id = $2
             AND revoked_at IS NULL
             RETURNING id, device_identifier, revoked_at`,
            [deviceId, userId]
        );

        if (result.rows.length === 0) {
            return res.status(404).json({
                success: false,
                message: "Device not found or already revoked"
            });
        }

        return res.status(200).json({
            success: true,
            message: "Device revoked successfully",
            device: result.rows[0]
        });

    } catch (error) {
        console.error("Device revocation error:", error);

        return res.status(500).json({
            success: false,
            message: "Internal server error"
        });
    }
};

const registerDevice = async (req, res) => {
    try {
        // Get the authenticated user's ID
        const userId = req.user.userId;

        // Generate unique device credentials
        const deviceIdentifier = crypto.randomUUID();

        const deviceSecret = crypto.randomBytes(32).toString("hex");

        // Hash the secret before storing it
        const hashedSecret = await bcrypt.hash(deviceSecret, 12);

        // Save device information in PostgreSQL
        const result = await pool.query(
            `INSERT INTO devices
             (user_id, device_identifier, device_secret_hash)
             VALUES ($1, $2, $3)
             RETURNING id, device_identifier, created_at`,
            [userId, deviceIdentifier, hashedSecret]
        );

        return res.status(201).json({
            success: true,
            message: "Device registered successfully",
            device: result.rows[0],
            deviceSecret: deviceSecret
        });

    } catch (error) {
        console.error("Device registration error:", error);

        return res.status(500).json({
            success: false,
            message: "Internal server error"
        });
    }
};

module.exports = { registerDevice, revokeDevice };