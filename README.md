# ನಮ್ಮ ಆಸ್ತಿ · Namma Aasthi

An OLX-style property marketplace for **Karnataka**, built with the MERN stack (MongoDB, Express, React, Node) and Socket.IO for real-time chat.
The theme uses the yellow–red Kannada flag colours, with Kannada labels and rotating Kannada quotes and proverbs (Kuvempu, Basavanna, B. M. Srikantaiah…).

## Features

| | |
|---|---|
| **Browse without login** | Home, search, filters, property details, seller profiles |
| **Login required for** | Posting ads, chat, seeing the seller's phone number, favourites |
| **Sign-up** | Name + **mobile number (mandatory)** + email (optional) + password |
| **Sign-in** | **Mobile number OR email** with the same password |
| **Admin panel** | Separate login at `/admin/login` and dashboard at `/admin`: overview stats, moderate (hide/unhide/delete) listings, block/unblock/delete users, grant or remove admin. Regular users get "Access denied"; every admin API is checked on the server |
| **Post property** | Sale / Rent / Lease (ಭೋಗ್ಯ), **max 10 photos + 1 video** (photos are compressed in the browser), map pin, edit, mark sold, hide, delete |
| **Storage** | Everything in MongoDB: photos and videos are stored with **GridFS** in the same Atlas database and streamed from `/api/media/:id` (with range support for video). No other cloud account is needed |
| **Farmers** | Agricultural land and farm houses in **acre / gunta / cent / hectare**, water source, soil, crops, RTC/Pahani, survey no., land conversion status, price per acre |
| **Filters** | District (all 31) → Taluk (239), **radius around a point** (near me / pick on map / taluk centre), price, property age, site dimension (30×40…), area range in any unit, BHK (1RK…5+BHK), category, Sale/Rent/Lease, facing |
| **Chat** | Real-time buyer ↔ seller chat per property: typing indicator, read receipts ✓✓, online status, unread badges, Kannada quick replies, toast notifications |
| **Extras** | Map view of results, favourites, similar properties, WhatsApp share, safety tips (Khata/RTC/EC), mobile bottom navigation |

## 1. Setup

Requires **Node 18.18+** (tested on Node 24).

```bash
npm run install:all          # installs root, server and client packages
```

### MongoDB

Copy `server/.env.example` to `server/.env` and set your Atlas connection string:

```
MONGO_URI=mongodb+srv://<db_user>:<db_password>@<your-cluster>.mongodb.net/props?retryWrites=true&w=majority
```

> The database name `/props` must come **before** the `?`. Passwords containing `@ : / ? # %` must be URL-encoded (`@` → `%40`).
> In Atlas → **Network Access**, allow your IP (or `0.0.0.0/0` while developing).

### Create your admin account

Admins can only be created from the command line; there is no public sign-up for admins.

```bash
npm run create-admin -- 9876543210 YourStrongPassword "Your Name"     # by mobile number
npm run create-admin -- admin@example.com YourStrongPassword "Admin"  # or by email
npm run create-admin -- 9876543210                                    # promote an existing user
```

Then open <http://localhost:5173/admin/login>. The password must be at least 8 characters. From the panel you can make other users admins.

## 2. Run (development)

```bash
npm run dev
```

- Frontend → <http://localhost:5173>
- Admin → <http://localhost:5173/admin/login>
- API → <http://localhost:5000/api/health>

Optional demo data (60 listings across Karnataka, including farm land):

```bash
npm run seed          # demo login: 6000000001 (or demo@nammaaasthi.local) / demo1234
npm run seed:clear    # removes the demo user and its listings
```

## 3. Deploy free for testing (Render + MongoDB Atlas)

One free Render web service runs everything: API, chat and the website. All data, including photos and videos, is in MongoDB, so nothing is lost when Render's free server sleeps and wipes its disk. Files: [render.yaml](render.yaml).

> **Storage budget:** the free Atlas cluster holds 512 MB in total. Photos are compressed in the browser (≈0.3–0.6 MB each) and videos are limited to `MAX_VIDEO_MB` (default 30 MB). The admin overview shows current usage.

1. **MongoDB Atlas** → Network Access → **Add IP Address → Allow access from anywhere (0.0.0.0/0)** (Render's free plan has no fixed IP).
2. **Push the project to GitHub** (`.env` files are git-ignored and are never uploaded):
   ```bash
   git init && git add . && git commit -m "Namma Aasthi"
   git branch -M main
   git remote add origin https://github.com/<you>/namma-aasthi.git
   git push -u origin main
   ```
3. **Render** (<https://render.com>, sign in with GitHub) → **New → Blueprint** → choose the repo. When asked, fill in
   `MONGO_URI`, the same Atlas string as in `server/.env` (with the real password).
   Render builds with `npm run build:deploy`, starts with `npm start`, and gives you `https://namma-aasthi.onrender.com` (or a similar URL).
4. **Admin**: if the live site uses the same Atlas database, the admin you created locally with `npm run create-admin` already works there.

Free-plan behaviour: the app sleeps after 15 minutes without visitors, and the next visit takes about a minute to wake it. Paid plans don't sleep.

Manual alternative (any Node host): `npm run build:deploy`, then `npm start` with the environment variables from `server/.env.example`.

## How admin access is protected

- `role` (`user` / `admin`) is stored on the user in MongoDB and can't be set through any public API. Profile updates ignore it.
- `/api/admin/login` refuses accounts that aren't admins.
- Every `/api/admin/*` route runs `protect` + `requireAdmin`, which **re-reads the role from the database on every request**. Removing someone's admin access takes effect immediately, even with an old token.
- The admin UI is a separate, lazy-loaded bundle with its own layout. Non-admins who open `/admin` see "Access denied".
- Admins can't demote, block or delete themselves, and the last admin can't be removed.
- Blocking a user logs them out (including live chat), stops sign-in and hides all their ads until they're unblocked. Hidden ads keep the admin's note, which the owner can see.

## Project structure

```
server/src
  index.js               HTTP + Socket.IO bootstrap
  app.js                 Express app (helmet, cors, routes, serves client/dist)
  data/karnataka.js      31 districts, taluks, HQ coordinates
  data/constants.js      enums, area-unit conversions (1 acre = 40 gunta = 43,560 sq.ft)
  models/                User (role, blocked), Property (2dsphere geo index, moderation flags), Conversation, Message
  controllers/           auth (phone/email login), property (filters + $geoNear radius search), user, chat, meta, admin
  services/chatService   send / mark-read + socket emits / force-disconnect
  socket/index.js        JWT-authenticated sockets: messages, typing, presence
  middleware/            auth (protect / optionalAuth / requireAdmin), multer upload (10 images + 1 video), errors
  scripts/createAdmin.js create or promote an admin
  seed.js                demo data
client/src
  pages/                 Home, Properties, PropertyDetail, PostProperty, Chat, Auth, Account, Admin
  components/            Navbar, FilterPanel, LocationPicker (Leaflet), Gallery, PropertyCard, QuoteBanner, KarnatakaFlag…
  context/               AuthContext, SocketContext
  data/                  constants (Kannada labels), quotes
```

## API overview

| Method | Path | Auth |
|---|---|---|
| POST | `/api/auth/register` `{ name, phone, email?, password }` | – |
| POST | `/api/auth/login` `{ identifier: phone or email, password }` | – |
| GET/PUT | `/api/auth/me` | ✔ |
| GET | `/api/properties?district&taluk&listingType&category&bhk&minPrice&maxPrice&minAge&maxAge&minArea&maxArea&areaUnit&dimension&facing&lat&lng&radius&q&sort&page` | – |
| GET | `/api/properties/:id`, `/api/properties/:id/similar` | – |
| GET | `/api/properties/:id/contact` | ✔ |
| POST / PUT | `/api/properties` (`multipart: data=<json>, images[], video`) | ✔ |
| PATCH / DELETE | `/api/properties/:id/status`, `/api/properties/:id` | owner |
| GET/POST | `/api/users/favorites[/:propertyId]` | ✔ |
| GET/POST | `/api/chat/conversations`, `/api/chat/conversations/:id/messages`, `/api/chat/conversations/:id/read`, `/api/chat/unread` | ✔ |
| GET | `/api/meta/locations`, `/api/meta/stats` | – |
| POST | `/api/admin/login` `{ identifier, password }` | admin only |
| GET | `/api/admin/stats`, `/api/admin/properties`, `/api/admin/users` | admin |
| PATCH / DELETE | `/api/admin/properties/:id` `{ adminHidden, adminNote }`, `/api/admin/users/:id` `{ role, blocked }` | admin |

Socket events: `message:send` (with ack), `message:new`, `typing`, `conversation:read`, `messages:read`, `presence`, `presence:query`.

## Notes

- Maps use free **OpenStreetMap** tiles and **Nominatim** place search (no API key). For high traffic, switch to a commercial tile or geocoding provider; their free usage policies limit heavy use.
- Taluk list follows the latest reorganisation (31 districts including Vijayanagara and Bengaluru South (Ramanagara)). Edit `server/src/data/karnataka.js` if the government adds more taluks.
- "Forgot password" isn't included because it needs an SMS or email provider.

**ಸಿರಿಗನ್ನಡಂ ಗೆಲ್ಗೆ · ಜೈ ಕರ್ನಾಟಕ**
