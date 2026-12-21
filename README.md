# SVUPS Kids • GitHub and Cloudflare Free

This is a separate installation. No existing users, exam records, database credentials or passwords are included. Do not switch an ongoing exam to this address.

## Set up the free pilot

1. Sign in to the [Cloudflare dashboard](https://dash.cloudflare.com/) with the school account. Stay on Workers Free. Use dummy accounts until the school has reviewed hosting and privacy for children's data.
2. Under Workers & Pages, create a Worker from GitHub. Grant access only to nppadmasree/svups-cmkidslp-mocktest. Select main and use the repository root.
3. Name the Worker svups-kids. Use Node 24, build command `npm run build` and deploy command `npx wrangler deploy`. Disable preview builds for other branches. Keep the database binding DB. Wrangler can provision svups-exams automatically. If requested, select a new, empty D1 database dedicated to this portal. The app initializes the records table automatically.
4. Check the deployment and DB binding. Keep this same database across updates. Open the assigned HTTPS workers.dev address. The repository is public. Keep secrets, class lists and backups outside it.
5. In the deployed Worker's Settings → Variables and Secrets add a runtime Secret named FIRST_ADMIN_PASSWORD. Generate a unique random password of 24–40 characters in a password manager. Save it privately and deploy the secret. Never enter it in GitHub or a build log. On the portal choose Admin, use ID admin and sign in with this password. Only the first successful login initializes the school. Remove FIRST_ADMIN_PASSWORD from the Worker after that login, deploy the change and verify you can sign in again. Keep the password. Removing the secret does not reset it.
6. Add a test teacher and test students in Accounts. Try a scheduled paper, answering, grading and publishing results. Test simultaneous sign-ins and submissions at expected class size. On Android open the new URL directly in Chrome → ⋮ → Add to Home screen → Install if offered. Test reopening the app during a practice attempt. Internet access is required.

## Keep the cost at zero

Check Workers and D1 metrics after each trial. The free plan limits each request to 10 ms CPU and allows 100,000 Worker requests per day. D1 Free allows 5 million rows read and 100,000 written per day across the account and 500 MB per database. Dashboard refreshes can read many rows as records grow. Exceeding limits can interrupt exams. Keep a paper alternative. Cloudflare recommends a custom domain for production. Use the included address for a pilot.

Records persist separately from code deployments as long as you keep the same database. Seven days of D1 recovery history is separate from record retention. For a year of results, designate a staff member to export after each exam series, maintain dated encrypted copies outside GitHub and test recovery into a separate private database. On a trusted computer with Node 24, from a local repository checkout with the correct database ID run:

    npx wrangler login
    npx wrangler d1 export svups-exams --remote --output=../backup-YYYY-MM-DD.sql

Use a fresh date each time. The export includes private account and exam information. Restrict access and follow school retention rules.

## References

- https://developers.cloudflare.com/workers/ci-cd/builds/
- https://developers.cloudflare.com/workers/platform/limits/
- https://developers.cloudflare.com/d1/platform/pricing/
- https://developers.cloudflare.com/d1/platform/limits/
