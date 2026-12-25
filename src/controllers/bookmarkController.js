const pool = require("../config/db");

const uploadBookmark = async (req, res) => {
    try {
        // 1. Get event information
        const {
            event_id,
            event_type,
            content,
            recorded_at
        } = req.body;

        // 2. Validate required fields
        if (!event_id || !event_type || !content) {
            return res.status(400).json({
                success: false,
                message: "event_id, event_type and content are required"
            });
        }

        // 3. Validate UUID format
        const uuidRegex =
            /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

        if (typeof event_id !== "string" || !uuidRegex.test(event_id)) {
            return res.status(400).json({
                success: false,
                message: "Invalid event_id format"
            });
        }

        // 4. Validate event type and content
        if (
            typeof event_type !== "string" ||
            !event_type.trim() ||
            event_type.length > 50 ||
            typeof content !== "string" ||
            !content.trim()
        ) {
            return res.status(400).json({
                success: false,
                message: "Invalid event_type or content"
            });
        }

        // 5. Validate recorded_at
        if (
            recorded_at !== undefined &&
            (typeof recorded_at !== "string" ||
             !Number.isFinite(Date.parse(recorded_at)))
        ) {
            return res.status(400).json({
                success: false,
                message: "Invalid recorded_at date"
            });
        }

        // 6. Get authenticated device information
        const deviceId = req.device.id;
        const userId = req.device.userId;

        // 7. Insert bookmark
        const result = await pool.query(
            `INSERT INTO bookmarks
             (event_id, user_id, device_id, content, event_type, recorded_at)
             VALUES ($1, $2, $3, $4, $5, $6)
             ON CONFLICT (device_id, event_id) DO NOTHING
             RETURNING id, event_id, user_id, device_id,
                       content, event_type, recorded_at, created_at`,
            [
                event_id,
                userId,
                deviceId,
                content.trim(),
                event_type.trim(),
                recorded_at || null
            ]
        );

        // 8. Handle duplicate upload
        if (result.rows.length === 0) {
            const existing = await pool.query(
                `SELECT id, event_id, user_id, device_id,
                        content, event_type, recorded_at, created_at,
                        (
                            content = $3
                            AND event_type = $4
                            AND recorded_at IS NOT DISTINCT FROM $5::timestamptz
                        ) AS same_payload
                 FROM bookmarks
                 WHERE device_id = $1 AND event_id = $2`,
                [
                    deviceId,
                    event_id,
                    content.trim(),
                    event_type.trim(),
                    recorded_at || null
                ]
            );

            if (existing.rows.length === 0) {
                return res.status(409).json({
                    success: false,
                    message: "Event conflict detected. Please retry."
                });
            }

            if (!existing.rows[0].same_payload) {
                return res.status(409).json({
                    success: false,
                    message: "Event ID already exists with different data"
                });
            }

            return res.status(200).json({
                success: true,
                message: "Event already uploaded",
                duplicate: true,
                bookmark: existing.rows[0]
            });
        }

        // 9. Return successful response

        if (
    process.env.NODE_ENV !== "production" &&
    req.headers["x-simulate-disconnect"] === "true"
) {
    return res.destroy();
}
        return res.status(201).json({
            success: true,
            message: "Bookmark uploaded successfully",
            duplicate: false,
            bookmark: result.rows[0]
        });

    } catch (error) {
        console.error("Bookmark upload error:", error);

        return res.status(500).json({
            success: false,
            message: "Internal server error"
        });
    }
};


// Retrieve bookmarks belonging to authenticated user
const getBookmarks = async (req, res) => {
    try {
        const userId = req.user.userId;

        const result = await pool.query(
            `SELECT
                id,
                event_id,
                device_id,
                content,
                event_type,
                recorded_at,
                created_at
             FROM bookmarks
             WHERE user_id = $1
             ORDER BY created_at DESC`,
            [userId]
        );

        return res.status(200).json({
            success: true,
            count: result.rows.length,
            bookmarks: result.rows
        });

    } catch (error) {
        console.error("Get bookmarks error:", error);

        return res.status(500).json({
            success: false,
            message: "Internal server error"
        });
    }
};

module.exports = {
    uploadBookmark,
    getBookmarks
};