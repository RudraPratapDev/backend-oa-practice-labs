## Project: Task/Todo Manager

This is a backend service for users to manage their tasks. Users can create tasks, update their status, and add subtasks.

## Setup Instructions
1. Ensure MongoDB is running (via `docker-compose up -d mongodb` in the root workspace).
2. Install dependencies: `npm install`
3. Seed the database: `npm run seed`
4. Start the server: `npm start`

## API Reference
Base URL: `http://localhost:3005`
Authentication: All routes require a `x-user-id` header (defaults to `user123`).

- **GET /api/tasks**
  - Fetches all tasks for the authenticated user.
- **POST /api/tasks**
  - Body: `{ "title": "New Task" }`
  - Creates a new task.
- **PATCH /api/tasks/:id/status**
  - Body: `{ "status": "DONE" }`
  - Updates the status of a task.
- **POST /api/tasks/:id/subtasks**
  - Body: `{ "subtaskTitle": "Subtask 1" }`
  - Adds a subtask to an existing task.

## Known Issues

The QA team has reported the following bugs when testing the API:

1. **Bug 1:** "When I call `POST /api/tasks/:id/subtasks`, it returns a success message and shows the subtask in the returned JSON. But if I restart the server or clear my cache and fetch my tasks again, the subtask is gone! It seems it's never actually saving to the DB."
2. **Bug 2:** "I can update the status of tasks that belong to *other users* using `PATCH /api/tasks/:id/status` if I know their task ID. It doesn't check if I own the task."
3. **Bug 3:** "When I create a new task using `POST /api/tasks`, it saves to the DB perfectly. However, when I immediately call `GET /api/tasks`, the new task is missing! It only appears if I restart the server. The `GET` endpoint seems to be returning old, stale data."

Your task is to find the root cause of these silent bugs and fix them.

## Feature Request

**Audit Log:**
We need to track who changes what. Implement an Audit Log feature.
1. Create an `AuditLog` Mongoose model (`src/models/AuditLog.js`).
   - Fields: `taskId` (ObjectId), `userId` (String), `action` (String - e.g., 'STATUS_CHANGED', 'SUBTASK_ADDED'), `timestamp` (Date).
2. Whenever a task's status is updated, or a subtask is added, insert a new record into the `AuditLog` collection.

## Constraints / Time-box
Suggested time limit: 45 minutes for debugging and feature implementation.
You can run `npm test` to verify your fixes and feature implementation.
