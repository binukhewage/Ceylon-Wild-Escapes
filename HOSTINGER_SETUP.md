# CMS setup on Hostinger (Business Web Hosting, Node.js app)

The website now has an admin panel at **`/admin`** for the gallery, destinations and tours.
Content is stored in a MySQL database on your Hostinger plan, and uploaded photos are stored
in a folder on the same server. Nothing extra to pay for.

Do these steps once, in this order.

---

## 1. Create the MySQL database

1. hPanel → **Websites** → your site → **Dashboard** → **Databases** → **Management**
   (or search "MySQL" in hPanel).
2. Under **Create a new MySQL database and database user**, fill in:
   - Database name: `cwc` (Hostinger adds a prefix, e.g. `u123456789_cwc`)
   - Username: `cwc` (becomes e.g. `u123456789_cwc`)
   - Password: click **Generate**, then copy it somewhere safe.
3. Click **Create**.
4. Write down the **full** database name and username shown in the list (with the `u…_` prefix).

You do **not** need to create any tables. The app creates them and copies in the current
destinations, tours and gallery the first time it starts.

## 2. Create the uploads folder (outside the app)

Uploaded photos must live outside the app's folder, or a redeploy would delete them.

1. hPanel → **Files** → **File Manager**.
2. Go to your home folder (the top level, where you see `domains/`). Its path looks like
   `/home/u123456789/`. You can see the exact path in the File Manager address bar,
   or in hPanel → **Advanced → SSH Access** (the "username" is the `u123456789` part).
3. Create a new folder there called **`cwc-uploads`**.
   Its full path is then: `/home/u123456789/cwc-uploads`

## 3. Generate a session secret

On your computer, run:

```bash
openssl rand -hex 32
```

Copy the 64-character result. (Any random 32+ character string works.)

## 4. Add the environment variables

hPanel → **Websites** → your site → **Node.js** (the app's settings page) →
**Environment variables**. Add each of these:

| Name | Value |
|---|---|
| `DB_HOST` | `127.0.0.1` (do **not** use the `srvXXXX.hstgr.io` host) |
| `DB_PORT` | `3306` |
| `DB_NAME` | full database name from step 1, e.g. `u123456789_cwc` |
| `DB_USER` | full username from step 1, e.g. `u123456789_cwc` |
| `DB_PASSWORD` | the password from step 1 |
| `ADMIN_EMAIL` | the email your client will log in with |
| `ADMIN_PASSWORD` | a strong password for the client (12+ characters) |
| `SESSION_SECRET` | the value from step 3 |
| `ADMIN_NAME` | optional, name in the dashboard greeting (default `Roshan`) |
| `UPLOAD_DIR` | full path from step 2, e.g. `/home/u123456789/cwc-uploads` |

Never put these values in the code or in git.

## 5. Deploy

1. Push this branch to GitHub (or upload it the way you usually deploy).
2. In the Node.js app settings, trigger a **redeploy / rebuild** so it runs `npm install`
   and `npm run build` with the new variables.
   (New packages were added: `mysql2` and `sharp`.)
3. Wait for the build to show **completed**. If it fails, open the build log.

## 6. Check it works

1. Open `https://ceylonwildescapes.com/gallery`, `/destinations` and `/tours`. They should
   look exactly as before. (The first visit creates the tables and copies the content in.)
2. Open `https://ceylonwildescapes.com/admin` and log in with `ADMIN_EMAIL` / `ADMIN_PASSWORD`.
3. In **Gallery**, upload one test photo, check that it appears on `/gallery`, then delete it.
4. In hPanel → **Databases → phpMyAdmin** you can see the tables:
   `gallery_images`, `gallery_categories`, `destinations`, `tours`.

## 7. Backups

- Business plans include automatic backups (hPanel → **Files → Backups**). These cover both
  the database and the `cwc-uploads` folder.
- For extra safety, export the database every month or so: phpMyAdmin → select the
  database → **Export** → **Go**.

---

## Troubleshooting

| Problem | Fix |
|---|---|
| Public pages show an error after deploy | Check the `DB_*` variables. `DB_HOST` must be `127.0.0.1`. Redeploy after changing variables. |
| Can't log in at `/admin` | Check `ADMIN_EMAIL` / `ADMIN_PASSWORD` / `SESSION_SECRET` (secret must be 32+ characters). After 5 wrong tries you're locked out for 15 minutes. |
| Upload fails | Check `UPLOAD_DIR` is the full path and the folder exists. Photos must be under 25 MB. |
| Uploaded photos vanish after a redeploy | `UPLOAD_DIR` is pointing inside the app folder. Move it to `/home/u…/cwc-uploads`. |
| Need to change the client's password | Change `ADMIN_PASSWORD` in the environment variables and redeploy. |

## Local development

```bash
cp .env.example .env.local   # fill in a local MySQL database
npm run dev                  # http://localhost:3000/admin
```

Uploads go to `./uploads` locally (ignored by git).

---

## How the client uses it (quick guide)

- **Gallery**: pick a category → drag photos onto the box. Edit a title or category
  directly on a photo card. Use the arrows to change the order, untick "Show on website" to
  hide a photo, or use the bin icon to delete it. Manage the filter categories at the bottom.
- **Destinations / Tours**: click **Edit** on an item, change anything, then **Save changes**
  at the bottom. **Add new** creates a new one. Untick "Show on website" to hide it without
  deleting it.
- **Tour itinerary**: open a Part, then add, edit or reorder its days. Each day has
  paragraphs of activities.
- Changes appear on the website immediately after saving.
