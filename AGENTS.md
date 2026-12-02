# Project continuity

Read `docs/PROJECT_STATUS.md` before making changes. It records the implemented prototype, agreed requirements, test identities, remaining work, and the staged approval process.

As of December 2, 2026, the user is showing the prototype to the client to obtain buy-in. Feature implementation is on hold pending their return with feedback or an instruction to resume. Do not infer approval of later stages from earlier prototype approval.

The user wants numbered stages and approval between working pieces, plus clear instructions for setup and hosting. Progress independently within an approved piece; do not repeatedly ask for permission for routine edits and verification.

Use `C:\Projects\ThreeOnThree` for this app. `C:\Projects\ProjectFarPoint` is an authorized reference project for React/Supabase patterns. This app has its own Supabase project. Preserve the distinction between local demonstration data and working backend features.

Never commit `.env.local`, passwords, or elevated backend credentials. User role requirements are in `docs/staff-roles.md`; those roles and accounts have not been provisioned.
