# Three on Three project memory

Last updated: December 2, 2026 (America/Los_Angeles).

## Current checkpoint

The user likes the public prototype and is presenting it to the client for buy-in. Pause feature implementation until the user returns with client feedback or asks to resume. This handoff was explicitly requested so future sessions can continue without reconstructing the conversation.

The user subsequently approved one visual correction for client review: replace orange interface accents with deep teal (`#0F766E`) and mint (`#5EEAD4`) on navy backgrounds. This limited styling change is authorized; later backend stages remain on hold. Original basketball artwork and team colors are retained.

## Locations and services

- Workspace: `C:\Projects\ThreeOnThree`.
- GitHub: `https://github.com/RiverTaig/ThreeOnThree`, branch `main`.
- Local Git authentication uses `RiverTaigDVG`, which accepted collaborator access to the repository owned by `RiverTaig`. Pushes work.
- Reference app: `C:\Projects\ProjectFarPoint`. The user authorized inspecting its code and configuration. It uses React, TypeScript, Vite, Supabase email/password sign-in, registration, and password recovery.
- This app uses a separate Supabase Free project named **Three on Three**, project reference `qdorxglcqiphogbdktdy`, in East US (Ohio), `us-east-2`.
- Project URL: `https://qdorxglcqiphogbdktdy.supabase.co`.
- The user connected the Supabase project's GitHub integration to this repository. This does not host the frontend or automatically implement the application's backend.
- The supplied publishable key and project URL are saved in ignored `.env.local`. Do not copy credentials into this document. `.env.example` describes the required variables.
- The Supabase Auth health endpoint returned HTTP 200 using the supplied configuration. There is no elevated database access configured for this agent.

## What is implemented

- React 19 / TypeScript / Vite public interface using local deterministic sample data.
- Responsive tournament, games, and team screens; bottom navigation on phones.
- Navy and teal styling with mint highlights on dark surfaces, team color accents, and a mint basketball icon. Buttons use deep teal with white text. The basketball illustrations retain their original colors.
- Round-by-round cards, list, grid, and connected bracket views.
- Bracket regional focus (North/South/East/West), horizontal scrolling, round focus, zoom, and SVG connectors based on game sources.
- Team search, game status filters, and browser-local team favorites.
- Game detail dialogs showing final scores, advancing winners, player box scores, team fouls, court number, and illustrative basketball artwork.
- Team detail dialogs showing wins, games played, points scored, four-player rosters, expandable tournament totals, and team games.
- Each roster player has an illustrative portrait and a team-colored jersey-number overlay. Eight generated portraits are reused across teams and disclosed as sample imagery.
- Fixed the oversized team badge in the team dialog and singular/plural game labels.
- Generated imagery and fonts are served from the app, without external font-loading dependencies.
- Supabase client configuration exists in `src/supabaseClient.ts` for subsequent integration.

### Sample tournament

- 70 unique teams using all 30 NBA names, all 32 NFL names, and eight MLB names. These are demonstration names, not official affiliations.
- Four fictional players per team: 280 players total, with boys' and girls' names.
- Six play-in games involving 12 teams; 58 teams receive byes into the 64-team field.
- Round names: **Play-in > 64 > 32 > 16 > 8 > 4 > 2**, then champion.
- Standard seeded 64-team bracket, with play-in winners filling seeds 59–64.
- 69 games overall. All six play-ins and 32 round-of-64 games are final, plus eight round-of-32 games: 46 completed games total.
- Player points sum to the displayed team scores; winners advance into the appropriate next-round games.
- Main data and generation logic: `src/tournament.ts`.

## What is not implemented yet

Be explicit about these limits when demonstrating the app:

- No tournament tables, storage buckets, row-level security policies, or staff accounts have been created in Supabase by this work.
- Public tournament records come from local code, not the database.
- Staff access currently opens an explanatory panel. It does not sign users in.
- No administrator controls, scheduling, score/stat editing, role management, camera/upload workflow, or persisted sample-data action yet.
- No real game photos; the gallery shows labeled illustrative artwork.
- No PWA manifest, service worker, offline cache, installation support, or production hosting yet.
- Actual iPhone Safari and Android-device testing remains outstanding. Browser tests emulate their screen sizes in Chrome.

## Confirmed requirements and decisions

- Working title: **Three on Three**.
- Primary audience: kids and parents browsing without sign-in; optimize for iPhone and Android while supporting laptops.
- Separate Supabase project preferred and now created. The earlier fallback of prefixed tables in ProjectFarPoint is no longer needed.
- Use the same email/password authentication approach as ProjectFarPoint.
- Clock-based games; exact duration, overtime, scoring conventions, and scheduling details remain to be settled.
- Prototype statistics: points, rebounds, assists, steals, blocks, and team fouls.
- Administrator: teams, players, bracket creation, scheduling, score/stat entry, staff-role assignment, and sample-data generation.
- Statistician: score and player-stat entry.
- Photographer: taking/selecting and uploading photos associated with games.
- An administrator must ultimately be able to assign different logins roles, including multiple roles where appropriate.
- Restrict **Make sample data** to the authenticated `rivermadsen23@gmail.com` owner account, with actual server-side authorization. Populate the same agreed 70-team scenario and partial tournament progression.
- User accepted illustrative basketball imagery and requested sample player portraits.
- User wants detailed setup instructions, GitHub Pages hosting guidance, and potentially a custom domain such as `3on3B-ball.app`. Domain availability has not been checked or purchased.
- Work in approved, numbered stages so the user can approve pieces individually. Do not ask repeatedly for routine actions within the approved scope.

## Test identities for the next stage

| Email | Role |
| --- | --- |
| RiverMadsen23@gmail.com | Administrator, including scheduling |
| RiverTaig@gmail.com | Statistician |
| rtaig@dvginteractive.com | Photographer |

These identities are recorded requirements; accounts and roles have not been provisioned. More detailed requirements are in `docs/staff-roles.md`.

Normalize email comparisons. Privileges should be associated with authenticated Supabase user IDs and enforced through database/storage policies. Bootstrap the initial administrator through trusted setup and a verified identity; do not treat browser-side email comparisons or editable signup metadata as authorization.

## Recommended next steps after client buy-in

Continue using the original stage numbers:

1. **Project inspection — complete.** Existing setup and ProjectFarPoint authentication patterns inspected; repository connected.
2. **Tournament and permissions design — initial decisions complete.** Confirm client feedback, game duration/scoring/overtime, seeding expectations, court/schedule needs, and any changes to roles before finalizing schema.
3. **Public prototype — implemented, awaiting client review.** Apply approved appearance/navigation feedback before backend work.
4. **Supabase foundation — next major implementation stage.** Prepare reviewable SQL migrations for tournaments, teams, players, games, game participants/source relationships, player statistics, photos, user profiles, and role assignments. Add public-read and authenticated staff-write policies, storage policies, and necessary constraints. Provide step-by-step SQL Editor instructions if trusted database execution is unavailable. Then connect public views to persisted data and implement email/password authentication and recovery.
5. **Tournament administration.** Implement team/player management, bracket creation for variable entrant counts with play-ins/byes, court/time scheduling, score/stat entry, and validated winner advancement. Define correction behavior so changing a completed score cannot silently corrupt downstream games.
6. **Staff roles and workflows.** Build the administrator-only **Staff & roles** page; provision/verify the three test identities; enable statistician controls and phone-friendly photographer upload/camera workflows. Enforce all writes in Supabase, not merely through hidden UI controls. Decide whether permissions should be tournament-wide or restricted to assigned games.
7. **Make sample data.** Add the owner-only action to persist teams, rosters, the complete bracket, partial results, and matching statistics. Keep generated sample records identifiable and avoid accidentally overwriting real tournament records. Clearly define whether reseeding replaces or creates a demo tournament.
8. **PWA and device validation.** Add manifest/icons, installability, suitable offline behavior, refresh/update behavior, and meaningful physical iPhone/Android testing. Determine how edits/uploads behave if connectivity is interrupted.
9. **Hosting and handoff.** Configure GitHub Pages build/deployment, check repository-subpath asset behavior, configure Supabase authentication redirect URLs, and provide instructions for HTTPS and a custom domain if requested. Hosting is not configured yet. The user should approve a concrete working piece before moving to the next stage.

## How to run and verify

From this workspace:

```powershell
npm run dev -- --port 5174
```

Open `http://localhost:5174`. For phone layout review, use Vite's Network URL on the same Wi-Fi; firewall access may need to be allowed for private networks. Local plain HTTP phone access does not validate PWA installability.

Checks:

```powershell
npm test
npm run build
npm run test:ui
```

Last verification: production build passed, four tournament tests passed, and six browser checks passed across desktop, iPhone-sized, and Android-sized layouts. Portrait cropping was subsequently adjusted without changing application logic; the final production build passed. No test rerun is necessary for this documentation-only checkpoint.

Playwright uses installed Chrome on Windows and port 5174. The configuration reuses a server already running on that port. Preserve user-owned processes. Mobile scrolling includes padding to prevent the fixed navigation from obscuring focused controls after reload.

## Useful files

- `README.md`: running the prototype and current limitations.
- `src/main.tsx`: public screens, dialogs, favorites, and bracket rendering.
- `src/styles.css`: responsive styling and mobile scroll spacing.
- `src/tournament.ts`: types, fixtures, seeded bracket, sample statistics.
- `src/supabaseClient.ts`: environment-based client setup, not yet used for tournament persistence.
- `docs/staff-roles.md`: test identities and role-management requirements.
- `docs/artwork-prompt.txt`: built-in image generation prompts and saved assets.
- `public/images/courtside.webp`: basketball illustration.
- `public/images/player-portraits.webp`: eight-portrait sprite sheet displayed using CSS background positioning.
- `tests/tournament.test.ts`: tournament invariants and box-score validation.
- `tests/browser/prototype.spec.ts`: public UI workflows, favorites persistence, bracket controls, and responsive layout checks.
- `.gitignore`: excludes dependencies, build output, `.env.local`, and browser-test artifacts.
