# E-commerce API – POST /users

Integration test (real PostgreSQL, no mocks) + GitHub Actions CI.

## Run locally
1. Start PostgreSQL and create a DB: `CREATE DATABASE ecommerce_test;`
2. (Optional) set `DATABASE_URL` (default: postgres://postgres:postgres@localhost:5432/ecommerce_test)
3. `npm install`
4. `npm test`
