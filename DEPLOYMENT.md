# Deployment preparation

The app is deployed to Railway with two web services and PostgreSQL.

- App: https://frontend-production-820681c3.up.railway.app
- Backend: https://backend-production-099db034.up.railway.app
- Railway project: https://railway.com/project/95ca21e1-eb2f-4b42-b0c1-bcc85a4861f9
- Source branch: `deploy/production-20261218` in `divyanshsharma31/OptiBench`
- Login credentials are in the local, untracked `DEPLOYMENT-CREDENTIALS.txt` file.

Verified the frontend login page, admin authentication, and authenticated dashboard endpoint (HTTP 200). The cloud database is newly provisioned; local employee/project records were not migrated.

## Backend

Build with `backend` as the Docker build context. Configure these service environment variables before starting:

- `SPRING_DATASOURCE_URL`: `jdbc:postgresql://HOST:PORT/DATABASE`
- `SPRING_DATASOURCE_USERNAME`: database username
- `SPRING_DATASOURCE_PASSWORD`: database password
- `JWT_SECRET`: a randomly generated secret of at least 32 bytes
- `GEMINI_API_KEY`: your API key, or an empty value to disable the configured key
- `CORS_ALLOWED_ORIGINS`: the exact HTTPS frontend origin
- `SPRING_JPA_SHOW_SQL`: `false`
- `SERVER_PORT`: the service's configured target port (container default: `8080`)
- `BOOTSTRAP_ADMIN_PASSWORD`, `BOOTSTRAP_HR_PASSWORD`, `BOOTSTRAP_RM_PASSWORD`: unique random initial account passwords

The production container requires initial passwords for `admin@company.com`, `hr@company.com`, and `rm@company.com`. Existing accounts are not overwritten. The demo password-reset endpoint is disabled by default. The Docker build replaces the development configuration with environment-based production configuration. The local application.properties still contains development credentials and an API key; remove these before publishing source and rotate the API key.

## Frontend

Build with `frontend` as the Docker build context. Set the build argument `VITE_API_URL` to the backend's HTTPS URL ending in `/api`. Route traffic to container port `80`. Nginx provides the React Router fallback for direct page links.

## Final verification

Verify the deployed login page, login API, authenticated dashboard, and a direct navigation to an application route. A newly provisioned database will not contain the local employee/project data; importing existing records is a separate step.
