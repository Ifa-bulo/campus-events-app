# Campus Fair API

NestJS API for the Campus Fair application. See the [root README](../README.md) for complete setup, REST endpoints, authorization rules, WebSocket events, environment variables, and testing instructions.

## Development

```bash
npm install
cp .env.example .env
npm run start:dev
```

## Verification

```bash
npm test
npm run build
```

API: `http://localhost:3001/api`  
Swagger: `http://localhost:3001/api/docs`  
Socket.IO namespace: `http://localhost:3001/events`
