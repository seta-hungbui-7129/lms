import { Router } from 'express';
import { prisma } from '../index';
import { parse, isAfter, addHours, nextDay, getDay } from 'date-fns';

const router = Router();

const DAYS_MAP: Record<string, 0 | 1 | 2 | 3 | 4 | 5 | 6> = {
    'Sunday': 0, 'Monday': 1, 'Tuesday': 2, 'Wednesday': 3,
    'Thursday': 4, 'Friday': 5, 'Saturday': 6
};

router.delete('/:id', async (req, res) => {
    try {
        const registration = await prisma.classRegistration.findUnique({
            where: { id: req.params.id },
            include: { class: true }
        });

        if (!registration) {
            return res.status(404).json({ error: 'Registration not found' });
        }

        const now = new Date();
        const targetDayIndex = DAYS_MAP[registration.class.day_of_week];
        
        // Find next occurrence (since it's a recurring schedule, find the next class date)
        let nextClassDate = nextDay(now, targetDayIndex);
        
        // Time slot looks like "10:00-11:00"
        const startTimeStr = registration.class.time_slot.split('-')[0];
        const [hours, mins] = startTimeStr.split(':').map(Number);
        nextClassDate.setHours(hours, mins, 0, 0);

        // if the class is today but in the future, nextClassDate might be next week but let's check today first
        if (now.getDay() === targetDayIndex) {
            const todayClassDate = new Date();
            todayClassDate.setHours(hours, mins, 0, 0);
            if (todayClassDate > now) {
                nextClassDate = todayClassDate;
            }
        }

        const isMoreThan24Hours = isAfter(nextClassDate, addHours(now, 24));

        await prisma.$transaction(async (tx: any) => {
            // Cancel registration
            await tx.classRegistration.delete({ where: { id: registration.id } });

            // Refund if more than 24h
            if (isMoreThan24Hours) {
                const recentSub = await tx.subscription.findFirst({
                    where: { studentId: registration.studentId },
                    orderBy: { end_date: 'desc' }
                });

                if (recentSub && recentSub.used_sessions > 0) {
                    await tx.subscription.update({
                        where: { id: recentSub.id },
                        data: { used_sessions: { decrement: 1 } }
                    });
                }
            }
        });

        res.json({ success: true, refunded: isMoreThan24Hours });
    } catch (error: any) {
        res.status(400).json({ error: error.message });
    }
});

export default router;
