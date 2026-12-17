# Royal Yatri API

## Local setup

1. Install and start MongoDB locally.
2. Copy `.env.example` to `.env` and replace the example values. Set a private `ADMIN_EMAIL`, a unique `ADMIN_PASSWORD` of at least 12 characters, and a random `JWT_SECRET` of at least 32 bytes. Keep `.env` out of version control.
3. From this directory, run `npm install` once and then `npm run dev`.
4. Open `http://localhost:5173/admin` after starting the frontend.

The API connects to the `royalyatri` database by default. Public trip enquiries, tour packages, and admin-managed invoices are stored in MongoDB. Admin sign-in uses a one-hour, HttpOnly session cookie; the JWT is not returned to JavaScript or stored in local storage. Admin mutations require a matching allowed `Origin`, and login attempts are rate-limited. Use HTTPS in production.

`CORS_ORIGIN` must list the exact frontend origin(s), comma-separated, without trailing slashes. The example allows local development and the canonical Royal Yatri domains; replace these with the origins actually serving the frontend. Set the same variable in the backend hosting environment and restart/redeploy the API after changing it. Admin cookies default to `SameSite=None; Secure` for HTTPS frontend origins and production, including when `NODE_ENV` is unset; local HTTP origins default to `SameSite=Lax`. Set `ADMIN_COOKIE_SAME_SITE` only when you need to override this behavior. Serve both production frontend and API over HTTPS.

After upgrading, sign in again: existing bearer tokens are no longer accepted.

On startup, the backend creates the initial admin account from `ADMIN_NAME`, `ADMIN_EMAIL`, and `ADMIN_PASSWORD` if that email is not already registered. Additional admin accounts can only be created by an authenticated admin in the admin dashboard; passwords are hashed before they are stored.

## Agents and NotesPoint

Deploy the updated API before publishing the admin frontend. The existing MongoDB connection stores contacts and notebook entries. All administrators share the directory, notes and payment history.

- `GET /api/admin/notebook` loads agents and entries, including their saved payment slips.
- `POST /api/admin/agents` assigns an agent ID. `PATCH /api/admin/agents/:id` updates contact details while preserving that ID.
- `POST /api/admin/notes` creates a normal note, an amount payable to an agent, or an amount collectible from an agent. `PATCH /api/admin/notes/:id` edits normal notes. `DELETE /api/admin/notes/:id` only removes entries with no payment history.
- `POST /api/admin/notes/:id/payments` records a completed payment or receipt in integer paise. The API checks the expected outstanding balance and the request ID before applying the payment and storing the slip in a single write.

**Confirm & print** records a payment you have already made or received. It does not transfer funds. Cancelling printing keeps the payment on record. Use **Payment slips** to print another copy without changing the balance.

Set `NOTEBOOK_TEST_MONGO_URI` to a local test MongoDB URI to include the NotesPoint integration test in `npm test`. It creates a temporary database with a random name and removes it after testing.

## Backend structure

- `index.js` loads environment settings, connects to MongoDB, and starts the server.
- `app.js` configures Express middleware and mounts API routes.
- `routes/`, `controllers/`, and `models/` contain the HTTP endpoints, server-side validation/CRUD, and MongoDB schemas.
- `config/database.js` owns the MongoDB connection; `middleware/` contains database and admin-auth guards.
- The frontend only calls the API through `Frontend/src/services/api.js`; it does not connect to MongoDB or implement persistence.
- Enquiries, invoices, and invoice totals are written/managed server-side in MongoDB. `tourCatalogue.json` seeds missing tour-package documents when the backend starts; the packages API reads from MongoDB.

## Admin API

- `POST /api/admin/login`
- `GET /api/admin/session` and `POST /api/admin/logout`
- `GET`, `POST`, `PATCH`, or `DELETE /api/admin/accounts` (authenticated admin only; omit `:id` for list/create)
- `GET /api/admin/enquiries`
- `PATCH` or `DELETE /api/admin/enquiries/:id`
- `GET`, `POST`, `PUT`, or `DELETE /api/admin/invoices/:id` (omit `:id` for list/create)
- `GET /api/admin/invoices/:id/pdf` downloads the A4 invoice PDF.

Invoice numbers are generated atomically by the backend and remain unchanged on edits. Invoice totals, GST, amount received, remaining balance, and payment status are validated/calculated server-side before invoice records are saved to MongoDB.

The public health check is `GET /api/health`; it reports the current database connection state.
