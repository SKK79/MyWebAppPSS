# Setting up My School App

## A. Put it online (web and mobile)
1. Upload everything in this folder to your GitHub repository `MyWebAppPSS` (keep the `assets` and `database` folders).
2. In the repository: Settings > Pages > Deploy from a branch > main, / (root) > Save.
3. Android (Chrome): open the link > menu > Add to Home screen / Install app.
4. iPhone (Safari): open the link > Share > Add to Home Screen.

## B. Turn on real logins
1. Create a free account and a new project at supabase.com.
2. SQL Editor > paste all of database/schema.sql > Run.
3. Authentication settings: turn OFF "Allow new users to sign up".
4. Authentication > Users > Add user (your own email and a strong password).
5. Table Editor > profiles > your row: set role to admin and type your name.
6. Copy the Project URL and the publishable (anon) key into config.js, then upload config.js again.

## Important
- Records typed into the management screens are still saved only in that browser. Moving them to the database is the next stage.
- Do not enter real student, parent or staff data until that stage is finished and tested.
- Get written approval from school management before collecting personal data, especially about children.
