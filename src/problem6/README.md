# Problem 6: Scoreboard Architecture Specification

## Overview

This document specifies the software architecture for the **Real-Time Scoreboard Module** on the backend application server. The module is responsible for managing user scores, serving a real-time leaderboard (top 10 scores), and preventing unauthorized score manipulation from malicious users.

---

## System Architecture

The architecture utilizes a combination of a traditional relational database (for persistent, transactional accuracy) and an in-memory cache (Redis) utilizing a Sorted Set (`ZSET`) data structure to ensure low-latency leaderboard updates and scalable WebSocket-driven real-time pushes.

![Scoreboard Architecture](architecture.svg)

---

## Core Features

1. **Top 10 Live Leaderboard:** Serves a dynamic view of the top 10 users with the highest scores.
2. **Real-Time updates:** Automatically pushes updates to connected clients using WebSockets or Server-Sent Events (SSE) whenever the leaderboard changes.
3. **Secure Score Increments:** Uses cryptographic signatures (HMAC) to prevent client-side spoofing.
4. **Idempotency & Replay Protection:** Ensures each action only increments the score once using unique action tokens (nonces) and timestamp validation.

---

## Detailed Execution Flow

### 1. User Action & Request Authorization
When a user completes an action in the application client:
1. The game/action engine validates the action client-side.
2. The client constructs a secure payload containing the `userId`, `actionId`, `timestamp`, and a cryptographic `signature`.
3. The client dispatches a `POST` request to `/api/v1/scores`.

### 2. Validation & Security Processing
Upon receiving the score update request, the **API Gateway/Server Middleware** performs the following:
1. **Authentication:** Validates the user's active session token (JWT) to establish identity.
2. **Rate Limiting:** Checks the user's request limit against a Redis-backed rate limiter.
3. **Signature Verification:** Computes the HMAC-SHA256 hash of the payload using a shared server secret key and matches it with the request's `X-Signature` header.
4. **Replay Attack Prevention:**
   - Validates that the payload's `timestamp` is within a 5-minute drift window.
   - Checks if the unique `actionId` (nonce) has already been processed in the idempotency database or Redis cache. If it has, the request is rejected as a duplicate.

### 3. Database & Cache Persistence
Once validated:
1. The server executes a database transaction:
   - Increments the user's score in the `users` table.
   - Log the processed `actionId` in the `processed_actions` table to guarantee idempotency.
2. The server updates the user's score in the Redis Sorted Set (`scores:leaderboard`) using the `ZINCRBY` or `ZADD` command.

### 4. Real-Time Broadcaster
1. If the score change alters the top 10 leaderboard, the backend server publishes a notification payload to a Redis Pub/Sub channel (`leaderboard:updates`).
2. The WebSockets/SSE server nodes subscribed to the channel receive the notification, fetch the fresh top 10 scores using `ZREVRANGE scores:leaderboard 0 9 WITHSCORES`, and broadcast the updated list to all active client connections.

---

## API Endpoints

### 1. Update Score
* **Endpoint:** `POST /api/v1/scores`
* **Headers:**
  * `Authorization: Bearer <JWT_TOKEN>`
  * `X-Signature: <HMAC_SHA256_HASH>`
* **Request Body:**
  ```json
  {
    "actionId": "uuid-v4-action-token",
    "timestamp": 1792138292
  }
  ```
* **Response:**
  * `200 OK`
    ```json
    {
      "success": true,
      "message": "Score updated successfully",
      "newScore": 1250
    }
    ```
  * `401 Unauthorized` (Invalid JWT token)
  * `403 Forbidden` (Invalid cryptographic signature or action nonce already processed)
  * `429 Too Many Requests` (Rate limit exceeded)

### 2. Fetch Leaderboard (Polling Fallback)
* **Endpoint:** `GET /api/v1/scores/leaderboard`
* **Response:**
  * `200 OK`
    ```json
    {
      "leaderboard": [
        { "rank": 1, "username": "player_one", "score": 9500 },
        { "rank": 2, "username": "player_two", "score": 8800 }
      ]
    }
    ```

### 3. Real-Time WebSockets
* **Endpoint:** `WS /api/v1/scores/live`
* **Protocol:** WebSocket (or SSE `/api/v1/scores/stream`)
* **Event Pushed on Update:**
  ```json
  {
    "event": "leaderboard_update",
    "data": [
      { "rank": 1, "username": "player_one", "score": 9500 },
      { "rank": 2, "username": "player_two", "score": 8820 }
    ]
  }
  ```

---

## Database Schemas

### Relational Database (SQL)

```sql
CREATE TABLE users (
    id SERIAL PRIMARY KEY,
    username VARCHAR(50) UNIQUE NOT NULL,
    score INT DEFAULT 0,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE processed_actions (
    action_id VARCHAR(64) PRIMARY KEY, -- Prevents duplicate scoring
    user_id INT REFERENCES users(id),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_users_score ON users(score DESC);
```

### Cache Store (Redis)
* **Data Structure:** Sorted Set (`ZSET`)
* **Key:** `scores:leaderboard`
* **Value (Member):** `user_id` (or `username`)
* **Score:** `score` (integer value representing user's current score)

---

## Engineering Recommendations & Future Improvements

1. **Write Queuing (Async Buffering):**
   If score update volume spikes significantly (e.g., millions of concurrent users playing a game), writing directly to a relational database synchronously will lock tables and cause latency.
   * **Improvement:** Push verified score updates into a message broker (e.g., Kafka or RabbitMQ) and process writes to the database asynchronously in batched database workers, while updating the Redis cache synchronously so the frontend remains fast.

2. **Distributed WebSocket Scaling:**
   As the number of connected users grows, a single WebSocket server cannot handle all connections.
   * **Improvement:** Deploy WebSockets behind a load balancer and use a shared Redis Pub/Sub adapter to sync broadcasts across clustered WebSocket server nodes.

3. **Separate Action Validation Service:**
   Instead of trusting the client payload entirely, separate the score updates from action validation. The client sends a request to an Action Validator service. Once validated, that service securely updates the score server-to-server.
