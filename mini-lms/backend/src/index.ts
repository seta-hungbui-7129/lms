import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import { PrismaClient } from '@prisma/client';

dotenv.config();

const app = express();
app.use(cors());
app.use(express.json());

export const prisma = new PrismaClient();

import parentsRouter from './routes/parents';
import studentsRouter from './routes/students';
import classesRouter from './routes/classes';
import subscriptionsRouter from './routes/subscriptions';

app.use('/api/parents', parentsRouter);
app.use('/api/students', studentsRouter);
app.use('/api/classes', classesRouter);
app.use('/api/subscriptions', subscriptionsRouter);
// Also needs to handle POST /api/classes/{class_id}/register which can be inside classesRouter
// Cancel registration: DELETE /api/registrations/{id} could be in registrationsRouter, let's just make it here or classesRouter.
import registrationsRouter from './routes/registrations';
app.use('/api/registrations', registrationsRouter);

const PORT = process.env.PORT || 3000;

app.listen(PORT, () => {
    console.log(`Server is running on port ${PORT}`);
});
