
const usermodel = require("../models/user.model");
const jwt = require("jsonwebtoken");

async function authMiddleware(req, res, next) {
    const token =
        req.cookies?.token ||
        req.headers.authorization?.split(" ")[1];

    if (!token) {
        return res.status(401).json({ message: "Unauthorized" });
    }

    try {
        const decoded = jwt.verify(token, process.env.JWT_SECRET);

        req.user = await usermodel.findById(decoded.userId);

        if (!req.user) {
            return res.status(401).json({ message: "User not found" });
        }

        return next();

    } catch (error) {
        return res.status(401).json({ message: "Invalid token" });
    }
}

async function authSystemUserMiddleware(req, res, next) {
    const token =
        req.cookies?.token ||
        req.headers.authorization?.split(" ")[1];

    if (!token) {
        return res.status(401).json({ message: "Unauthorized" });
    }

    try {
        const decoded = jwt.verify(token, process.env.JWT_SECRET);

        const user = await usermodel
            .findById(decoded.userId)
            .select("+systemUser");

        if (!user) {
            return res.status(401).json({ message: "User not found" });
        }

        if (!user.systemUser) {
            return res.status(403).json({
                message: "Forbidden: Not a system user"
            });
        }

        req.user = user;

        return next();

    } catch (error) {
        return res.status(401).json({ message: "Invalid token" });
    }
}

module.exports = {
    authMiddleware,
    authSystemUserMiddleware
};
