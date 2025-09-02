const Message = require('../models/Message');
const MessageThread = require('../models/MessageThread');

class MessageService {
    static async createMessageThread(participants, apartmentId) {
        try {
            // Check if thread already exists
            const existingThread = await MessageThread.findOne({
                participants: { $all: participants },
                apartment: apartmentId
            });

            if (existingThread) {
                return existingThread;
            }

            const thread = await MessageThread.create({
                participants,
                apartment: apartmentId
            });

            return await thread.populate([
                { path: 'participants', select: 'name email' },
                { path: 'apartment', select: 'title location' }
            ]);
        } catch (error) {
            throw error;
        }
    }

    static async sendMessage(threadId, senderId, content) {
        try {
            const message = await Message.create({
                thread: threadId,
                sender: senderId,
                content
            });

            return await message.populate('sender', 'name email');
        } catch (error) {
            throw error;
        }
    }

    static async getMessageThreads(userId) {
        try {
            return await MessageThread.find({ participants: userId })
                .populate([
                    { path: 'participants', select: 'name email' },
                    { path: 'apartment', select: 'title location image' }
                ])
                .sort({ updatedAt: -1 });
        } catch (error) {
            throw error;
        }
    }

    static async getMessagesByThread(threadId, userId) {
        try {
            // Check if user is part of this thread
            const thread = await MessageThread.findById(threadId);
            if (!thread || !thread.participants.includes(userId)) {
                throw new Error('Not authorized to view this thread');
            }

            return await Message.find({ thread: threadId })
                .populate('sender', 'name email')
                .sort({ createdAt: 1 });
        } catch (error) {
            throw error;
        }
    }

    static async markThreadAsRead(threadId, userId) {
        try {
            // Mark all messages in thread as read for this user
            await Message.updateMany(
                {
                    thread: threadId,
                    sender: { $ne: userId },
                    read: false
                },
                { read: true }
            );

            return { message: 'Thread marked as read' };
        } catch (error) {
            throw error;
        }
    }

    static async getUnreadMessageCount(userId) {
        try {
            const count = await Message.countDocuments({
                sender: { $ne: userId },
                read: false,
                thread: {
                    $in: await MessageThread.find({ participants: userId }).distinct('_id')
                }
            });

            return { unreadCount: count };
        } catch (error) {
            throw error;
        }
    }

    static async deleteMessage(messageId, userId) {
        try {
            const message = await Message.findById(messageId);
            if (!message) {
                throw new Error('Message not found');
            }

            // Check if user is the sender
            if (message.sender.toString() !== userId) {
                throw new Error('Not authorized to delete this message');
            }

            await message.deleteOne();
            return { message: 'Message deleted successfully' };
        } catch (error) {
            throw error;
        }
    }

    static async deleteThread(threadId, userId) {
        try {
            const thread = await MessageThread.findById(threadId);
            if (!thread) {
                throw new Error('Thread not found');
            }

            // Check if user is part of this thread
            const isParticipant = thread.buyer?.toString() === userId ||
                thread.seller?.toString() === userId ||
                thread.admin?.toString() === userId;

            if (!isParticipant) {
                throw new Error('Not authorized to delete this thread');
            }

            // Check if user has already deleted this thread
            const alreadyDeleted = thread.deletedBy.some(deletion =>
                deletion.user.toString() === userId
            );

            if (alreadyDeleted) {
                throw new Error('Thread already deleted by this user');
            }

            // Add user to deletedBy array (soft delete for this user)
            thread.deletedBy.push({
                user: userId,
                deletedAt: new Date()
            });

            await thread.save();

            return { message: 'Thread deleted successfully' };
        } catch (error) {
            throw error;
        }
    }
}

module.exports = MessageService;
