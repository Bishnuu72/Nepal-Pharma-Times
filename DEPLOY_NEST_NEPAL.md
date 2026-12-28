# Deploying Nepal Pharma Times to Nest Nepal (cPanel)

This guide walks you through deploying **Nepal Pharma Times** (`nepalpharmatimes.com`) to **Nest Nepal** cloud hosting using GitHub + cPanel Terminal.

---

## Step 1: Push Your Local Code to GitHub

1. Create a new empty repository on GitHub (do **not** add a README or `.gitignore` on GitHub since they already exist locally).
2. From your local project root (`Nepal Pharma Times/`), run:

```bash
chmod +x scripts/push-to-github.sh scripts/deploy-nestnepal.sh
./scripts/push-to-github.sh "Initial production commit" https://github.com/YOUR_USERNAME/YOUR_REPO.git
```

For future updates, you only need:

```bash
./scripts/push-to-github.sh "Describe your changes"
```

> **Security:** `.gitignore` automatically excludes `server/.env`, `node_modules/`, `client/dist/`, and local uploads so your local passwords are never pushed to GitHub.

---

## Step 2: Create the MySQL Database in Nest Nepal cPanel

1. Log in to **Nest Nepal cPanel** → **MySQL® Databases** (or **Manage My Databases**).
2. Under **Create New Database**, enter a name (e.g., `nepalpharmatimesdb`). cPanel will prefix it with your username, such as `cpaneluser_nepalpharmatimesdb`.
3. Under **MySQL Users → Add New User**, create a database user (e.g., `cpaneluser_nptadmin`) with a strong password.
4. Under **Add User To Database**, select both the new user and database, click **Add**, and check **ALL PRIVILEGES** → **Make Changes**.

Keep these exact values handy:
- `DB_HOST`: `localhost` (or `127.0.0.1`)
- `DB_NAME`: `cpaneluser_nepalpharmatimesdb`
- `DB_USER`: `cpaneluser_nptadmin`
- `DB_PASSWORD`: *(your cPanel MySQL user password)*

---

## Step 3: Clone from GitHub in Nest Nepal cPanel Terminal

Open **cPanel → Terminal** and run:

```bash
cd ~
git clone https://github.com/YOUR_USERNAME/YOUR_REPO.git nepalpharmatimes
cd nepalpharmatimes
```

Create and edit your production `server/.env`:

```bash
cp server/.env.example server/.env
nano server/.env
```

Update these production values in `server/.env`:

```env
PORT=5001
NODE_ENV=production

DB_HOST=127.0.0.1
DB_PORT=3306
DB_USER=cpaneluser_nptadmin
DB_PASSWORD=YOUR_CPANEL_DB_PASSWORD
DB_NAME=cpaneluser_nepalpharmatimesdb

JWT_SECRET=paste_a_long_random_64_char_secret_here
JWT_EXPIRES_IN=7d

ADMIN_NAME=Nepal Pharma Admin
ADMIN_EMAIL=admin@nepalpharmatimes.com.np
ADMIN_PASSWORD=ChangeThisStrongPassword@2026

CORS_ORIGIN=https://nepalpharmatimes.com,https://www.nepalpharmatimes.com
CLIENT_URL=https://nepalpharmatimes.com
```

Save and exit `nano` (`Ctrl+O`, `Enter`, `Ctrl+X`).

---

## Step 4: Run the Deployment & Database Script

In the cPanel Terminal (inside `~/nepalpharmatimes`):

```bash
chmod +x scripts/deploy-nestnepal.sh
./scripts/deploy-nestnepal.sh
```

This script automatically:
1. Pulls the latest `main` branch from GitHub.
2. Installs `server/` production dependencies (`npm --prefix server install --omit=dev`).
3. Installs `client/` dependencies and builds `client/dist/` (`npm --prefix client run build`).
4. Runs `npm --prefix server run db:nestnepal` ([setupNestNepalDb.js](server/src/database/setupNestNepalDb.js)), which creates all 22 tables in your Nest Nepal MySQL database and seeds initial content + the admin account.
5. Touches `server/tmp/restart.txt` to reload Node.js.

*(If you ever want to run only the database table creation & seeding script manually: `npm --prefix server run db:nestnepal`.)*

---

## Step 5: Configure "Setup Node.js App" in Nest Nepal cPanel

1. Go to **cPanel → Setup Node.js App** → **Create Application**.
2. Fill in:
   - **Node.js version:** `20.x` (or latest 18+/20+ available)
   - **Application mode:** `Production`
   - **Application root:** `nepalpharmatimes/server`
   - **Application URL:** `nepalpharmatimes.com` (leave URI blank)
   - **Application startup file:** `src/server.js`
3. Click **Create** (and **Restart**).

Because `server/src/app.js` serves `client/dist` directly in production, visiting `https://nepalpharmatimes.com` will serve the React app, `/api/*` will hit Express + MySQL, `/uploads/*` will serve uploaded media, and `https://nepalpharmatimes.com/admin` will open the Admin Dashboard.

---

## Updating Later

1. **Locally:** `./scripts/push-to-github.sh "Updated blog and news"`
2. **In Nest Nepal cPanel Terminal:**
   ```bash
   cd ~/nepalpharmatimes && ./scripts/deploy-nestnepal.sh
   ```
