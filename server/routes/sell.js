const express = require('express');
const router = express.Router();
const { PrismaClient } = require('@prisma/client');
const { auth, adminOnly } = require('../middleware/auth');
const prisma = new PrismaClient();

// POST /api/sell - user submits a sell-back request
router.post('/', auth, async (req, res, next) => {
  try {
    const {
      productName, category, purchaseDate, originalPrice,
      condition, description, images, name, phone, email, notes
    } = req.body;

    if (!productName || !category || !originalPrice || !condition || !name || !phone || !email) {
      return res.status(400).json({ error: 'Please fill all required fields.' });
    }

    const returnAmount = Math.round(parseFloat(originalPrice) * 0.75);

    const request = await prisma.sellRequest.create({
      data: {
        userId: req.user.id,
        productName,
        category,
        purchaseDate: purchaseDate ? new Date(purchaseDate) : null,
        originalPrice: parseFloat(originalPrice),
        returnAmount,
        condition,
        description: description || '',
        images: images || [],
        name,
        phone,
        email,
        notes: notes || '',
        status: 'PENDING',
      }
    });
    res.status(201).json(request);
  } catch (err) { next(err); }
});

// GET /api/sell/my - user's own sell-back requests
router.get('/my', auth, async (req, res, next) => {
  try {
    const requests = await prisma.sellRequest.findMany({
      where: { userId: req.user.id },
      orderBy: { createdAt: 'desc' }
    });
    res.json(requests);
  } catch (err) { next(err); }
});

// GET /api/sell - admin: all sell-back requests
router.get('/', auth, adminOnly, async (req, res, next) => {
  try {
    const requests = await prisma.sellRequest.findMany({
      include: { user: { select: { name: true, email: true } } },
      orderBy: { createdAt: 'desc' }
    });
    res.json(requests);
  } catch (err) { next(err); }
});

// PUT /api/sell/:id/status - admin: update status + optional admin notes
router.put('/:id/status', auth, adminOnly, async (req, res, next) => {
  try {
    const { status, adminNotes } = req.body;
    const request = await prisma.sellRequest.update({
      where: { id: req.params.id },
      data: { status, ...(adminNotes !== undefined && { adminNotes }) }
    });
    res.json(request);
  } catch (err) { next(err); }
});

module.exports = router;
