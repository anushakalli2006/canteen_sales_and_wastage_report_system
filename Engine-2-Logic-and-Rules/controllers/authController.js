const { isAuthRequired, signToken, verifyToken } = require("../middleware/auth");

const ADMIN_USERNAME = process.env.ADMIN_USERNAME || "admin";
const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD || "admin123";

exports.getAuthConfig = (req, res) => {
    res.json({
        requireAuth: isAuthRequired()
    });
};

exports.login = (req, res) => {
    const { username, password } = req.body || {};

    if (!username || !password) {
        return res.status(400).json({
            message: "Username and password are required"
        });
    }

    if (
        String(username).trim() !== ADMIN_USERNAME ||
        String(password) !== ADMIN_PASSWORD
    ) {
        return res.status(401).json({
            message: "Invalid admin credentials"
        });
    }

    const token = signToken({ username: ADMIN_USERNAME, role: "admin" });
    res.json({
        message: "Login successful",
        token,
        user: { username: ADMIN_USERNAME, role: "admin" }
    });
};

exports.verifySession = (req, res) => {
    const header = req.headers.authorization || "";
    const token = header.startsWith("Bearer ") ? header.slice(7).trim() : "";
    const decoded = verifyToken(token);

    if (!decoded) {
        return res.status(401).json({
            authenticated: false,
            message: "Session expired or invalid"
        });
    }

    res.json({
        authenticated: true,
        user: { username: decoded.username, role: decoded.role }
    });
};
