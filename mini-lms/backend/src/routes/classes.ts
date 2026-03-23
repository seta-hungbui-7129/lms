import { Router } from 'express';
import { prisma } from '../index';

const router = Router();

router.post('/', async (req, res) => {
    try {
        const { name, subject, day_of_week, time_slot, teacher_name, max_students } = req.body;
        const cls = await prisma.class.create({
            data: { name, subject, day_of_week, time_slot, teacher_name, max_students }
        });
        res.status(201).json(cls);
    } catch (error: any) {
        res.status(400).json({ error: error.message });
    }
});

router.get('/', async (req, res) => {
    try {
        const { day } = req.query;
        const whereClause = day ? { day_of_week: String(day) } : {};
        const classes = await prisma.class.findMany({
            where: whereClause,
            include: { registrations: { include: { student: true } } }
        });
        res.json(classes);
    } catch (error: any) {
        res.status(400).json({ error: error.message });
    }
});

router.post('/:class_id/register', async (req, res) => {
    try {
        const classId = req.params.class_id;
        const { student_id } = req.body;

        // 1. Capacity check
        const targetClass = await prisma.class.findUnique({
            where: { id: classId },
            include: { registrations: true }
        });

        if (!targetClass) return res.status(404).json({ error: 'Class not found' });
        if (targetClass.registrations.length >= targetClass.max_students) {
            return res.status(400).json({ error: 'Class is full' });
        }

        // 2. Schedule conflict
        const studentRegistrations = await prisma.classRegistration.findMany({
            where: { studentId: student_id },
            include: { class: true }
        });

        const hasConflict = studentRegistrations.some((reg: any) => 
            reg.class.day_of_week === targetClass.day_of_week &&
            reg.class.time_slot === targetClass.time_slot
        );

        if (hasConflict) {
            return res.status(400).json({ error: 'Schedule conflict, student has another class at this time' });
        }

        // 3. Subscription validation
        const currentDate = new Date();
        const activeSub = await prisma.subscription.findFirst({
            where: {
                studentId: student_id,
                start_date: { lte: currentDate },
                end_date: { gte: currentDate },
                used_sessions: { lt: prisma.subscription.fields.total_sessions }
            }
        });

        if (!activeSub) {
            return res.status(400).json({ error: 'No active subscription or no sessions left' });
        }

        // Process registration and consume session
        const [, registration] = await prisma.$transaction([
            prisma.subscription.update({
                where: { id: activeSub.id },
                data: { used_sessions: { increment: 1 } }
            }),
            prisma.classRegistration.create({
                data: { classId, studentId: student_id }
            })
        ]);

        res.status(201).json(registration);
    } catch (error: any) {
        res.status(400).json({ error: error.message });
    }
});

export default router;
