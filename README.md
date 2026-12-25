# Chronis Bookmark Backend

A backend service built with **Node.js, Express.js and PostgreSQL** that securely receives, stores and retrieves event bookmarks from registered devices.

This project is inspired by the Chronis SDE Internship assignment, which focuses on reliable device uploads, secure ownership, and safe retries when network connections are interrupted.

## Features

- User registration and login using JWT authentication.
- Secure password hashing using bcrypt.
- Device registration and authentication.
- Device revocation to prevent further uploads.
- Bookmark upload with input validation.
- PostgreSQL relational database with foreign key constraints.
- Idempotent uploads to prevent duplicate bookmarks.
- Conflict detection when an existing event ID is reused with different data.
- User-specific bookmark retrieval.
- Development-only interrupted-upload simulation.
- Automated API tests using Jest and Supertest.

## Tech Stack

| Technology | Purpose |
|---|---|
| Node.js | Backend runtime |
| Express.js | REST API framework |
| PostgreSQL | Relational database |
| pg | PostgreSQL connectivity |
| JWT | User authentication |
| bcrypt | Password and device-secret hashing |
| Jest | Automated testing |
| Supertest | API testing |
| Postman | Manual API testing |

## Project Structure

```text
chronis-bookmark-backend/
│
├── src/
│   ├── config/
│   │   └── db.js
│   ├── controllers/
│   │   ├── authController.js
│   │   ├── deviceController.js
│   │   └── bookmarkController.js
│   ├── middleware/
│   │   ├── authMiddleware.js
│   │   └── authenticateDevice.js
│   ├── routes/
│   │   ├── authRoutes.js
│   │   ├── deviceRoutes.js
│   │   └── bookmarkRoutes.js
│   ├── app.js
│   └── server.js
│
├── tests/
│   ├── app.test.js
│   └── setup.js
│
├── .env.example
├── .gitignore
├── package.json
├── schema.sql
└── README.md
```

## Database Design

The application uses three main PostgreSQL tables:

### Users
Stores user information and hashed passwords.

### Devices
Stores registered devices linked to their respective users. Device secrets are stored as bcrypt hashes. Revoked devices are marked using `revoked_at`.

### Bookmarks
Stores uploaded events with their associated user and device.

A unique constraint on `(device_id, event_id)` prevents duplicate uploads from the same device.

## API Endpoints

### Authentication

| Method | Endpoint | Description |
|---|---|---|
| POST | `/api/auth/register` | Register a user |
| POST | `/api/auth/login` | Authenticate a user |
| GET | `/api/auth/me` | Get authenticated user information |

### Devices

| Method | Endpoint | Description |
|---|---|---|
| POST | `/api/devices/register` | Register a device |
| DELETE | `/api/devices/:deviceId` | Revoke a device |
| GET | `/api/devices/test` | Test device authentication |

### Bookmarks

| Method | Endpoint | Description |
|---|---|---|
| POST | `/api/bookmarks/upload` | Upload a bookmark |
| GET | `/api/bookmarks/` | Retrieve the authenticated user's bookmarks |

## Idempotency and Retry Handling

The backend uses a unique combination of device ID and event ID to identify repeated uploads.

When the same event is uploaded again with identical data, the existing bookmark is returned instead of inserting another row.

If the same event ID is reused with different data, the backend returns a conflict response.

A development-only header can simulate an interrupted response after the database insert:

`x-simulate-disconnect: true`

This helps demonstrate safe retries when a client does not receive the original success response.

## Installation and Setup

### 1. Clone the repository

```bash
git clone <YOUR_GITHUB_REPOSITORY_URL>
cd chronis-bookmark-backend
```

### 2. Install dependencies

```bash
npm install
```

### 3. Configure environment variables

Create a `.env` file using `.env.example` as a reference.

Configure your PostgreSQL credentials and JWT secret.

### 4. Create the database

Create a PostgreSQL database and execute the SQL statements in `schema.sql`.

### 5. Start the application

Development mode:

```bash
npm run dev
```

Production-style start:

```bash
npm start
```

## Automated Testing

The project uses Jest and Supertest for automated API testing.

Run the test suite:

```bash
npm test
```

Current automated test coverage includes:

- Home route response.
- Missing bookmark fields.
- Invalid event ID.
- Revoked device access.

Additional scenarios have also been manually tested using Postman, including duplicate uploads, conflicting payloads, user data isolation and interrupted-upload retries.

## Security Considerations

- Passwords and device secrets are hashed using bcrypt.
- JWT authentication protects user-specific routes.
- Device authentication is separate from user authentication.
- Parameterized SQL queries are used to reduce SQL injection risks.
- Device revocation prevents further authenticated uploads.
- Environment variables are used for sensitive configuration.

## Future Improvements

- Expand automated test coverage for interrupted uploads and idempotency.
- Add automated user data isolation tests.
- Improve test database cleanup and isolation.
- Add production deployment and HTTPS support.
- Add structured logging and monitoring.

## Author

**Prashant Padwal**

B.Tech Computer Science and Engineering

GitHub: https://github.com/PrashantBuildsX