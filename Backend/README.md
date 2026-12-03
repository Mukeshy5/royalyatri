# Royal Yatri API

## Local setup

1. Install and start MongoDB locally.
2. Copy `.env.example` to `.env` and set a private `ADMIN_EMAIL`, `ADMIN_PASSWORD`, and random `JWT_SECRET`. The working tree may already include a local `.env`; keep it out of version control.
3. From this directory, run `npm install` once and then `npm run dev`.
4. Open `http://localhost:5173/admin` after starting the frontend.

The API connects to the `royalyatri` database by default. Public trip enquiries, tour packages, and admin-managed invoices are stored in MongoDB. Admin sign-in uses an 8-hour bearer token; all enquiry and invoice management routes require it.

On startup, the backend creates the initial admin account from `ADMIN_NAME`, `ADMIN_EMAIL`, and `ADMIN_PASSWORD` if that email is not already registered. Additional admin accounts can only be created by an authenticated admin in the admin dashboard; passwords are hashed before they are stored.

## Backend structure

- `index.js` loads environment settings, connects to MongoDB, and starts the server.
- `app.js` configures Express middleware and mounts API routes.
- `routes/`, `controllers/`, and `models/` contain the HTTP endpoints, server-side validation/CRUD, and MongoDB schemas.
- `config/database.js` owns the MongoDB connection; `middleware/` contains database and admin-auth guards.
- The frontend only calls the API through `Frontend/src/services/api.js`; it does not connect to MongoDB or implement persistence.
- Enquiries, invoices, and invoice totals are written/managed server-side in MongoDB. `tourCatalogue.json` seeds missing tour-package documents when the backend starts; the packages API reads from MongoDB.

## Admin API

- `POST /api/admin/login`
- `POST /api/admin/accounts` (authenticated admin only)
- `GET /api/admin/enquiries`
- `PATCH` or `DELETE /api/admin/enquiries/:id`
- `GET`, `POST`, `PUT`, or `DELETE /api/admin/invoices/:id` (omit `:id` for list/create)

The public health check is `GET /api/health`; it reports the current database connection state.
