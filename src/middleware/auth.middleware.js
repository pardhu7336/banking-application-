
const userModel = require("../models/user.model");
const jwt = require("jsonwebtoken");
const tokenBlackListModel = require("../models/blacklist.model");

// Extract token from cookie or Authorization header
function getToken(req) {
    const authHeader = req.headers.authorization;

    return (
        req.cookies?.token ||
        (authHeader?.startsWith("Bearer ")
            ? authHeader.split(" ")[1]
            : null)
    );
}

// Check JWT and blacklist
async function verifyToken(req, res) {
    const token = getToken(req);

    if (!token) {
        res.status(401).json({
            message: "Unauthorized"
        });
        return null;
    }

    const isBlacklisted = await tokenBlackListModel.findOne({
        token
    });

    if (isBlacklisted) {
        res.status(401).json({
            message: "Unauthorized access, token is invalid"
        });
        return null;
    }

    const decoded = jwt.verify(
        token,
        process.env.JWT_SECRET
    );

    return decoded;
}


// NORMAL USER AUTHENTICATION
async function authMiddleware(req, res, next) {
    try {
        const decoded = await verifyToken(req, res);

        if (!decoded) return;

        const user = await userModel.findById(decoded.userId);

        if (!user) {
            return res.status(401).json({
                message: "User not found"
            });
        }

        req.user = user;

        return next();

    } catch (error) {
        console.error("Authentication error:", error);

        return res.status(401).json({
            message: "Invalid token"
        });
    }
}


// SYSTEM USER AUTHENTICATION
async function authSystemUserMiddleware(req, res, next) {
    try {
        const decoded = await verifyToken(req, res);

        if (!decoded) return;

        const user = await userModel
            .findById(decoded.userId)
            .select("+systemUser");

        if (!user) {
            return res.status(401).json({
                message: "User not found"
            });
        }

        if (!user.systemUser) {
            return res.status(403).json({
                message: "Forbidden: Not a system user"
            });
        }

        req.user = user;

        return next();

    } catch (error) {
        console.error("System authentication error:", error);

        return res.status(401).json({
            message: "Invalid token"
        });
    }
}


module.exports = {
    authMiddleware,
    authSystemUserMiddleware
};
