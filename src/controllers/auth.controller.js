
const userModel = require("../models/user.model");
const tokenBlackListModel = require("../models/blacklist.model");
const jwt = require("jsonwebtoken");
const emailService = require("../services/email.service");

// Cookie configuration
const cookieOptions = {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax"
};

// Generate JWT token
function generateToken(user) {
    return jwt.sign(
        { userId: user._id },
        process.env.JWT_SECRET,
        { expiresIn: "3d" }
    );
}

// USER REGISTER
async function userRegisterController(req, res) {
    try {
        const { email, password, name } = req.body;

        // 1. Validate input
        if (!email || !password || !name) {
            return res.status(400).json({
                message: "All fields are required"
            });
        }

        // 2. Check existing user
        const isExists = await userModel.findOne({ email });

        if (isExists) {
            return res.status(422).json({
                message: "User already exists"
            });
        }

        // 3. Create user
        const user = await userModel.create({
            email,
            password,
            name
        });

        // 4. Generate JWT
        const token = generateToken(user);

        // 5. Set cookie
        res.cookie("token", token, cookieOptions);

        // 6. Send registration email
        try {
            await emailService.sendRegistrationEmail(
                user.email,
                user.name
            );
        } catch (emailError) {
            console.error("Registration email error:", emailError);
        }

        // 7. Send response
        return res.status(201).json({
            message: "User registered successfully",
            user: {
                _id: user._id,
                email: user.email,
                name: user.name
            },
            token
        });

    } catch (error) {
        console.error("Registration error:", error);

        if (error.code === 11000) {
            return res.status(422).json({
                message: "User already exists"
            });
        }

        return res.status(500).json({
            message: "Internal server error"
        });
    }
}


// USER LOGIN
async function userLoginController(req, res) {
    try {
        const { email, password } = req.body;

        // 1. Validate input
        if (!email || !password) {
            return res.status(400).json({
                message: "Email and password are required"
            });
        }

        // 2. Find user
        const user = await userModel.findOne({ email })
            .select("+password");

        if (!user) {
            return res.status(401).json({
                message: "Email or password invalid"
            });
        }

        // 3. Compare password
        const isPasswordValid = await user.comparePassword(password);

        if (!isPasswordValid) {
            return res.status(401).json({
                message: "Email or password invalid"
            });
        }

        // 4. Generate JWT
        const token = generateToken(user);

        // 5. Set cookie
        res.cookie("token", token, cookieOptions);

        // 6. Send response
        return res.status(200).json({
            message: "Login successful",
            user: {
                _id: user._id,
                email: user.email,
                name: user.name
            },
            token
        });

    } catch (error) {
        console.error("Login error:", error);

        return res.status(500).json({
            message: "Internal server error"
        });
    }
}


// USER LOGOUT
async function userLogoutController(req, res) {
    try {
        // 1. Get token from cookie or Authorization header
        const authHeader = req.headers.authorization;

        const token =
            req.cookies?.token ||
            (authHeader?.startsWith("Bearer ")
                ? authHeader.split(" ")[1]
                : null);

        // 2. If no token exists
        if (!token) {
            return res.status(200).json({
                message: "User logged out successfully"
            });
        }

        // 3. Add token to blacklist
        const alreadyBlacklisted = await tokenBlackListModel.findOne({
            token
        });

        if (!alreadyBlacklisted) {
            await tokenBlackListModel.create({ token });
        }

        // 4. Clear cookie
        res.clearCookie("token", cookieOptions);

        // 5. Send response
        return res.status(200).json({
            message: "User logged out successfully"
        });

    } catch (error) {
        console.error("Logout error:", error);

        return res.status(500).json({
            message: "Internal server error"
        });
    }
}


module.exports = {
    userRegisterController,
    userLoginController,
    userLogoutController
};
