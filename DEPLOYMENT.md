# Deployment preparation

The app requires two web services and PostgreSQL. No cloud deployment has been created yet.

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
