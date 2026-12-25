
const request = require("supertest");
const app = require("../src/app");
const pool = require("../src/config/db");

describe("Chronis Backend API Tests", () => {

    test("GET / should return 200 and a success message", async () => {
        const response = await request(app).get("/");

        expect(response.statusCode).toBe(200);

        expect(response.body).toEqual({
            success: true,
            message: "Chronis Bookmark Backend is running!"
        });
    });

    test("POST /api/bookmarks/upload should reject missing fields", async () => {
        const response = await request(app)
            .post("/api/bookmarks/upload")
            .set("x-device-id", process.env.TEST_DEVICE_ID)
            .set("x-device-secret", process.env.TEST_DEVICE_SECRET)
            .send({});

        expect(response.statusCode).toBe(400);
        expect(response.body.success).toBe(false);
        expect(response.body.message).toBe(
            "event_id, event_type and content are required"
        );
    });

    test("POST /api/bookmarks/upload should reject invalid event ID", async () => {
        const response = await request(app)
            .post("/api/bookmarks/upload")
            .set("x-device-id", process.env.TEST_DEVICE_ID)
            .set("x-device-secret", process.env.TEST_DEVICE_SECRET)
            .send({
                event_id: "invalid-event-id",
                event_type: "decision",
                content: "Testing invalid UUID validation"
            });

        expect(response.statusCode).toBe(400);
        expect(response.body.success).toBe(false);
        expect(response.body.message).toBe("Invalid event_id format");
    });


test("POST /api/bookmarks/upload should reject a revoked device", async () => {

    // Revoke the test device
    await pool.query(
        `UPDATE devices
         SET revoked_at = CURRENT_TIMESTAMP
         WHERE device_identifier = $1`,
        [process.env.TEST_DEVICE_ID]
    );

    // Attempt to upload using the revoked device
    const response = await request(app)
        .post("/api/bookmarks/upload")
        .set("x-device-id", process.env.TEST_DEVICE_ID)
        .set("x-device-secret", process.env.TEST_DEVICE_SECRET)
        .send({
            event_id: "950e8400-e29b-41d4-a716-446655440005",
            event_type: "decision",
            content: "Testing revoked device access"
        });

    expect(response.statusCode).toBe(403);

    expect(response.body.success).toBe(false);

    expect(response.body.message).toBe(
        "Device access has been revoked"
    );

});


    afterAll(async () => {
        await pool.end();
    });

});
