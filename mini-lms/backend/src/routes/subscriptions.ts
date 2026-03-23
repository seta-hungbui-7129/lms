import { Router } from 'express';
import { prisma } from '../index';

const router = Router();

router.post('/', async (req, res) => {
    try {
        const { student_id, package_name, start_date, end_date, total_sessions } = req.body;
        const sub = await prisma.subscription.create({
            data: {
                studentId: student_id,
                package_name,
                start_date: new Date(start_date),
                end_date: new Date(end_date),
                total_sessions,
                used_sessions: 0
            }
        });
        res.status(201).json(sub);
    } catch (error: any) {
        res.status(400).json({ error: error.message });
    }
});

router.patch('/:id/use', async (req, res) => {
    try {
        const sub = await prisma.subscription.findUnique({ where: { id: req.params.id } });
        if (!sub) return res.status(404).json({ error: 'Subscription not found' });
        if (sub.used_sessions >= sub.total_sessions) return res.status(400).json({ error: 'No sessions left' });

        const updated = await prisma.subscription.update({
            where: { id: req.params.id },
            data: { used_sessions: { increment: 1 } }
        });
        res.json(updated);
    } catch (error: any) {
        res.status(400).json({ error: error.message });
    }
});

router.get('/:id', async (req, res) => {
    try {
        const sub = await prisma.subscription.findUnique({
            where: { id: req.params.id },
            include: { student: true }
        });
        if (!sub) return res.status(404).json({ error: 'Subscription not found' });
        res.json(sub);
    } catch (error: any) {
        res.status(400).json({ error: error.message });
    }
});

export default router;
