import { Router } from 'express';
import { prisma } from '../index';

const router = Router();

router.post('/', async (req, res) => {
    try {
        const { name, dob, gender, current_grade, parent_id } = req.body;
        const student = await prisma.student.create({
            data: {
                name,
                dob: new Date(dob),
                gender,
                current_grade,
                parentId: parent_id
            }
        });
        res.status(201).json(student);
    } catch (error: any) {
        res.status(400).json({ error: error.message });
    }
});

router.get('/', async (req, res) => {
    try {
        const students = await prisma.student.findMany({ include: { parent: true } });
        res.json(students);
    } catch (error: any) {
        res.status(400).json({ error: error.message });
    }
});

router.get('/:id', async (req, res) => {
    try {
        const student = await prisma.student.findUnique({
            where: { id: req.params.id },
            include: { parent: true, registrations: { include: { class: true } } }
        });
        if (!student) return res.status(404).json({ error: 'Student not found' });
        res.json(student);
    } catch (error: any) {
        res.status(400).json({ error: error.message });
    }
});

export default router;
