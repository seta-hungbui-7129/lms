# Mini LMS

A mini Learning Management System (LMS) web application.

## 1. Project Overview

This is a comprehensive full-stack solution built with Express/Prisma/PostgreSQL (Backend) and React/Vite (Frontend) with Docker support. It includes:

- **Parent / Student management**: Create/fetch parents and students.
- **Class scheduling**: View 7-day schedule with visual representation.
- **Subscription tracking**: Validating registrations against active subscriptions.

## 2. Setup Guide

```bash
git clone <repo>
cd mini-lms
docker-compose up --build
```
The Backend runs on `http://localhost:3000`
The Frontend runs on `http://localhost:3001`

**Apply Database Migrations:**
```bash
docker-compose exec backend npx prisma migrate deploy
```

## 3. API Examples

**Create Student:**
```http
POST /api/students
Content-Type: application/json

{
    "name": "John Doe",
    "dob": "2010-01-01",
    "gender": "Male",
    "current_grade": "5th",
    "parent_id": "parent_uuid_here"
}
```

**Get Classes For a Day:**
```http
GET /api/classes?day=Monday
```

## 4. Database Schema
- **Parent**: Core parent information (`name`, `phone`, `email`).
- **Student**: Tied to one `Parent`, contains `dob`, `gender`, `grade`.
- **Class**: Recurring time slots, subjects, and capacity logic.
- **ClassRegistration**: Mapping between `Class` and `Student`.
- **Subscription**: Package logic tracking `start_date`, `end_date`, and `used_sessions`.

## 5. Seed Data

We have created an automated seed script for this repository. 
You can seed basic mock data by executing the script locally.
