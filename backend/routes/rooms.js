import express from 'express';
import { body, validationResult } from 'express-validator';
import Room from '../models/Room.js';
import Message from '../models/Message.js';
import { protect } from '../middleware/auth.js';

const router = express.Router();

// @route   GET /api/rooms
// @desc    Get all rooms accessible to user
// @access  Private
router.get('/', protect, async (req, res) => {
    try {
        // Get public rooms and private rooms where user is a participant
        const rooms = await Room.find({
            $or: [
                { isPrivate: false },
                { participants: req.user._id }
            ]
        })
            .populate('createdBy', 'username avatar')
            .populate('participants', 'username avatar')
            .sort({ createdAt: -1 });

        res.json({
            success: true,
            rooms
        });
    } catch (error) {
        console.error('Get rooms error:', error);
        res.status(500).json({
            success: false,
            message: 'Server error'
        });
    }
});

// @route   POST /api/rooms
// @desc    Create a new room
// @access  Private
router.post('/', protect, [
    body('name').trim().notEmpty().withMessage('Room name is required')
        .isLength({ max: 50 }).withMessage('Room name cannot exceed 50 characters'),
    body('description').optional().trim().isLength({ max: 200 })
        .withMessage('Description cannot exceed 200 characters'),
    body('isPrivate').optional().isBoolean().withMessage('isPrivate must be a boolean')
], async (req, res) => {
    try {
        const errors = validationResult(req);
        if (!errors.isEmpty()) {
            return res.status(400).json({
                success: false,
                errors: errors.array()
            });
        }

        const { name, description, isPrivate, participants } = req.body;

        // Create participants array
        let participantIds = [req.user._id];
        if (isPrivate && participants && Array.isArray(participants)) {
            participantIds = [...new Set([...participantIds, ...participants])];
        }

        const room = await Room.create({
            name,
            description: description || '',
            isPrivate: isPrivate || false,
            participants: participantIds,
            createdBy: req.user._id
        });

        // Populate the room data
        await room.populate('createdBy', 'username avatar');
        await room.populate('participants', 'username avatar');

        res.status(201).json({
            success: true,
            room
        });
    } catch (error) {
        console.error('Create room error:', error);
        res.status(500).json({
            success: false,
            message: 'Server error'
        });
    }
});

// @route   GET /api/rooms/:id
// @desc    Get room details
// @access  Private
router.get('/:id', protect, async (req, res) => {
    try {
        const room = await Room.findById(req.params.id)
            .populate('createdBy', 'username avatar')
            .populate('participants', 'username avatar');

        if (!room) {
            return res.status(404).json({
                success: false,
                message: 'Room not found'
            });
        }

        // Check if user has access to private room
        if (room.isPrivate && !room.participants.some(p => p._id.toString() === req.user._id.toString())) {
            return res.status(403).json({
                success: false,
                message: 'Access denied'
            });
        }

        res.json({
            success: true,
            room
        });
    } catch (error) {
        console.error('Get room error:', error);
        res.status(500).json({
            success: false,
            message: 'Server error'
        });
    }
});

// @route   POST /api/rooms/:id/join
// @desc    Join a room
// @access  Private
router.post('/:id/join', protect, async (req, res) => {
    try {
        const room = await Room.findById(req.params.id);

        if (!room) {
            return res.status(404).json({
                success: false,
                message: 'Room not found'
            });
        }

        // Check if already a participant
        if (room.participants.includes(req.user._id)) {
            return res.status(400).json({
                success: false,
                message: 'Already a member of this room'
            });
        }

        // Add user to participants
        room.participants.push(req.user._id);
        await room.save();

        await room.populate('createdBy', 'username avatar');
        await room.populate('participants', 'username avatar');

        res.json({
            success: true,
            room
        });
    } catch (error) {
        console.error('Join room error:', error);
        res.status(500).json({
            success: false,
            message: 'Server error'
        });
    }
});

// @route   DELETE /api/rooms/:id
// @desc    Delete a room
// @access  Private (creator only)
router.delete('/:id', protect, async (req, res) => {
    try {
        const room = await Room.findById(req.params.id);

        if (!room) {
            return res.status(404).json({
                success: false,
                message: 'Room not found'
            });
        }

        // Check if user is the creator
        if (room.createdBy.toString() !== req.user._id.toString()) {
            return res.status(403).json({
                success: false,
                message: 'Only the room creator can delete this room'
            });
        }

        // Delete all messages in the room
        await Message.deleteMany({ room: room._id });

        // Delete the room
        await Room.findByIdAndDelete(req.params.id);

        res.json({
            success: true,
            message: 'Room deleted successfully'
        });
    } catch (error) {
        console.error('Delete room error:', error);
        res.status(500).json({
            success: false,
            message: 'Server error'
        });
    }
});

export default router;
