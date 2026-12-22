# Same-origin demo hosting

1. Create a [free Atlas cluster](https://www.mongodb.com/docs/atlas/tutorial/deploy-free-tier-cluster/) and database user limited to read/write on splitstay. Copy the driver URI, set the database name to splitstay, and URL-encode credentials.
2. Connect the repository to a [Render free web service](https://render.com/docs/free). Use Node 26, build command `npm ci --include=dev && npm run build` and start command `npm start`. Allow the service's outbound IP ranges in Atlas.
3. Configure NODE_ENV=production, MONGO_URI, ORIGIN (exact HTTPS service origin without a trailing slash) and JWT_SECRET in Render. Generate the secret locally with `node -e "console.log(require('node:crypto').randomBytes(48).toString('hex'))"`. Keep these values out of source control. Use the platform PORT.
4. Deploy and verify registration, second-browser join and settlement. Check for a Secure, HttpOnly session cookie. Free services can sleep. In-memory throttling resets on restart and proxies may share a limit. Confirm proxy handling before wider use.

For local Atlas testing copy .env.example to .env, configure the same values for localhost, build and run npm start. Hosting has not been tested with a live Atlas account.
