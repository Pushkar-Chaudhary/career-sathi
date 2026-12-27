
const userModel = require("../models/user.model");
const { parseFrontendOrigins } = require('../config/frontend-origin');
const jwt = require("jsonwebtoken");
const bcrypt = require("bcrypt");
const tokenBlacklistModel=require("../models/blacklist.model")
const { hashSessionToken } = require('../utils/session-token');
const { parseProfile, toPublicUser } = require('../utils/profile');
const { createHash, randomBytes, randomInt, timingSafeEqual } = require('node:crypto');
const { isEmailConfigured, sendPasswordResetEmail, sendEmailVerificationCode } = require('../services/email.service');

const SESSION_DURATION_MS = 24 * 60 * 60 * 1000;
const PASSWORD_RESET_DURATION_MS = 30 * 60 * 1000;
const EMAIL_VERIFICATION_DURATION_MS = 10 * 60 * 1000;
const EMAIL_VERIFICATION_RESEND_COOLDOWN_MS = 60 * 1000;
const EMAIL_VERIFICATION_MAX_ATTEMPTS = 5;

function normalizeEmail(value) {
    return typeof value === 'string' ? value.trim().toLowerCase() : '';
}

function getSessionCookieOptions() {
    const isProduction = process.env.NODE_ENV === 'production';
    return {
        httpOnly: true,
        secure: isProduction,
        sameSite: 'lax',
        path: '/',
        maxAge: SESSION_DURATION_MS
    };
}

function getFrontendOrigin() {
    const configured = parseFrontendOrigins(process.env.FRONTEND_URL)[0];
    return configured || 'http://localhost:5173';
}

async function requestPasswordResetController(req, res) {
    const email = normalizeEmail(req.body?.email);
    const genericResponse = { message: 'If an account exists for that email, a password reset link will be sent shortly.' };
    if (!email || email.length > 254) return res.status(200).json(genericResponse);
    if (!isEmailConfigured()) {
        return res.status(503).json({ message: 'Password reset email is not configured yet. Please contact the site administrator.' });
    }

    let user;
    try {
        user = await userModel.findOne({ email });
        if (!user) return res.status(200).json(genericResponse);

        const token = randomBytes(32).toString('hex');
        const tokenHash = createHash('sha256').update(token).digest('hex');
        const expiresAt = new Date(Date.now() + PASSWORD_RESET_DURATION_MS);
        await userModel.updateOne({ _id: user._id }, {
            $set: { passwordResetTokenHash: tokenHash, passwordResetExpiresAt: expiresAt }
        });

        const resetUrl = new URL('/reset-password', getFrontendOrigin());
        resetUrl.searchParams.set('token', token);
        await sendPasswordResetEmail({ to: user.email, resetUrl: resetUrl.toString() });
        return res.status(200).json(genericResponse);
    } catch (error) {
        if (user?._id) {
            await userModel.updateOne(
                { _id: user._id },
                { $unset: { passwordResetTokenHash: 1, passwordResetExpiresAt: 1 } }
            ).catch(() => {});
        }
        console.error('Password reset email could not be sent:', error?.message || 'unknown error');
        return res.status(200).json(genericResponse);
    }
}

async function resetPasswordController(req, res) {
    const token = typeof req.body?.token === 'string' ? req.body.token : '';
    const password = typeof req.body?.password === 'string' ? req.body.password : '';
    if (!/^[a-f0-9]{64}$/i.test(token)) {
        return res.status(400).json({ message: 'This reset link is invalid or has expired. Request a new one.' });
    }
    if (password.length < 8 || Buffer.byteLength(password, 'utf8') > 72) {
        return res.status(400).json({ message: 'Password must be at least 8 characters and no more than 72 bytes.' });
    }

    try {
        const tokenHash = createHash('sha256').update(token).digest('hex');
        const passwordHash = await bcrypt.hash(password, 12);
        const user = await userModel.findOneAndUpdate(
            { passwordResetTokenHash: tokenHash, passwordResetExpiresAt: { $gt: new Date() } },
            {
                $set: { password: passwordHash },
                $unset: { passwordResetTokenHash: 1, passwordResetExpiresAt: 1 },
                $inc: { authVersion: 1 }
            },
            { returnDocument: 'after' }
        );
        if (!user) return res.status(400).json({ message: 'This reset link is invalid or has expired. Request a new one.' });
        return res.status(200).json({ message: 'Your password has been reset. Sign in with your new password.' });
    } catch (error) {
        console.error('Password reset failed:', error?.name || 'Error', error?.code || 'unknown');
        return res.status(500).json({ message: 'Unable to reset your password right now. Please try again.' });
    }
}
// ==================== REGISTER ====================

async function registerUserController(req, res) {
    let createdUserId = null;
    try {
        const username = typeof req.body?.username === 'string' ? req.body.username.trim() : '';
        const email = normalizeEmail(req.body?.email);
        const password = typeof req.body?.password === 'string' ? req.body.password : '';

        if (!username || !email || !password) {
            return res.status(400).json({
                message: "Please provide all the information"
            });
        }
        if (username.length < 3 || username.length > 32 || !/^[\p{L}\p{N}_.-]+$/u.test(username)) {
            return res.status(400).json({ message: 'Username must be 3 to 32 characters and use only letters, numbers, dots, dashes, or underscores.' });
        }
        if (email.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
            return res.status(400).json({ message: 'Enter a valid email address.' });
        }
        if (password.length < 8 || Buffer.byteLength(password, 'utf8') > 72) {
            return res.status(400).json({ message: 'Password must be at least 8 characters and no more than 72 bytes.' });
        }

        // Check if user already exists
        const isUserAlreadyExists = await userModel.findOne({
            $or: [{ username }, { email }]
        });

        if (isUserAlreadyExists) {
            return res.status(400).json({
                message: "Account already exists with this email or username"
            });
        }

        // Hash password
        const hash = await bcrypt.hash(password, 12);
        if (!isEmailConfigured()) {
            return res.status(503).json({ message: 'Email verification is not configured yet. Please contact the site administrator.' });
        }

        // Create user
        const user = await userModel.create({
            username,
            email,
            password: hash,
            emailVerified: false
        });
        createdUserId = user._id;
        const code = String(randomInt(0, 1000000)).padStart(6, '0');
        const codeHash = createHash('sha256').update(code).digest('hex');
        await userModel.updateOne({ _id: user._id }, {
            $set: {
                emailVerificationCodeHash: codeHash,
                emailVerificationExpiresAt: new Date(Date.now() + EMAIL_VERIFICATION_DURATION_MS),
                emailVerificationAttempts: 0,
                emailVerificationLastSentAt: new Date()
            }
        });
        await sendEmailVerificationCode({ to: email, code });

        // Send response
        return res.status(201).json({
            message: "Account created. Enter the 6-digit code sent to your email.",
            verificationRequired: true,
            email
        });

    } catch (error) {
        if (createdUserId) {
            await userModel.deleteOne({ _id: createdUserId }).catch(() => {});
        }
        if (error?.code === 11000) {
            return res.status(409).json({ message: 'Account already exists with this email or username.' });
        }
        console.error('Account registration failed:', error?.name || 'Error', error?.code || 'unknown');

        return res.status(500).json({
            message: "Something went wrong"
        });
    }
}


// ==================== LOGIN ====================

async function loginUserController(req, res) {
    try {
        const email = normalizeEmail(req.body?.email);
        const password = typeof req.body?.password === 'string' ? req.body.password : '';

        // Check required fields
        if (!email || !password) {
            return res.status(400).json({
                message: "Please provide email and password"
            });
        }

        // Find user
        const user = await userModel.findOne({ email });

        if (!user) {
            return res.status(400).json({
                message: "Invalid email or password"
            });
        }
        if (user.emailVerified === false) {
            return res.status(403).json({
                message: "Verify your email before signing in.",
                verificationRequired: true,
                email
            });
        }

        // Compare password
        const isPasswordValid = await bcrypt.compare(
            password,
            user.password
        );

        if (!isPasswordValid) {
            return res.status(400).json({
                message: "Invalid email or password"
            });
        }

        // Create JWT
        const token = jwt.sign(
            {
                id: user._id,
                username: user.username,
                authVersion: user.authVersion || 0
            },
            process.env.JWT_SECRET,
            {
                expiresIn: "1d"
            }
        );

        // Store token in cookie
        res.cookie("token", token, getSessionCookieOptions());

        // Send response
        return res.status(200).json({
            message: "User logged in successfully",
            user: toPublicUser(user)
        });

    } catch (error) {
        console.error('Account sign-in failed:', error?.name || 'Error', error?.code || 'unknown');

        return res.status(500).json({
            message: "Something went wrong"
        });
    }
}
async function logoutUserController (req,res){
    const token = req.cookies?.token
    if(token){
        const decoded = jwt.decode(token);
        if (decoded?.exp) {
            const expiresAt = new Date(decoded.exp * 1000);
            if (expiresAt > new Date()) {
                await tokenBlacklistModel.create({
                    tokenHash: hashSessionToken(token),
                    expiresAt
                });
            }
        }
    }
    const clearOptions = getSessionCookieOptions();
    delete clearOptions.maxAge;
    res.clearCookie("token", clearOptions)
    res.status(200).json({
        message:"User logged out successfully"
    })
}
async function getMeController(req,res){
const user = await userModel.findById(req.user.id)
if (!user) return res.status(404).json({ message: 'Account not found.' });
res.status(200).json({
    message:"user details fetched successfully",
    user: toPublicUser(user)
})
}

async function updateProfileController(req, res) {
    const { profile, message } = parseProfile(req.body);
    if (message) return res.status(400).json({ message });

    try {
        const user = await userModel.findOneAndUpdate(
            { _id: req.user.id },
            { $set: { profile } },
            { returnDocument: 'after', runValidators: true }
        );
        if (!user) return res.status(404).json({ message: 'Account not found.' });
        return res.status(200).json({ user: toPublicUser(user) });
    } catch (error) {
        console.error('Profile update failed:', error?.name || 'Error', error?.code || 'unknown');
        return res.status(500).json({ message: 'Could not save your profile. Please try again.' });
    }
}

async function verifyEmailController(req, res) {
    const email = normalizeEmail(req.body?.email);
    const code = typeof req.body?.code === 'string' ? req.body.code.trim() : '';
    if (!/^[0-9]{6}$/.test(code) || email.length > 254) {
        return res.status(400).json({ message: 'Enter a valid 6-digit verification code.' });
    }

    try {
        const user = await userModel.findOne({ email }).select('+emailVerificationCodeHash +emailVerificationExpiresAt +emailVerificationAttempts');
        if (!user || user.emailVerified !== false) {
            return res.status(400).json({ message: 'This verification code is invalid or has expired.' });
        }
        if (!user.emailVerificationExpiresAt || user.emailVerificationExpiresAt <= new Date()) {
            return res.status(400).json({ message: 'This verification code has expired. Request a new code.' });
        }
        if ((user.emailVerificationAttempts || 0) >= EMAIL_VERIFICATION_MAX_ATTEMPTS) {
            return res.status(429).json({ message: 'Too many incorrect attempts. Request a new code.' });
        }

        const suppliedHash = createHash('sha256').update(code).digest('hex');
        const storedHash = user.emailVerificationCodeHash || '';
        const suppliedBuffer = Buffer.from(suppliedHash);
        const storedBuffer = Buffer.from(storedHash);
        const matches = suppliedBuffer.length === storedBuffer.length && timingSafeEqual(suppliedBuffer, storedBuffer);
        if (!matches) {
            await userModel.updateOne({ _id: user._id }, { $inc: { emailVerificationAttempts: 1 } });
            return res.status(400).json({ message: 'That verification code is incorrect.' });
        }

        const verifiedUser = await userModel.findOneAndUpdate(
            // Accounts created before verification existed have no stored emailVerified field.
            { _id: user._id, emailVerified: { $ne: true } },
            {
                $set: { emailVerified: true },
                $unset: {
                    emailVerificationCodeHash: 1,
                    emailVerificationExpiresAt: 1,
                    emailVerificationAttempts: 1,
                    emailVerificationLastSentAt: 1
                }
            },
            { returnDocument: 'after' }
        );
        if (!verifiedUser) return res.status(400).json({ message: 'This verification code is invalid or has expired.' });

        const token = jwt.sign(
            { id: verifiedUser._id, username: verifiedUser.username, authVersion: verifiedUser.authVersion || 0 },
            process.env.JWT_SECRET,
            { expiresIn: '1d' }
        );
        res.cookie('token', token, getSessionCookieOptions());
        return res.status(200).json({
            message: 'Email verified successfully.',
            user: toPublicUser(verifiedUser)
        });
    } catch (error) {
        console.error('Email verification failed:', error?.name || 'Error', error?.code || 'unknown');
        return res.status(500).json({ message: 'Unable to verify your email right now. Please try again.' });
    }
}

async function resendEmailVerificationController(req, res) {
    const email = normalizeEmail(req.body?.email);
    const genericResponse = { message: 'If an unverified account exists for that email, a new code has been sent.' };
    if (!email || email.length > 254) return res.status(200).json(genericResponse);
    if (!isEmailConfigured()) return res.status(503).json({ message: 'Email verification is not configured yet. Please contact the site administrator.' });

    let codeUserId = null;
    try {
        const user = await userModel.findOne({ email }).select('+emailVerificationLastSentAt');
        if (!user || user.emailVerified !== false) return res.status(200).json(genericResponse);
        if (user.emailVerificationLastSentAt && Date.now() - user.emailVerificationLastSentAt.getTime() < EMAIL_VERIFICATION_RESEND_COOLDOWN_MS) {
            return res.status(429).json({ message: 'Please wait one minute before requesting another code.' });
        }

        const code = String(randomInt(0, 1000000)).padStart(6, '0');
        const codeHash = createHash('sha256').update(code).digest('hex');
        await userModel.updateOne({ _id: user._id }, {
            $set: {
                emailVerificationCodeHash: codeHash,
                emailVerificationExpiresAt: new Date(Date.now() + EMAIL_VERIFICATION_DURATION_MS),
                emailVerificationAttempts: 0,
                emailVerificationLastSentAt: new Date()
            }
        });
        codeUserId = user._id;
        await sendEmailVerificationCode({ to: email, code });
        return res.status(200).json(genericResponse);
    } catch (error) {
        console.error('Email verification code could not be sent:', error?.message || 'unknown error');
        // Nothing arrived, so do not make the person wait out the resend cooldown.
        if (codeUserId) {
            await userModel.updateOne({ _id: codeUserId }, { $unset: { emailVerificationLastSentAt: 1 } }).catch(() => {});
        }
        return res.status(502).json({ message: 'We could not send the email. Please try again in a few minutes.' });
    }
}
// ==================== EXPORT ====================

module.exports = {
    registerUserController,
    loginUserController,
    verifyEmailController,
    resendEmailVerificationController,
    requestPasswordResetController,
    resetPasswordController,
    logoutUserController,
    getMeController,
    updateProfileController
};

