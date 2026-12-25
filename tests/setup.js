
const bcrypt = require("bcrypt");
const pool = require("../src/config/db");

beforeAll(async () => {
    const userResult = await pool.query(
        `INSERT INTO users (name, email, password_hash)
         VALUES ($1, $2, $3)
         ON CONFLICT (email) DO NOTHING
         RETURNING id`,
        [
            "Test User",
            "jest-test@example.com",
            "test-password-hash"
        ]
    );

    let userId;

    if (userResult.rows.length > 0) {
        userId = userResult.rows[0].id;
    } else {
        const existingUser = await pool.query(
            "SELECT id FROM users WHERE email = $1",
            ["jest-test@example.com"]
        );

        userId = existingUser.rows[0].id;
    }

    const deviceIdentifier = "jest-test-device";
    const deviceSecret = "jest-test-secret";

    const deviceSecretHash = await bcrypt.hash(deviceSecret, 10);

    await pool.query(
        `INSERT INTO devices
         (user_id, device_identifier, device_secret_hash, revoked_at)
         VALUES ($1, $2, $3, NULL)
         ON CONFLICT (device_identifier)
         DO UPDATE SET
             device_secret_hash = EXCLUDED.device_secret_hash,
             revoked_at = NULL`,
        [userId, deviceIdentifier, deviceSecretHash]
    );

    process.env.TEST_DEVICE_ID = deviceIdentifier;
    process.env.TEST_DEVICE_SECRET = deviceSecret;
});
