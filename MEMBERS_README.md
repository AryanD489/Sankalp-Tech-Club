Members management (simple local implementation)

Overview
- A minimal members system was added using the existing `localStorage` mechanism.
- Admins and a special `master` user can add/edit/delete/reorder members from `admin-dashboard.html` (Members tab).
- Members are shown on both `about.html` and the new public `members.html`.

Fields stored per member
- erpId (unique)
- name
- type (student/admin/faculty/core/master)
- role (optional)
- department (optional)
- year (SY/TY - if student)
- email (optional)
- photo (URL - optional)

Where data is stored
- Users are stored in localStorage under key `sankalp_users` (managed by `auth.js`).
- Projects are unaffected and continue to use `sankalp_projects` (in `storage.js`).

Master user
- For privacy, there is no default master account included in the repository.
- To create a Master account privately, open your browser console on the site and:
  - Use the interactive helper (in-browser): run `createMasterInteractive()` and follow prompts.
  - Or run the console API directly: `addUser({ erpId: 'MAS001', password: 'yourPass', name: 'Your Name', type: 'master', role: 'Owner' })`.
- The master role has full privileges and bypasses type checks when accessing admin pages.
- Note: Creating master via the console stores the account only in your browser's localStorage (private to that browser instance).

Notes & limitations
- This is a local, client-side-only implementation (no server or database). Data is stored in the browser.
- Photo upload is not supported — provide a public image URL.
- For production, move user data and authentication to a secure backend.

If you'd like, I can:
- Add CSV import/export for bulk member changes
- Add image upload support (requires server or external file host)
- Add simple validation UI improvements

