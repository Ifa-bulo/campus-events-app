# Campus Events API

NestJS REST API for campus events with request logging, timing, DTO validation, and JWT authentication. See the root README for full setup, authentication design, endpoint documentation and testing scenarios.

```bash
npm install
cp .env.example .env
npm run start:dev
```

API: `http://localhost:3001/api`  
Swagger: `http://localhost:3001/api/docs`

Set different `JWT_ACCESS_SECRET` and `JWT_REFRESH_SECRET` values in `.env`. Never commit `.env`.
