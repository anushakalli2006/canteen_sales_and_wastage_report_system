
const express = require("express");
const router = express.Router();

const food = require("../controllers/foodController");

// Add food
router.post("/", food.addFood);

// View all food
router.get("/", food.getFood);

// Update food
router.put("/:id", food.updateFood);

// Delete food
router.delete("/:id", food.deleteFood);

module.exports = router;
