const crypto = require("crypto");

const AUTH_SECRET = process.env.AUTH_SECRET || "canteen-admin-secret-key-2026";
const TOKEN_TTL_MS = 12 * 60 * 60 * 1000; // 12 hours

function isAuthRequired() {
    return String(process.env.REQUIRE_AUTH || "false").toLowerCase() === "true";
}

function signToken(payload) {
    const data = Buffer.from(
        JSON.stringify({ ...payload, exp: Date.now() + TOKEN_TTL_MS })
    ).toString("base64url");
    const sig = crypto
        .createHmac("sha256", AUTH_SECRET)
        .update(data)
        .digest("base64url");
    return `${data}.${sig}`;
}

function verifyToken(token) {
    if (!token || typeof token !== "string" || !token.includes(".")) return null;
    const [data, sig] = token.split(".");
    if (!data || !sig) return null;

    const expectedSig = crypto
        .createHmac("sha256", AUTH_SECRET)
        .update(data)
        .digest("base64url");

    const sigBuf = Buffer.from(sig);
    const expectedBuf = Buffer.from(expectedSig);
    if (sigBuf.length !== expectedBuf.length) return null;
    if (!crypto.timingSafeEqual(sigBuf, expectedBuf)) return null;

    try {
        const parsed = JSON.parse(Buffer.from(data, "base64url").toString("utf8"));
        if (!parsed.exp || Date.now() > parsed.exp) return null;
        return parsed;
    } catch {
        return null;
    }
}

function requireAuth(req, res, next) {
    if (!isAuthRequired()) {
        return next();
    }

    const header = req.headers.authorization || "";
    const token = header.startsWith("Bearer ") ? header.slice(7).trim() : "";
    const decoded = verifyToken(token);

    if (!decoded) {
        return res.status(401).json({
            message: "Unauthorized. Please log in as Admin."
        });
    }

    req.user = decoded;
    next();
}

module.exports = {
    isAuthRequired,
    signToken,
    verifyToken,
    requireAuth
};
