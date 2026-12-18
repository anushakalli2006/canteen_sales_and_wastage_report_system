
const express = require("express");
const router = express.Router();

const food = require("../controllers/foodController");

// Add food
router.post("/", food.addFood);

// View active food items
router.get("/", food.getFood);

// View all food items, including hidden
router.get("/all", food.getAllFood);

// Update food
router.put("/:id", food.updateFood);

// Hide food
router.patch("/:id/hide", food.hideFood);

// Unhide food
router.patch("/:id/unhide", food.unhideFood);

// Permanently delete food (only without history)
router.delete("/:id", food.deleteFood);

module.exports = router;
