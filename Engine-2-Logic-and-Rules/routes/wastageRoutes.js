const express = require("express");
const router = express.Router();

const wastage = require("../controllers/wastageController");

// Add Wastage
router.post("/", wastage.addWastage);

// View All Wastage
router.get("/", wastage.getWastage);

// Delete Wastage
router.delete("/:id", wastage.deleteWastage);

module.exports = router;