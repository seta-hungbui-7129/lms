import { Router } from 'express';
import { prisma } from '../index';

const router = Router();

router.post('/', async (req, res) => {
    try {
        const { name, phone, email } = req.body;
        const parent = await prisma.parent.create({
            data: { name, phone, email }
        });
        res.status(201).json(parent);
    } catch (error: any) {
        res.status(400).json({ error: error.message });
    }
});

router.get('/', async (req, res) => {
    try {
        const parents = await prisma.parent.findMany();
        res.json(parents);
    } catch (error: any) {
        res.status(400).json({ error: error.message });
    }
});

router.get('/:id', async (req, res) => {
    try {
        const parent = await prisma.parent.findUnique({
            where: { id: req.params.id },
            include: { students: true }
        });
        if (!parent) return res.status(404).json({ error: 'Parent not found' });
        res.json(parent);
    } catch (error: any) {
        res.status(400).json({ error: error.message });
    }
});

export default router;
