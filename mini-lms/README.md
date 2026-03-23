# Mini LMS (Learning Management System)

A fully-featured, comprehensive full-stack Mini LMS built with:
- **Backend:** Node.js (Express), Prisma ORM, PostgreSQL (TypeScript)
- **Frontend:** React, Vite (TypeScript)
- **DevOps:** Fully containerized with Docker and GitHub Actions CI readiness.

## 1. Project Overview
- **Parent & Student Management**: Seamless REST API management for students and their linked parents.
- **Class Scheduling**: Recurring time slots, subjects, and specific max student capacities.
- **Complex Registration Validation**: 
   - Capacity tracking (Rejects if the class is full)
   - Schedule conflicts (Rejects if overlapping `time_slots` on the same `day_of_week`)
   - Package verification (Rejects without active/valid subscriptions)
- **Subscription Tracking**: Validates `used_sessions` vs `total_sessions` upon registration.
- **Dynamic Cancellations**: Grace period rules automatically refund `used_sessions` if canceled >24hrs before the class.

---

## 2. Setup & How to Run the Project

### Prerequisites
Make sure your system has the modern `docker` and `docker compose` installed.
*(Note: Use `docker compose` with a space, not the older deprecated `docker-compose` dash script).*

### Running the Services
Start the PostgreSQL database, Backend API, and Frontend web server simultaneously:
```bash
# Inside the mini-lms directory
sudo docker compose up --build -d
```
*Wait ~10-15 seconds for the database and containers to become fully healthy.*

### Prepare the Database Requirements (First-Time Only)
Because the PostgreSQL container is fresh, you need to push the Prisma Schema to the database, and run the automated seed script to populate testing data.

1. **Deploy the schema:**
```bash
sudo docker compose exec backend npx prisma db push
```
2. **Seed the database (Creates Parents, Students, 100-session Premium Subscriptions, and Classes):**
```bash
sudo docker compose exec backend npx tsx prisma/seed.ts
```

### Accessing the App
Everything is now running locally:
- 🎨 **Frontend UI Table & Forms**: [http://localhost:3001](http://localhost:3001)
- ⚙️ **Backend REST APIs**: [http://localhost:3000/api](http://localhost:3000/api) *(You can hit this manually via cURL or Postman)*

---

## 3. GitHub & Git Tracking
If you ever want to push this project or move it around, it is nested carefully under your core `lms` tracking setup.

**To safely commit any future updates to GitHub:**
```bash
# Go up to the root tracked repository level
cd /home/hung/lms

# Add your changes inside mini-lms
git add mini-lms/

# Commit your feature patches
git commit -m "feat: added new LMS features"

# Push to your remote GitHub destination
git push origin main
```

*(Note: The `mini-lms` project does NOT maintain its own isolated `.git` footprint to prevent nested submodule conflicts with `github.com/seta-hungbui-7129/lms`)*.

---

## 4. Database Schema Map
- **Parent**: `id`, `name`, `phone`, `email`
- **Student**: `id`, `name`, `dob`, `gender`, `current_grade`, `parentId` -> (Links to Parent)
- **Class**: `id`, `name`, `subject`, `day_of_week`, `time_slot`, `teacher_name`, `max_students`
- **ClassRegistration**: `classId`, `studentId` -> (Intersection table)
- **Subscription**: `id`, `studentId`, `package_name`, `start_date`, `end_date`, `total_sessions`, `used_sessions`
