# Database Module (`database/`)

This directory encapsulates MongoDB Atlas connectivity and non-destructive schema seeding for **IT SOLUTION ZONE BHOPAL**.

## MongoDB Atlas Configuration

Credentials must be kept strictly inside `backend/.env` (never committed to Git or placed in `frontend/` or `admin/`):

```env
MONGO_URI=mongodb+srv://<username>:<db_password>@cluster0.mongodb.net/itsolutionzone?retryWrites=true&w=majority
```

## Collections

- `admins` — Admin portal accounts (bcrypt hashed passwords, expiring SHA-256 reset tokens)
- `products` — IT hardware catalog with categories, brands, specs, pricing, and stock
- `categories` — Product category taxonomy
- `services` — IT infrastructure & AMC service offerings
- `enquiries` — Customer quotation, government GeM, corporate, and support enquiries
- `partners` — Trusted technology partners (HP, Dell, LG, Syrotech, PeopleLink, ProDot)
- `media` — Uploaded & registered image library metadata
- `websitesettings` — Company profile, WhatsApp configuration, hero/about copy, and social links

## Non-Destructive Default Seeding

Running the safe seeder inserts missing default categories, services, partners, and initial settings without ever deleting or overwriting existing records:

```bash
cd database
npm run seed
```
