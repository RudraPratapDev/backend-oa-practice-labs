<div align="center">
  <h1>OA Practice Labs</h1>
  <p><strong>10 Realistic Backend Software Engineering Online Assessment (OA) Practice Projects</strong></p>
</div>

Welcome to the OA Practice Labs. This repository is designed to help developers prepare for the "Debugging + Feature Implementation" rounds of Software Engineering Online Assessments and technical interviews. 

In many modern technical interviews, you are provided with an existing codebase that contains silent bugs (race conditions, logical errors, inefficient queries) and are asked to diagnose them, fix them, and then implement a new feature.

This repository provides 10 isolated, fully-functioning backend APIs with deliberately planted bugs and feature requests to simulate this exact environment.

---

## Architecture & Tech Stack

Each lab is an independent backend project written in Node.js and Express. 
To provide well-rounded exposure, the labs alternate between two popular databases and ORMs:
- MongoDB (Mongoose)
- PostgreSQL (Prisma)

A centralized `docker-compose.yml` file is located at the root of the repository, which sets up all the necessary database instances (MongoDB and isolated Postgres databases for the Prisma labs).

---

## The Labs Overview

| Lab | Theme | Stack | Core Concepts |
|---|---|---|---|
| 01 | Movie Watchlist | MongoDB | Rate limiting, Caching, Array mutations |
| 02 | Expense Tracker | PostgreSQL | Soft deletions, Filtering, Middleware execution |
| 03 | Library System | MongoDB | Async unawaited DB writes, Next() bypass |
| 04 | Shopping Cart | PostgreSQL | Concurrency control, Read-modify-write races |
| 05 | Task Manager | MongoDB | Mixed types, Cache invalidation, Ownership |
| 06 | Hotel Booking | PostgreSQL | Transactions, Date boundaries, Overlap checks |
| 07 | Blog Platform | MongoDB | Atomic operators, Type coercion failures |
| 08 | Food Delivery | PostgreSQL | Promise arrays, Floating point precision issues |
| 09 | Event Tickets | MongoDB | Hooks, Parallel saves, Sequential race conditions |
| 10 | Social Media | PostgreSQL | Pagination limits, Unique constraints, N+1/OOM |

---

## Getting Started

To get the most out of these practice labs, we recommend treating them like real assessments.

### Step 1: Fork and Clone the Repository
Start by forking this repository to your own GitHub account so you can save your progress and commit your fixes.
```bash
git clone https://github.com/YOUR_USERNAME/oa-practice-labs.git
cd oa-practice-labs
```
If you prefer not to fork, you can clone the repository directly:
```bash
git clone https://github.com/YOUR_USERNAME/oa-practice-labs.git
```

### Step 2: Start the Databases
Ensure you have Docker installed on your machine. Start the required database containers from the root directory:
```bash
docker-compose up -d
```

### Step 3: Set Up a Lab
Navigate into any lab directory you wish to attempt:
```bash
cd lab-01-movie-watchlist
```
Install dependencies and configure your environment:
```bash
npm install
cp .env.example .env
```
*(Note: For PostgreSQL/Prisma labs, which are the even-numbered labs, you must run `npx prisma db push` to synchronize the schema before seeding).*

Seed the database with mock data:
```bash
npm run seed
```

### Step 4: Start the Timer
Give yourself 45 to 60 minutes to complete a lab.
1. Read the `README.md` inside the specific lab directory. It contains the QA Bug Reports (symptoms) and the Feature Request.
2. Start the server (`npm start`) and run the test suite (`npm test`).
3. Try to identify and fix the root causes of the bugs without referring to the solutions.
4. Implement the requested feature in the codebase.

### Step 5: Verify Your Solutions
The labs come with a Jest test suite. You can verify your work by running:
```bash
npm test
```
If the tests pass, you have successfully fixed the bugs and implemented the feature.

**Note:** Do not open the `.solution` directory or the `lab.test.js` files before attempting the lab. The tests explicitly reveal where the bugs are located and will compromise the debugging experience.

---

## Contribution
Contributions are welcome. If you find a typo, have a great idea for a new bug, or want to port these labs to another language (such as Python or Go), please submit a Pull Request.

## License
This project is open-source and available under the MIT License. Use it to ace your interviews, share it with your study groups, and help the community grow.
