# Three on Three

A mobile-first youth basketball tournament progressive web app proof of concept.

Project checkpoint and next steps: [project memory](docs/PROJECT_STATUS.md). Feature work is currently on hold while the user seeks client buy-in.

Planned stack: React, TypeScript, Vite, and Supabase.

The prototype will include a 70-team single-elimination tournament with play-ins, public bracket and game views, team and player statistics, photos, and role-based administration.

## Run the prototype

1. Install Node.js 22.18 or newer (Node 24 LTS recommended).
2. Open PowerShell in `C:\Projects\ThreeOnThree`.
3. Run `npm install` on a fresh checkout.
4. Run `npm run dev -- --port 5174`.
5. Open `http://localhost:5174` on the laptop.

For a phone preview, put the phone and laptop on the same Wi-Fi network, then use the Network URL printed by Vite. Allow Node.js through Windows Firewall on private networks if prompted. A local HTTP phone preview is for layout review; installation and production PWA behavior will require HTTPS in a later stage.

## What is ready for review

- Public tournament, games, and team screens with responsive phone navigation.
- Round-by-round, list, grid, and connected bracket views. The bracket supports regional focus, horizontal scrolling, and zoom.
- Six play-ins, 58 byes, a 64-team field, and 69 games overall.
- Local deterministic sample data: 70 teams, 280 fictional players, completed play-ins and round of 64, plus eight completed round-of-32 games.
- Game scores, matching player box scores, team fouls, and winner advancement.
- Team rosters, expandable player totals, team search, and favorites saved on the current browser.
- Each roster player has an illustrative sample portrait with a jersey number. Eight AI-generated portraits are reused across the fictional rosters.
- AI-generated basketball illustration, labeled as sample artwork. It is not a game photograph.

This is the first public-interface review stage. Authentication, database tables and policies, persistent tournament data, role management, score entry, uploads, the restricted **Make sample data** button, and PWA installation are still planned. The Staff access button explains this stage; it does not sign users in yet.

## Supabase

The requested administrator, statistician, and photographer test accounts and the future role-assignment page are documented in [staff roles](docs/staff-roles.md). These accounts have not been created or assigned roles yet.

The project is configured locally with its project URL and publishable key in ignored `.env.local`. A fresh checkout can copy `.env.example` to `.env.local` and fill in the publishable key. No database password or elevated Supabase key belongs in browser code or this repository.

The supplied configuration was checked against the Supabase Auth health endpoint. No tables, users, or tournament records were created. GitHub integration alone does not configure the browser app, create the schema, or host the frontend.

## Checks

```powershell
npm test
npm run build
npm run test:ui
```

Browser tests use installed Google Chrome on Windows; other platforms use Playwright Chromium (`npx playwright install chromium`). They emulate desktop, iPhone, and Android viewport sizes. Actual Safari and physical-device testing remain to be done. The test runner starts and stops its own local server on port 5174.

## Artwork

`public/images/courtside.webp` was generated with the built-in image generation tool. Its prompt is saved in `docs/artwork-prompt.txt`.

## Next review

Approve the public appearance and navigation before database and administration work. Hosting and GitHub Pages setup will follow in the publication stage.
