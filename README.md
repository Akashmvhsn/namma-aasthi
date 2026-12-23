# ನಮ್ಮ ಆಸ್ತಿ · Namma Aasthi

An OLX-style property marketplace for **Karnataka**, built with the MERN stack (MongoDB, Express, React, Node) and Socket.IO for real-time chat.
The theme uses the yellow–red Kannada flag colours, with Kannada labels and rotating Kannada quotes and proverbs (Kuvempu, Basavanna, B. M. Srikantaiah…).

## Features

| | |
|---|---|
| **Browse without login** | Home, search, filters, property details, seller profiles |
| **Login required for** | Posting ads, chat, seeing the seller's phone number, favourites |
| **Sign-up** | **User** or **Agent** account, name + **mobile number (mandatory)** + email (optional) + password |
| **Ad limit** | A user account can have **3 available ads** at a time. Sold and deleted ads don't count, hidden ones do. For a 4th, the site offers to switch to an agent account, which has no limit. Change the number with `USER_POST_LIMIT` in both `constants.js` files |
| **Hot areas & pincode** | 133 popular areas in 12 groups of cities, each with its pincode. Posting: tap an area and the district, taluk, locality and pincode are filled in (pincode is mandatory). Searching: by hot area, by pincode, or by district and taluk. With **Search by pincode** switched off in Admin → Features, the home search box asks: for **Buy**, a district first, then one of its hot areas (or its taluks when the district has only one hot area); for **Rent / Lease**, a hot city and one of its areas, **or** a district and one of its taluks. Ads still have a pincode |
| **Admin's own ads** | Ads posted by an admin show the phone number only; in-app chat is off and nothing says who posted them |
| **EMI calculator** | On every sale ad: monthly reducing balance, loan capped by RBI's loan-to-value limits (90% up to ₹30 lakh, 80% up to ₹75 lakh, 75% above), year-by-year table. Example rates and loan periods are at the top of `client/src/utils/emi.js`; review the rates when banks change them |
| **Sign-in** | **Mobile number OR email** with the same password |
| **Forgot password** | Login → *Forgot password?* An account with an email gets a 6-digit code by email (SMTP such as Gmail, or Brevo, see 3d), valid 15 minutes. An account without email (or a site without email set up) shows up in **Admin → Users → Asked for a new password**: the admin calls the registered mobile number and presses **Reset code**, and the user enters that code (valid 24 hours). Each code allows 5 wrong tries; a reset signs the account out on every other device |
| **Admin panel** | Separate login at `/admin/login` and dashboard at `/admin`: overview stats, moderate (hide/unhide/delete) listings, block/unblock/delete users. Regular users get "Access denied"; every admin API is checked on the server |
| **Super admin** | One account with full access to everything. In Admin → *Admins* it adds and removes admins and switches on what each one may do: see the numbers; see, hide or delete ads; see, block or delete users; give password reset codes; switch features; change the logo. Other admins only see the tabs and buttons they were given |
| **Email on the account** | Profile → *Email*: add, change or remove it with the account's password. It works for login and receives password reset codes |
| **Admin → Features** | On/off switches for what users see: chat, seller phone numbers, favourites, share buttons, posting by users, new sign-ups, agent accounts, videos, EMI calculator, maps, similar properties, the documents guide, search by pincode, home photo slider, hot areas, budget capsules, Kannada quotes and the ಕ → En button. Everything is on until switched off. The API also refuses the actions of a switched-off feature (chat, phone numbers, favourites, posting, sign-ups, agent accounts, videos, searching by pincode); admins can still post when posting is off. The same page has the **logo** used across the site (navbar, footer, home page, login, chat and admin panel): the flag with the Gandaberunda, the plain Karnataka flag, or the map of Karnataka in yellow and red |
| **Post property** | 5 short cards: type (with BHK and single floor / duplex / triplex for homes) → size, price & optional details → location → photos → title & contact. Types: apartment / flat, independent house / villa (one type), commercial space, site / plot, agricultural land. Homes (flat, house / villa) are priced by the **total only**. For sites, farm land and commercial space on sale the owner types the **price per sq.ft / acre / gunta…** and the total is worked out (or types the total and the price per unit is worked out). The title is written from the details and can be changed. **Max 10 photos + 1 video** (photos are compressed in the browser), optional map pin, edit, mark sold, hide, delete |
| **Storage** | Photos and videos go to **AWS S3** when `S3_BUCKET` is set (recommended, see 3c). Otherwise they're stored in MongoDB **GridFS** in the same Atlas database and streamed from `/api/media/:id` (with range support for video). Each file remembers where it lives, so switching storage never breaks old listings |
| **Farmers** | Agricultural land and farm houses in **acre / gunta / cent / hectare**, water source, soil, crops, RTC/Pahani, survey no., land conversion status, price per acre |
| **Filters** | District (all 31) → Taluk (239), **radius around a point** (near me / pick on map / taluk centre), **budget capsules** (under ₹5 / 10 / 20 / 25 / 50 lakh, or monthly amounts for rent; change them in `BUDGETS` in `client/src/data/constants.js`), price range, duplex / triplex, property age, site dimension (30×40…), area range in any unit, BHK (1RK…5+BHK), category, Sale/Rent/Lease, facing |
| **Chat** | (Not on ads posted by an admin.) Real-time buyer ↔ seller chat per property: typing indicator, read receipts ✓✓, online status, unread badges, Kannada quick replies, toast notifications |
| **Documents to check** | `/documents`: what to check before buying, renting or taking a property on bhogya in Karnataka, filtered by kind of property (sale deed and title chain, EC, e-Khata, tax receipt, RTC and mutation, survey sketch, conversion order, layout and building plans, OC, RERA, family tree, rent and bhogya agreements and more). Each has why it matters, where to get it (links to Kaveri, Bhoomi, e-Aasthi, e-Swathu, RERA and other official sites) and what to check, with a tick list remembered in the browser. **Sample papers** with numbered marks show where to look (made-up names and numbers, with a SAMPLE watermark). A long **note in Kannada and English can be read aloud** with the browser's own voice (free, nothing sent to a server): Kannada needs a Kannada voice on the device (Android with Google speech services, or Microsoft Edge); otherwise the page explains this and offers English. Linked from the home page, every ad, and the footer. General guidance, not legal advice: review the text in `client/src/data/documents.js` when rules or fees change |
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

The first admin is created from the command line; there is no public sign-up for admins.

```bash
npm run create-admin -- 9876543210 YourStrongPassword "Your Name"     # by mobile number
npm run create-admin -- admin@example.com YourStrongPassword "Admin"  # or by email
npm run create-admin -- 9876543210                                    # promote an existing user
```

Then open <http://localhost:5173/admin/login>. The password must be at least 8 characters.

Make your own account the super admin, who adds other admins (Admin → Users → *Make admin*) and chooses what each one may do (Admin → *Admins*):

```bash
npm run make-super-admin -- 9876543210                  # an account that already exists
npm run make-super-admin -- 9876543210 you@example.com  # and set its email
```

This is the only way to become super admin. Admins the super admin hasn't set access for, such as those made with `create-admin`, can do everything except manage admins.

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

## 3. Deploy: API on Render (free) + website on AWS S3

```
Browser ──► S3 (or CloudFront)   static React site (client/dist)
   └──────► Render               API + Socket.IO chat + photos/videos ──► MongoDB Atlas
```

Data lives in MongoDB and photos/videos in S3 (or GridFS), never on Render's disk, so nothing is lost when Render's free server sleeps and wipes it.

> **Storage budget:** without S3, photos and videos count against the free Atlas cluster's 512 MB. Photos are compressed in the browser (≈0.3–0.6 MB each) and videos are limited to `MAX_VIDEO_MB` (default 30 MB). The admin overview shows current usage.

### 3a. API on Render

1. **MongoDB Atlas** → Network Access → **Add IP Address → Allow access from anywhere (0.0.0.0/0)** (Render's free plan has no fixed IP).
2. Push the project to GitHub (`.env` files are git-ignored and never uploaded).
3. <https://render.com> (sign in with GitHub) → **New → Blueprint** → choose the repo ([render.yaml](render.yaml) deploys only the `server` folder). Fill in:
   - `MONGO_URI`: the same Atlas string as in `server/.env`
   - `CLIENT_URL`: your website address from step 3b, with no trailing slash, e.g. `http://namma-aasthi-web.s3-website.ap-south-1.amazonaws.com`. Add a CloudFront `https://…` URL too, comma-separated, if you use one.
4. Note the API URL Render gives you, e.g. `https://namma-aasthi-api.onrender.com`. Opening it shows `{"ok":true,…}`.

### 3b. Website on S3

1. Point the client at the API: copy `client/.env.production.example` to `client/.env.production` and set
   `VITE_API_URL=https://namma-aasthi-api.onrender.com` (your Render URL).
2. Build: `npm run build --prefix client` → creates `client/dist`.
3. AWS console → **S3 → Create bucket**, e.g. `namma-aasthi-web`, region **ap-south-1 (Mumbai)**. Untick **Block all public access**.
4. Bucket → **Properties → Static website hosting → Enable**. Set both the **Index document** and the **Error document** to `index.html`. The error document makes links like `/property/123` and `/admin` work.
5. Bucket → **Permissions → Bucket policy**:
   ```json
   { "Version": "2012-10-17", "Statement": [{ "Sid": "PublicRead", "Effect": "Allow", "Principal": "*",
     "Action": "s3:GetObject", "Resource": "arn:aws:s3:::namma-aasthi-web/*" }] }
   ```
6. Upload the **contents** of `client/dist` (not the folder itself), using the console's **Upload** or the AWS CLI:
   ```bash
   aws s3 sync client/dist s3://namma-aasthi-web --delete --exclude index.html --cache-control "public,max-age=31536000,immutable"
   aws s3 cp client/dist/index.html s3://namma-aasthi-web/index.html --cache-control "no-cache"
   ```
7. Open the **Bucket website endpoint** shown under Static website hosting (`http://namma-aasthi-web.s3-website.ap-south-1.amazonaws.com`).

**HTTPS (recommended):** the S3 website address is HTTP only. Browsers mark it "Not secure" and block the **Near me** location button. Put **CloudFront** in front:
origin = the S3 *website endpoint*, Viewer protocol = *Redirect HTTP to HTTPS*, Default root object = `index.html`, and Error pages: 403 and 404 → `/index.html` with response code 200.
Then add the `https://xxxx.cloudfront.net` address to `CLIENT_URL` on Render. After each re-upload, create an invalidation for `/index.html`.

### 3c. Photos & videos on S3 (recommended)

S3 costs about $0.025 per GB a month, and photos load straight from S3 even while the free API server is asleep.

1. **Bucket:** S3 → **Create bucket** `namma-aasthi-media`, in the same region as your website bucket (e.g. **ap-southeast-2** Sydney or **ap-south-1** Mumbai; `AWS_REGION` must match it). Use a **separate bucket from the website**: re-uploading the website with `--delete` would erase the photos. Don't put dots in the name. Untick **Block all public access**.
2. **Bucket → Permissions → Bucket policy** (anyone can view files under `media/`, nothing else):
   ```json
   { "Version": "2012-10-17", "Statement": [{ "Sid": "PublicReadMedia", "Effect": "Allow", "Principal": "*",
     "Action": "s3:GetObject", "Resource": "arn:aws:s3:::namma-aasthi-media/media/*" }] }
   ```
3. **An access key that can only use this bucket:** IAM → **Users → Create user** `namma-aasthi-api` (no console access) → **Add permissions → Create inline policy → JSON**:
   ```json
   { "Version": "2012-10-17", "Statement": [
     { "Effect": "Allow", "Action": ["s3:PutObject", "s3:DeleteObject"], "Resource": "arn:aws:s3:::namma-aasthi-media/media/*" },
     { "Effect": "Allow", "Action": "s3:ListBucket", "Resource": "arn:aws:s3:::namma-aasthi-media",
       "Condition": { "StringLike": { "s3:prefix": "media/*" } } }
   ] }
   ```
   Then open the user → **Security credentials → Create access key → Application running outside AWS**, and copy both values (the secret is shown only once).
4. **Render → Environment:** add `S3_BUCKET` = `namma-aasthi-media`, `AWS_REGION` = the bucket's region (e.g. `ap-southeast-2`), `AWS_ACCESS_KEY_ID`, `AWS_SECRET_ACCESS_KEY`, then save (Render redeploys). New photos and videos now go to S3.
   If the bucket is far from your users (e.g. Sydney for Karnataka), put **CloudFront** in front of it first and set `S3_PUBLIC_URL=https://xxxx.cloudfront.net`, so photos are cached in India. Do this before uploading or moving photos: each photo's address is saved when it's uploaded.
5. **Move existing photos and videos:** put the same four values in `server/.env` on your computer, then:
   ```bash
   cd server
   npm run migrate-uploads -- --dry-run   # shows what will move
   npm run migrate-uploads                # moves them to S3 and frees the space in MongoDB
   ```

The admin overview's **Photos & videos** tile shows S3 usage. To serve photos through CloudFront or your own domain, set `S3_PUBLIC_URL` (applies to new uploads).

### 3d. Forgot-password emails (optional)

Without email settings, forgot-password still works through the admin (see Features). There are two ways to send the codes by email. If both are set, SMTP is tried first and Brevo is used when SMTP fails; if every way fails, the user is sent to the admin instead.

**SMTP, e.g. a Gmail account.** Turn on 2-Step Verification for the Google account, create an **App Password** (Google Account → Security → App passwords), and set:
```
SMTP_HOST=smtp.gmail.com
SMTP_PORT=465
SMTP_USER=youraccount@gmail.com
SMTP_PASS=the 16-letter app password
```
Check them with `cd server && npm run test-mail`: it logs in and sends a test email to `SMTP_USER`. Gmail sends up to about 500 emails a day.
**Render's free plan blocks SMTP** (ports 465 and 587), so these work on your computer and on a paid Render instance, but not on Render Free. There, use Brevo:

**Brevo (free plan, sends over HTTPS, so it works on Render Free).**
1. Make a free account at brevo.com. Under **Senders, domains & dedicated IPs → Senders**, add and verify the address the emails come from.
2. Under **SMTP & API → API keys**, create a key.
3. **Render → Environment:** add `BREVO_API_KEY` (the key) and `MAIL_FROM` (the verified address); `MAIL_FROM_NAME` is optional. Save, and Render redeploys.

On your own computer with no email settings at all, the code is printed in the API's terminal instead of being emailed.

**Updating:** API → push to GitHub (Render redeploys automatically). Website → build again and re-upload (step 6).

**Admin:** the live API uses the same Atlas database, so an admin created locally with `npm run create-admin` or `npm run make-super-admin` works at `<your website>/admin/login`.

Free-plan behaviour: the API sleeps after 15 minutes without visitors, and the next visit takes about a minute to wake it. Paid plans don't sleep.

Single-server alternative (any Node host serving both API and website): `npm run build:deploy`, then `npm start`.

## How admin access is protected

- `role` (`user` / `admin`) is stored on the user in MongoDB and can't be set through any public API. Profile updates ignore it.
- `/api/admin/login` refuses accounts that aren't admins.
- Every `/api/admin/*` route runs `protect` + `requireAdmin`, which **re-reads the role from the database on every request**. Removing someone's admin access takes effect immediately, even with an old token.
- The admin UI is a separate, lazy-loaded bundle with its own layout. Non-admins who open `/admin` see "Access denied".
- `superAdmin` is set only by `npm run make-super-admin`. Only that account can add or remove admins, change their access, or give an admin a password reset code; no other admin can change, block or delete it.
- Each admin's `permissions` (`server/src/utils/permissions.js`) are checked on the server for every admin route, so hiding a button isn't the only protection. A change applies to their next request.
- Changing an account's email needs its password, because reset codes go to that email.
- Admins can't block or delete themselves, and an admin must lose admin access before being blocked or deleted.
- Blocking a user logs them out (including live chat), stops sign-in and hides all their ads until they're unblocked. Hidden ads keep the admin's note, which the owner can see.

## Project structure

```
server/src
  index.js               HTTP + Socket.IO bootstrap
  app.js                 Express app (helmet, cors, routes, serves client/dist)
  data/karnataka.js      31 districts, taluks, HQ coordinates
  data/hotAreas.js       hot cities and areas with pincodes and map positions
  data/constants.js      enums, area-unit conversions (1 acre = 40 gunta = 43,560 sq.ft)
  models/                User (role, blocked), Property (2dsphere geo index, moderation flags), Conversation, Message
  controllers/           auth (phone/email login), property (filters + $geoNear radius search), user, chat, meta, admin
  services/postingService  how many ads an account may still post
  services/chatService   send / mark-read + socket emits / force-disconnect
  socket/index.js        JWT-authenticated sockets: messages, typing, presence
  middleware/            auth (protect / optionalAuth / requireAdmin), multer upload (10 images + 1 video), errors
  scripts/               createAdmin (create or promote an admin), makeSuperAdmin
  seed.js                demo data
client/src
  pages/                 Home, Properties, PropertyDetail, PostProperty, Chat, Auth, Account, Admin, Documents
  components/            Navbar, FilterPanel, LocationPicker (Leaflet), Gallery, PropertyCard, QuoteBanner, SiteLogo, DocPaper…
  hooks/useSpeech.js     reads text aloud (Web Speech API), one sentence at a time
  context/               AuthContext, SocketContext
  data/                  constants (Kannada labels), quotes, documents + docSamples (the documents guide)
```

## API overview

| Method | Path | Auth |
|---|---|---|
| POST | `/api/auth/register` `{ name, phone, email?, password, accountType?: user or agent }` | – |
| POST | `/api/auth/login` `{ identifier: phone or email, password }` | – |
| POST | `/api/auth/forgot-password` `{ identifier }` → `{ via: email or admin }`, `/api/auth/reset-password` `{ identifier, code, password }` | – |
| GET/PUT | `/api/auth/me` (changing `email` or the password needs `currentPassword`) | ✔ |
| GET | `/api/properties?area&pincode&district&taluk&listingType&category&bhk&levels&minPrice&maxPrice&minAge&maxAge&minArea&maxArea&areaUnit&dimension&facing&lat&lng&radius&q&sort&page` | – |
| GET | `/api/properties/:id`, `/api/properties/:id/similar` | – |
| GET | `/api/properties/:id/contact` | ✔ |
| GET | `/api/properties/quota` (`{ limit, used, canPost }`) | ✔ |
| POST / PUT | `/api/properties` (`multipart: data=<json>, images[], video`) | ✔ |
| PATCH / DELETE | `/api/properties/:id/status`, `/api/properties/:id` | owner |
| GET/POST | `/api/users/favorites[/:propertyId]` | ✔ |
| GET/POST | `/api/chat/conversations`, `/api/chat/conversations/:id/messages`, `/api/chat/conversations/:id/read`, `/api/chat/unread` | ✔ |
| GET | `/api/meta/locations`, `/api/meta/stats`, `/api/meta/features` (which features are on) | – |
| POST | `/api/admin/login` `{ identifier, password }` | admin only |
| GET | `/api/admin/stats`, `/api/admin/properties`, `/api/admin/users?reset=asked` | admin |
| POST | `/api/admin/users/:id/reset-code` → a one-time code to read out on a call | admin |
| GET / PATCH | `/api/admin/features` → the on/off switches (PATCH `{ "chat": false }`) | admin |
| PATCH | `/api/admin/logo` `{ "logo": "emblem" }` (or `flag`, `map`) | admin |
| PATCH / DELETE | `/api/admin/properties/:id` `{ adminHidden, adminNote }`, `/api/admin/users/:id` `{ blocked }` | admin |
| PATCH | `/api/admin/users/:id` `{ role, permissions }` | super admin |

Socket events: `message:send` (with ack), `message:new`, `typing`, `conversation:read`, `messages:read`, `presence`, `presence:query`.

## Notes

- Maps use free **OpenStreetMap** tiles and **Nominatim** place search (no API key). For high traffic, switch to a commercial tile or geocoding provider; their free usage policies limit heavy use.
- Taluk list follows the latest reorganisation (31 districts including Vijayanagara and Bengaluru South (Ramanagara)). Edit `server/src/data/karnataka.js` if the government adds more taluks.
- Pincodes were checked against the GeoNames copy of the India Post list; area positions come from OpenStreetMap. Add or change areas in `server/src/data/hotAreas.js`.
- Forgot password has no SMS option: SMS costs money per message. Email (Brevo) or the admin's call covers every account.

**ಸಿರಿಗನ್ನಡಂ ಗೆಲ್ಗೆ · ಜೈ ಕರ್ನಾಟಕ**
