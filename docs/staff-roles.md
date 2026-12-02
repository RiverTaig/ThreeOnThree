# Staff accounts and permissions

These are the user's requested test identities for the next authentication stage. They are requirements, not active Supabase accounts or current permissions.

| Email                    | Initial role  | Responsibilities                                                                                             |
| ------------------------ | ------------- | ------------------------------------------------------------------------------------------------------------ |
| RiverMadsen23@gmail.com  | Administrator | Teams, rosters, bracket creation, scheduling, all scores/statistics, sample data, and staff role assignments |
| RiverTaig@gmail.com      | Statistician  | Enter scores and player statistics for games                                                                 |
| rtaig@dvginteractive.com | Photographer  | Take/select and upload game photographs                                                                      |

Public visitors can browse without signing in.

## Administration page

Provide an administrator-only **Staff & roles** page that lists registered users, lets the administrator find a user by email, assigns or removes statistician/photographer roles, and shows the resulting access. Support multiple roles per user. Role changes must persist in Supabase and be enforced by database and storage policies. Scheduling controls belong to the administrator workflow.

Use ProjectFarPoint's email/password authentication pattern. Normalize email comparisons to lowercase. Bootstrap the initial administrator using a verified identity through trusted database setup, then associate permissions with the Supabase user ID. Never grant privileges based solely on a client-side email comparison or editable signup metadata. The two other verified test identities can receive their roles through the admin page.

No emails have been sent, user accounts created, or roles assigned yet. The public prototype's Staff access panel remains an explanation of the forthcoming functionality.
