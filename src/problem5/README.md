# Problem 5: A Crude Server (Express.js & TypeScript CRUD API via Bun)

This is a clean, modular CRUD (Create, Read, Update, Delete) HTTP server built using **Express.js**, **TypeScript**, and **SQLite**, running on **Bun**.

---

## Folder Structure

```
src/problem5/
├── package.json
├── tsconfig.json
├── README.md
├── bruno/                       # Bruno API collection test suites
│   ├── bruno.json               # Bruno configuration
│   ├── Create Resource.bru
│   ├── List Resources.bru
│   ├── Get Resource.bru
│   ├── Update Resource.bru
│   └── Delete Resource.bru
├── src/
│   ├── index.ts                 # Server entry point
│   ├── db/
│   │   └── db.ts                # SQLite database helper & schema setup
│   ├── models/
│   │   └── resource.ts          # Resource interfaces and DTOs
│   ├── routes/
│   │   └── resource.ts          # Express routes mapping
│   └── controllers/
│       └── resource.ts          # CRUD controller actions
```

---

## Setup & Running

1. **Install dependencies:**
   Navigate to the `src/problem5` directory and run:
   ```bash
   bun install
   ```

2. **Run in development mode (with auto-reload):**
   ```bash
   bun run dev
   ```
   This runs the server directly from TypeScript using Bun's built-in engine, watching for modifications and listening on [http://localhost:8080](http://localhost:8080).

3. **Start the production server:**
   ```bash
   bun run start
   ```

4. **Type-check code (optional):**
   ```bash
   bun run build
   ```

---

## API Verification & Testing (Bruno CLI)

We use [Bruno](https://www.usebruno.com/) to automate endpoint tests.

### Running Automated API Tests

1. Start your local server:
   ```bash
   bun run dev
   ```
2. In a separate terminal tab, run:
   ```bash
   bun run test:api
   ```
   This will run all request tests (`Create`, `List`, `Get`, `Update`, `Delete`) in order and verify status codes and response bodies using assertions.

---

## API Endpoints & Usage Examples

### 1. Create a Resource
* **Endpoint:** `POST /api/v1/resources`
* **Command:**
  ```bash
  curl -X POST http://localhost:8080/api/v1/resources \
    -H "Content-Type: application/json" \
    -d '{"name": "Alpha Item", "description": "Primary resource description", "status": "active"}'
  ```

### 2. List Resources (with search and status filters)
* **Endpoint:** `GET /api/v1/resources`
* **Filters:** `?status=active` or `?search=Alpha`
* **Command:**
  ```bash
  curl -X GET "http://localhost:8080/api/v1/resources?status=active&search=Alpha"
  ```

### 3. Get Specific Resource
* **Endpoint:** `GET /api/v1/resources/:id`
* **Command:**
  ```bash
  curl -X GET http://localhost:8080/api/v1/resources/1
  ```

### 4. Update Resource Details
* **Endpoint:** `PUT /api/v1/resources/:id`
* **Command:**
  ```bash
  curl -X PUT http://localhost:8080/api/v1/resources/1 \
    -H "Content-Type: application/json" \
    -d '{"name": "Updated Alpha Item", "status": "inactive"}'
  ```

### 5. Delete a Resource
* **Endpoint:** `DELETE /api/v1/resources/:id`
* **Command:**
  ```bash
  curl -X DELETE http://localhost:8080/api/v1/resources/1
  ```
