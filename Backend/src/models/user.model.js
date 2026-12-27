const mongoose = require('mongoose');
const { CAREER_STAGES, GOAL_MAX_LENGTH } = require('../utils/profile');

const userSchema = new mongoose.Schema({
    username: {
        type: String,
        required: true,
        trim: true,
        minlength: 3,
        maxlength: 32,
        unique: [true, 'username already exists']
    },
    email: {
        type: String,
        required: true,
        trim: true,
        lowercase: true,
        maxlength: 254,
        unique: [true, 'use another email address']
    },
    password: {
        type: String,
        required: true
    },
    emailVerified: { type: Boolean, default: false },
    emailVerificationCodeHash: { type: String, default: null, select: false },
    emailVerificationExpiresAt: { type: Date, default: null, select: false },
    emailVerificationAttempts: { type: Number, default: 0, select: false },
    emailVerificationLastSentAt: { type: Date, default: null, select: false },
    passwordResetTokenHash: { type: String, default: null, select: false },
    passwordResetExpiresAt: { type: Date, default: null, select: false },
    authVersion: { type: Number, default: 0 },
    // Optional: accounts created before onboarding existed have no profile.
    profile: {
        stage: { type: String, enum: CAREER_STAGES },
        goal: { type: String, trim: true, maxlength: GOAL_MAX_LENGTH },
        weeklyHours: { type: Number, min: 1, max: 40 }
    }
});

const userModel = mongoose.model('users', userSchema);

module.exports = userModel;
