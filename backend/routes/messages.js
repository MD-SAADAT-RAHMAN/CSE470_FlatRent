// backend/routes/messages.js
const express = require('express');
const { authMiddleware } = require('../middleware/authMiddleware');
const Message = require('../models/Message');
const Thread = require('../models/MessageThread');
const Apartment = require('../models/Apartment');

const router = express.Router();

/** GET my threads (buyer or seller) */
router.get('/threads', authMiddleware, async (req, res) => {
    try {
        let q = {};

        if (req.user.role === 'admin') {
            // Admin sees only threads they're involved in (admin threads they created)
            q = {
                type: 'admin',
                admin: req.user.userId
            };
        } else {
            // Non-admin users see their apartment threads only
            q = {
                type: 'apartment',
                [req.user.role === 'seller' ? 'seller' : 'buyer']: req.user.userId
            };
        }

        const rows = await Thread.find({
            ...q,
            // Exclude threads deleted by this user
            'deletedBy.user': { $ne: req.user.userId }
        })
            .populate('apartment', 'title image location rent')
            .populate('buyer', 'name email')
            .populate('seller', 'name email')
            .populate('admin', 'name email')
            .sort({ lastMsgAt: -1 });



        // Remove any duplicate threads by _id before sending response
        const uniqueRows = rows.filter((thread, index, self) =>
            index === self.findIndex(t => t._id.toString() === thread._id.toString())
        );

        res.json(uniqueRows);
    } catch (error) {
        console.error('Error fetching threads:', error);
        res.status(500).json({ message: 'Error fetching threads', error: error.message });
    }
});

/** POST start or get thread for (apartment) */
router.post('/threads', authMiddleware, async (req, res) => {
    try {
        const { apartmentId, userId } = req.body;

        if (apartmentId) {
            // Regular apartment thread creation
            const apt = await Apartment.findById(apartmentId).select('owner');
            if (!apt) return res.status(404).json({ message: 'Apartment not found' });

            const buyer = req.user.userId;
            const seller = apt.owner;

            // Check if thread already exists
            let thread = await Thread.findOne({
                apartment: apartmentId,
                buyer,
                seller,
                type: 'apartment'
            });

            if (!thread) {
                // Create new thread
                thread = new Thread({
                    apartment: apartmentId,
                    buyer,
                    seller,
                    type: 'apartment',
                    lastMsg: 'New conversation started',
                    lastMsgAt: new Date()
                });
                await thread.save();
            }

            res.status(201).json(thread);
        } else if (userId && req.user.role === 'admin') {
            // Admin creating thread with specific user
            const User = require('../models/User');
            const user = await User.findById(userId);
            if (!user) return res.status(404).json({ message: 'User not found' });

            // Check if admin thread already exists with this user
            let thread = await Thread.findOne({
                admin: req.user.userId,
                $or: [{ buyer: userId }, { seller: userId }],
                type: 'admin'
            });

            if (!thread) {
                // Create new admin thread
                const threadData = {
                    admin: req.user.userId,
                    type: 'admin',
                    lastMsg: 'Admin conversation started',
                    lastMsgAt: new Date()
                };

                // Set buyer or seller based on user role
                if (user.role === 'buyer') {
                    threadData.buyer = userId;
                } else if (user.role === 'seller') {
                    threadData.seller = userId;
                }

                thread = new Thread(threadData);
                await thread.save();
            } else {
                // Thread exists - check if it was soft-deleted by this admin
                const isDeletedByAdmin = thread.deletedBy.some(
                    deleted => deleted.user.toString() === req.user.userId
                );

                if (isDeletedByAdmin) {
                    // Remove admin from deletedBy array to restore the thread
                    thread.deletedBy = thread.deletedBy.filter(
                        deleted => deleted.user.toString() !== req.user.userId
                    );

                    // Clear all messages in the thread to start fresh
                    await Message.deleteMany({ thread: thread._id });

                    // Reset thread metadata
                    thread.lastMsg = 'Admin conversation started';
                    thread.lastMsgAt = new Date();

                    await thread.save();
                }
            }

            res.status(201).json(thread);
        } else {
            res.status(400).json({ message: 'Invalid request parameters' });
        }
    } catch (error) {
        console.error('Error creating thread:', error);
        res.status(500).json({ message: 'Error creating thread', error: error.message });
    }
});

/** GET messages in a thread */
router.get('/threads/:threadId/messages', authMiddleware, async (req, res) => {
    try {
        const thread = await Thread.findById(req.params.threadId)
            .populate('buyer', 'name email')
            .populate('seller', 'name email')
            .populate('admin', 'name email');

        if (!thread) return res.status(404).json({ message: 'Thread not found' });

        const uid = req.user.userId;
        const isMember = thread.buyer?._id?.toString() === uid ||
            thread.seller?._id?.toString() === uid ||
            thread.admin?._id?.toString() === uid ||
            req.user.role === 'admin';

        if (!isMember) return res.status(403).json({ message: 'Forbidden' });

        const msgs = await Message.find({ thread: req.params.threadId })
            .populate('from', 'name email')
            .populate('to', 'name email')
            .sort({ createdAt: 1 });

        res.json(msgs);
    } catch (error) {
        console.error('Error fetching messages:', error);
        res.status(500).json({ message: 'Error fetching messages', error: error.message });
    }
});

/** POST message to a thread */
router.post('/threads/:threadId/messages', authMiddleware, async (req, res) => {
    try {
        const { body } = req.body;
        if (!body?.trim()) return res.status(400).json({ message: 'Empty message' });

        const thread = await Thread.findById(req.params.threadId)
            .populate('buyer', 'name email')
            .populate('seller', 'name email')
            .populate('admin', 'name email');

        if (!thread) return res.status(404).json({ message: 'Thread not found' });

        const uid = req.user.userId;
        const isMember = thread.buyer?._id?.toString() === uid ||
            thread.seller?._id?.toString() === uid ||
            thread.admin?._id?.toString() === uid ||
            req.user.role === 'admin';

        if (!isMember) return res.status(403).json({ message: 'Forbidden' });

        // Determine the recipient
        let to;
        if (thread.type === 'admin') {
            // For admin threads, admin sends to user, user sends to admin
            if (req.user.role === 'admin') {
                to = thread.buyer?._id || thread.seller?._id;
            } else {
                to = thread.admin?._id;
            }
        } else {
            // For apartment threads, buyer sends to seller, seller sends to buyer
            to = thread.buyer?._id?.toString() === uid ? thread.seller?._id : thread.buyer?._id;
        }

        const msg = await Message.create({
            thread: req.params.threadId,
            from: uid,
            to: to,
            body: body.trim()
        });

        // Update thread with last message info
        await Thread.findByIdAndUpdate(req.params.threadId, {
            lastMsgAt: new Date(),
            lastMsg: body.slice(0, 140)
        });

        // Return populated message
        const populatedMsg = await Message.findById(msg._id)
            .populate('from', 'name email')
            .populate('to', 'name email');

        res.status(201).json(populatedMsg);
    } catch (error) {
        console.error('Error sending message:', error);
        res.status(500).json({ message: 'Error sending message', error: error.message });
    }
});

/** DELETE thread (soft delete for user) */
router.delete('/threads/:threadId', authMiddleware, async (req, res) => {
    try {
        const MessageService = require('../services/messageService');
        const result = await MessageService.deleteThread(req.params.threadId, req.user.userId);
        res.json(result);
    } catch (error) {
        console.error('Error deleting thread:', error);
        res.status(500).json({ message: 'Error deleting thread', error: error.message });
    }
});

module.exports = router;
