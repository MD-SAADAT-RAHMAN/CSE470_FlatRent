// backend/routes/admin.js
const router = require('express').Router();
const { authMiddleware, allowRoles } = require('../middleware/authMiddleware');
const Apartment = require('../models/Apartment');
const Review = require('../models/Review');
const User = require('../models/User');
const Favorite = require('../models/Favorite');
const Message = require('../models/Message');
const MessageThread = require('../models/MessageThread');

// If you created a Flag model, keep this require;
// otherwise you can comment out Flag-related routes.
let Flag;
try {
    Flag = require('../models/Flag');
} catch (_) {
    Flag = null;
}

router.use(authMiddleware, allowRoles('admin'));

/* ------------------------------ METRICS ------------------------------ */
router.get('/metrics', async (_req, res) => {
    try {
        const [users, apts, reviews, favs] = await Promise.all([
            User.countDocuments({}),
            Apartment.countDocuments({}),
            Review.countDocuments({}),
            Favorite.countDocuments({}),
        ]);
        res.json({ users, apartments: apts, reviews, favorites: favs });
    } catch (e) {
        res.status(500).json({ message: 'Error fetching metrics', error: e });
    }
});

/* ------------------------- RECENT LISTS (ADMIN) ---------------------- */
router.get('/apartments/recent', async (req, res) => {
    try {
        const limit = Math.max(1, Math.min(50, Number(req.query.limit) || 20));
        const rows = await Apartment.find({}).sort({ createdAt: -1 }).limit(limit);
        res.json(rows);
    } catch (e) {
        res.status(500).json({ message: 'Error fetching apartments', error: e });
    }
});

router.get('/reviews/recent', async (req, res) => {
    try {
        const limit = Math.max(1, Math.min(50, Number(req.query.limit) || 30));
        const rows = await Review.find({})
            .populate('user', 'name email')
            .populate('apartment', 'title')
            .sort({ createdAt: -1 })
            .limit(limit);
        res.json(rows);
    } catch (e) {
        res.status(500).json({ message: 'Error fetching reviews', error: e });
    }
});

/* -------------------------- APARTMENT ACTIONS ------------------------ */
// Feature / Unfeature - only approved apartments can be featured
router.patch('/apartments/:id/feature', async (req, res) => {
    try {
        const apartment = await Apartment.findById(req.params.id);
        if (!apartment) {
            return res.status(404).json({ message: 'Apartment not found' });
        }

        if (apartment.status !== 'approved') {
            return res.status(400).json({ message: 'Only approved apartments can be featured' });
        }

        const doc = await Apartment.findByIdAndUpdate(req.params.id, { isFeatured: true }, { new: true });
        res.json(doc);
    } catch (error) {
        res.status(500).json({ message: 'Error featuring apartment', error: error.message });
    }
});

router.patch('/apartments/:id/unfeature', async (req, res) => {
    try {
        const doc = await Apartment.findByIdAndUpdate(req.params.id, { isFeatured: false }, { new: true });
        if (!doc) return res.status(404).json({ message: 'Not found' });
        res.json(doc);
    } catch (error) {
        res.status(500).json({ message: 'Error unfeaturing apartment', error: error.message });
    }
});

// Hide / Unhide (visibility)
router.patch('/apartments/:id/visibility', async (req, res) => {
    try {
        const { visible } = req.body;
        if (typeof visible !== 'boolean') {
            return res.status(400).json({ message: 'visible must be boolean' });
        }
        const doc = await Apartment.findByIdAndUpdate(req.params.id, { visible }, { new: true });
        if (!doc) return res.status(404).json({ message: 'Not found' });
        res.json(doc);
    } catch (e) {
        res.status(500).json({ message: 'Error updating visibility', error: e });
    }
});

/* ----------------------------- REVIEWS -------------------------------- */
router.delete('/reviews/:id', async (req, res) => {
    try {
        const rv = await Review.findById(req.params.id);
        if (!rv) return res.status(404).json({ message: 'Review not found' });
        await rv.deleteOne();
        res.json({ message: 'Review deleted' });
    } catch (e) {
        res.status(500).json({ message: 'Error deleting review', error: e });
    }
});

/* ----------------------------- USERS ---------------------------------- */
// Activate / Deactivate user (soft moderation)
router.patch('/users/:id/active', async (req, res) => {
    try {
        const { active } = req.body; // boolean
        if (typeof active !== 'boolean') {
            return res.status(400).json({ message: 'active must be boolean' });
        }
        const u = await User.findByIdAndUpdate(req.params.id, { active }, { new: true });
        if (!u) return res.status(404).json({ message: 'User not found' });
        res.json(u);
    } catch (e) {
        res.status(500).json({ message: 'Error updating user', error: e });
    }
});

// Optional: list users by role/status for quick moderation table
router.get('/users', async (req, res) => {
    try {
        const q = {};
        if (req.query.role) q.role = req.query.role;
        if (req.query.active === 'true') q.active = true;
        if (req.query.active === 'false') q.active = false;
        const rows = await User.find(q).select('name email role active createdAt').sort({ createdAt: -1 }).limit(100);
        res.json(rows);
    } catch (e) {
        res.status(500).json({ message: 'Error fetching users', error: e });
    }
});

/* ----------------------------- ADMIN MESSAGING ----------------------- */
// Get all user conversations for admin
router.get('/conversations', async (req, res) => {
    try {
        const threads = await MessageThread.find({ type: 'apartment' })
            .populate('buyer', 'name email role')
            .populate('seller', 'name email role')
            .populate('apartment', 'title location rent')
            .sort({ lastMsgAt: -1 });
        res.json(threads);
    } catch (error) {
        res.status(500).json({ message: 'Error fetching conversations', error: error.message });
    }
});

// Get admin conversation with a specific user
router.get('/conversations/:userId', async (req, res) => {
    try {
        const { userId } = req.params;
        let thread = await MessageThread.findOne({
            type: 'admin',
            $or: [{ buyer: userId }, { seller: userId }]
        });

        if (!thread) {
            // Create new admin conversation thread
            thread = new MessageThread({
                type: 'admin',
                admin: req.user.userId,
                buyer: userId,
                lastMsg: 'Admin conversation started',
                lastMsgAt: new Date()
            });
            await thread.save();
        }

        res.json(thread);
    } catch (error) {
        res.status(500).json({ message: 'Error fetching admin conversation', error: error.message });
    }
});

// Send admin message
router.post('/conversations/:userId/message', async (req, res) => {
    try {
        const { userId } = req.params;
        const { body } = req.body;

        let thread = await MessageThread.findOne({
            type: 'admin',
            $or: [{ buyer: userId }, { seller: userId }]
        });

        if (!thread) {
            thread = new MessageThread({
                type: 'admin',
                admin: req.user.userId,
                buyer: userId,
                lastMsg: body,
                lastMsgAt: new Date()
            });
            await thread.save();
        } else {
            thread.lastMsg = body;
            thread.lastMsgAt = new Date();
            await thread.save();
        }

        // Create message record
        const message = new Message({
            thread: thread._id,
            from: req.user.userId,
            to: userId,
            body: body
        });
        await message.save();

        res.json({ message: 'Message sent successfully', thread });
    } catch (error) {
        res.status(500).json({ message: 'Error sending message', error: error.message });
    }
});

/* ----------------------------- FLAGS (optional) ----------------------- */
if (Flag) {
    // Open flags queue
    router.get('/flags', async (_req, res) => {
        try {
            const rows = await Flag.find({ status: 'open' }).sort({ createdAt: -1 }).limit(100);
            res.json(rows);
        } catch (e) {
            res.status(500).json({ message: 'Error fetching flags', error: e });
        }
    });

    // Close a flag
    router.post('/flags/:id/close', async (req, res) => {
        try {
            const doc = await Flag.findByIdAndUpdate(req.params.id, { status: 'closed' }, { new: true });
            if (!doc) return res.status(404).json({ message: 'Flag not found' });
            res.json(doc);
        } catch (e) {
            res.status(500).json({ message: 'Error closing flag', error: e });
        }
    });
}

/* --------------------------- HARD BAN (optional) ---------------------- */
// You had /users/:id/ban — here’s a symmetrical unban:
router.patch('/users/:id/ban', async (req, res) => {
    const u = await User.findByIdAndUpdate(req.params.id, { banned: true }, { new: true });
    if (!u) return res.status(404).json({ message: 'User not found' });
    res.json(u);
});
router.patch('/users/:id/unban', async (req, res) => {
    const u = await User.findByIdAndUpdate(req.params.id, { banned: false }, { new: true });
    if (!u) return res.status(404).json({ message: 'User not found' });
    res.json(u);
});

// Approve / Reject pending listing
router.patch('/apartments/:id/status', async (req, res) => {
    try {
        const { status } = req.body; // 'approved' | 'rejected' | 'pending'
        if (!['approved', 'rejected', 'pending'].includes(status)) {
            return res.status(400).json({ message: 'Invalid status' });
        }
        const update = { status };
        if (status === 'approved') update.visible = true;
        const doc = await Apartment.findByIdAndUpdate(req.params.id, update, { new: true });
        if (!doc) return res.status(404).json({ message: 'Not found' });
        res.json(doc);
    } catch (e) {
        res.status(500).json({ message: 'Error updating status', error: e });
    }
});

module.exports = router;
