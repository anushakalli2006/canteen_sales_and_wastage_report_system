const express = require("express");
const router = express.Router();

const report = require("../controllers/reportController");

// Daily, Weekly and Monthly Reports
router.get("/:period", report.getReport);

module.exports = router;