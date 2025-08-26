// backend/routes/messages.js
const express = require('express');
const { authMiddleware } = require('../middleware/authMiddleware');
const Message = require('../models/Message');
const Thread = require('../models/MessageThread');
const Apartment = require('../models/Apartment');

const router = express.Router();

/** GET my threads (buyer or seller) */
router.get('/threads', authMiddleware, async (req, res) => {
    const roleField = req.user.role === 'seller' || req.user.role === 'admin' ? 'seller' : 'buyer';
    const q = {}; q[roleField] = req.user.userId;
    const rows = await Thread.find(q)
        .populate('apartment', 'title image')
        .populate('buyer', 'name email')
        .populate('seller', 'name email')
        .sort({ lastMsgAt: -1 });
    res.json(rows);
});

/** POST start or get thread for (apartment) */
router.post('/threads', authMiddleware, async (req, res) => {
    const { apartmentId } = req.body;
    const apt = await Apartment.findById(apartmentId).select('owner');
    if (!apt) return res.status(404).json({ message: 'Apartment not found' });

    const buyer = req.user.userId;
    const seller = apt.owner;

    const thread = await Thread.findOneAndUpdate(
        { apartment: apartmentId, buyer, seller },
        { $setOnInsert: { apartment: apartmentId, buyer, seller } },
        { upsert: true, new: true }
    );

    res.status(201).json(thread);
});

/** GET messages in a thread */
router.get('/threads/:threadId/messages', authMiddleware, async (req, res) => {
    const thread = await Thread.findById(req.params.threadId).select('buyer seller');
    if (!thread) return res.status(404).json({ message: 'Thread not found' });
    const uid = req.user.userId;
    const isMember = thread.buyer?.toString() === uid || thread.seller?.toString() === uid || req.user.role === 'admin';
    if (!isMember) return res.status(403).json({ message: 'Forbidden' });
    const msgs = await Message.find({ thread: req.params.threadId }).sort({ createdAt: 1 });
    res.json(msgs);
});

/** POST message to a thread */
router.post('/threads/:threadId/messages', authMiddleware, async (req, res) => {
    const { body } = req.body;
    if (!body?.trim()) return res.status(400).json({ message: 'Empty message' });
    const thread = await Thread.findById(req.params.threadId).select('buyer seller');
    if (!thread) return res.status(404).json({ message: 'Thread not found' });
    const uid = req.user.userId;
    const isMember = thread.buyer?.toString() === uid || thread.seller?.toString() === uid || req.user.role === 'admin';
    if (!isMember) return res.status(403).json({ message: 'Forbidden' });
    const otherParty = thread.buyer?.toString() === uid ? thread.seller : thread.buyer;
    const msg = await Message.create({
        thread: req.params.threadId,
        from: uid,
        to: otherParty,
        body
    });
    await Thread.findByIdAndUpdate(req.params.threadId, { lastMsgAt: new Date(), lastMsg: body.slice(0, 140) });
    res.status(201).json(msg);
});

module.exports = router;
