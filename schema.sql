-- 1. Users table
CREATE TABLE users (
    id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    email VARCHAR(150) UNIQUE NOT NULL,
    password_hash TEXT NOT NULL,
    created_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP
);

-- 2. Devices table
CREATE TABLE devices (
    id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    user_id BIGINT NOT NULL,
    device_identifier VARCHAR(100) UNIQUE NOT NULL,
    device_secret_hash TEXT NOT NULL,
    revoked_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT fk_device_user
        FOREIGN KEY (user_id)
        REFERENCES users(id),

    CONSTRAINT unique_device_owner
        UNIQUE (id, user_id)
);

-- 3. Bookmarks table
CREATE TABLE bookmarks (
    id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    event_id UUID NOT NULL,
    user_id BIGINT NOT NULL,
    device_id BIGINT NOT NULL,
    content TEXT NOT NULL,
    event_type VARCHAR(50) NOT NULL,
    recorded_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT fk_bookmark_user
        FOREIGN KEY (user_id)
        REFERENCES users(id),

    CONSTRAINT fk_bookmark_device_owner
        FOREIGN KEY (device_id, user_id)
        REFERENCES devices(id, user_id),

    CONSTRAINT unique_device_event
        UNIQUE (device_id, event_id)
);