const express = require("express");
const router = express.Router();

const sales = require("../controllers/salesController");

// Add Sale
router.post("/", sales.addSale);

// View All Sales
router.get("/", sales.getSales);

module.exports = router;