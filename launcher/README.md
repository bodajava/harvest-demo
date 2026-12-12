# Abdelrhman FP&A Launcher

Desktop control panel for Abdelrhman FP&A — manages licensing, server, and database.

## Setup

### 1. Create license tables in MariaDB

```sql
-- Run once on the database:
SOURCE backend/prisma/migrations/license_tables.sql;
```

Or via command line:
```bash
mysql -u root -p abdelrhman_fpa < ../backend/prisma/migrations/license_tables.sql
```

### 2. Run the launcher (development)

```bash
npm run dev          # any platform
./launch.sh          # macOS / Linux — installs deps + compiles first
launch.bat           # Windows    — same
```

### 3. Build installers

```bash
npm run dist:launcher:win     # .exe  (NSIS)
npm run dist:launcher:mac     # .dmg + .zip  (arm64 + x64)
npm run dist:launcher:linux   # .AppImage + .deb  (x64 + arm64)
```

Output lands in `release/launcher/`. electron-builder can only produce a
macOS build **on** macOS, so a full three-platform release needs either a Mac
plus a Windows machine, or a CI matrix.

## Platform support

| | Windows | macOS | Linux |
|---|---|---|---|
| Launcher UI | ✅ | ✅ | ✅ |
| Backend + frontend serving | ✅ | ✅ | ✅ |
| Backup / restore / repair | ✅ | ✅ | ✅ |
| Browser app-window launch | ✅ | ✅ | ✅ |
| MariaDB | **bundled** | system install | system install |

### The MariaDB difference

Windows builds ship a MariaDB server under `resources/mariadb`, so the app is
fully self-contained. Server binaries are not portable across platforms, so on
macOS and Linux the launcher instead locates an existing MariaDB installation
(Homebrew first, then `/usr/local` and `/usr`) and starts **its own** server
process from those binaries — with its own data directory under the app's
userData folder, its own socket, and its own port (3307).

Any MariaDB or MySQL the user already runs is left completely untouched.

Install the prerequisite with:

```bash
brew install mariadb                 # macOS
sudo apt install mariadb-server      # Debian / Ubuntu
sudo dnf install mariadb-server      # Fedora / RHEL
```

If no installation is found, the launcher reports it on the boot screen and
links to the MariaDB download page rather than failing silently.

## License Server

The license endpoints are served by the NestJS backend:

| Endpoint | Description |
|----------|-------------|
| `POST /api/license/activate` | Activate a key on a machine |
| `POST /api/license/verify` | Verify token on startup |
| `POST /api/license/deactivate` | Remove activation |
| `GET /api/license/admin/list` | List all keys (admin JWT required) |
| `POST /api/license/admin/create` | Create new license key |
| `POST /api/license/admin/revoke/:key` | Revoke a key |

## Generate a license key (admin)

```bash
curl -X POST http://localhost:3001/api/license/admin/create \
  -H "Authorization: Bearer <admin-jwt>" \
  -H "Content-Type: application/json" \
  -d '{"customerName":"Client Co","customerEmail":"client@example.com","plan":"pro","maxActivations":1}'
```
