const express = require("express");
const router = express.Router();

const auth = require("../controllers/authController");

router.get("/config", auth.getAuthConfig);
router.post("/login", auth.login);
router.get("/verify", auth.verifySession);

module.exports = router;
