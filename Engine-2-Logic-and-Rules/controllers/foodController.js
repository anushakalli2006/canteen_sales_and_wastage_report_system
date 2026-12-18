
const db = require("../config/db");
const {
    parseNonNegativeInt,
    parseValidPrice
} = require("../middleware/validation");

function validateFoodPayload(body) {
    const trimmedName = typeof body?.item_name === "string" ? body.item_name.trim() : "";
    if (!trimmedName) {
        return { valid: false, message: "Food item name is required" };
    }
    if (trimmedName.length > 100) {
        return { valid: false, message: "Food item name must be 100 characters or fewer" };
    }

    const priceCheck = parseValidPrice(body?.price);
    if (!priceCheck.valid) {
        return { valid: false, message: priceCheck.message };
    }

    const parsedQty = parseNonNegativeInt(body?.quantity);
    if (parsedQty === null) {
        return { valid: false, message: "Available quantity must be a non-negative whole number" };
    }
    if (parsedQty > 9999999) {
        return { valid: false, message: "Available quantity exceeds maximum allowed limit" };
    }

    return {
        valid: true,
        item_name: trimmedName,
        price: priceCheck.value,
        quantity: parsedQty
    };
}

// Add Food Item
exports.addFood = (req, res) => {
    const check = validateFoodPayload(req.body);
    if (!check.valid) {
        return res.status(400).json({ message: check.message });
    }

    const dupSql = `
        SELECT item_id
        FROM food_items
        WHERE LOWER(TRIM(item_name)) = LOWER(?)
        LIMIT 1
    `;

    db.query(dupSql, [check.item_name], (dupErr, dupRows) => {
        if (dupErr) {
            return res.status(500).json({
                message: "Unable to validate food item name",
                error: dupErr.message
            });
        }

        if (dupRows.length > 0) {
            return res.status(409).json({
                message: "Food item already exists"
            });
        }

        const sql = `
            INSERT INTO food_items (item_name, price, quantity, is_active)
            VALUES (?, ?, ?, 1)
        `;

        db.query(
            sql,
            [check.item_name, check.price, check.quantity],
            (err, result) => {
                if (err) {
                    if (err.code === "ER_DUP_ENTRY") {
                        return res.status(409).json({
                            message: "Food item already exists"
                        });
                    }
                    return res.status(500).json({
                        message: "Unable to add food item",
                        error: err.message
                    });
                }

                res.status(201).json({
                    message: "Food item added successfully",
                    item_id: result.insertId
                });
            }
        );
    });
};


// View Active Food Items
exports.getFood = (req, res) => {
    const sql = `
        SELECT item_id, item_name, price, quantity, is_active
        FROM food_items
        WHERE is_active = 1
        ORDER BY item_id
    `;

    db.query(sql, (err, result) => {
        if (err) {
            return res.status(500).json({
                message: "Unable to fetch food items",
                error: err.message
            });
        }

        res.json(result);
    });
};


// View All Food Items (Active + Hidden)
exports.getAllFood = (req, res) => {
    const sql = `
        SELECT item_id, item_name, price, quantity, is_active
        FROM food_items
        ORDER BY item_id
    `;

    db.query(sql, (err, result) => {
        if (err) {
            return res.status(500).json({
                message: "Unable to fetch all food items",
                error: err.message
            });
        }

        res.json(result);
    });
};


// Update Food Item
exports.updateFood = (req, res) => {
    const { id } = req.params;
    const check = validateFoodPayload(req.body);
    if (!check.valid) {
        return res.status(400).json({ message: check.message });
    }

    const dupSql = `
        SELECT item_id
        FROM food_items
        WHERE LOWER(TRIM(item_name)) = LOWER(?) AND item_id != ?
        LIMIT 1
    `;

    db.query(dupSql, [check.item_name, id], (dupErr, dupRows) => {
        if (dupErr) {
            return res.status(500).json({
                message: "Unable to validate food item name",
                error: dupErr.message
            });
        }

        if (dupRows.length > 0) {
            return res.status(409).json({
                message: "Food item already exists"
            });
        }

        const sql = `
            UPDATE food_items
            SET item_name = ?, price = ?, quantity = ?
            WHERE item_id = ?
        `;

        db.query(
            sql,
            [check.item_name, check.price, check.quantity, id],
            (err, result) => {
                if (err) {
                    if (err.code === "ER_DUP_ENTRY") {
                        return res.status(409).json({
                            message: "Food item already exists"
                        });
                    }
                    return res.status(500).json({
                        message: "Unable to update food item",
                        error: err.message
                    });
                }

                if (result.affectedRows === 0) {
                    return res.status(404).json({
                        message: "Food item not found"
                    });
                }

                res.json({
                    message: "Food item updated successfully"
                });
            }
        );
    });
};


// Hide Food Item
exports.hideFood = (req, res) => {
    const { id } = req.params;

    db.query(
        `UPDATE food_items SET is_active = 0
         WHERE item_id = ? AND is_active = 1`,
        [id],
        (err, result) => {
            if (err) {
                return res.status(500).json({
                    message: "Unable to hide food item",
                    error: err.message
                });
            }

            if (result.affectedRows === 0) {
                return res.status(404).json({
                    message: "Food item not found or already hidden"
                });
            }

            res.json({
                message: "Food item hidden successfully"
            });
        }
    );
};


// Unhide Food Item
exports.unhideFood = (req, res) => {
    const { id } = req.params;

    db.query(
        `UPDATE food_items SET is_active = 1
         WHERE item_id = ? AND is_active = 0`,
        [id],
        (err, result) => {
            if (err) {
                return res.status(500).json({
                    message: "Unable to unhide food item",
                    error: err.message
                });
            }

            if (result.affectedRows === 0) {
                return res.status(404).json({
                    message: "Food item not found or already active"
                });
            }

            res.json({
                message: "Food item unhidden successfully"
            });
        }
    );
};


// Permanently Delete Food Item (Only Without History)
exports.deleteFood = (req, res) => {
    const { id } = req.params;

    db.query(
        `SELECT item_id FROM food_items WHERE item_id = ?`,
        [id],
        (err, foodResult) => {
            if (err) {
                return res.status(500).json({
                    message: "Unable to check food item",
                    error: err.message
                });
            }

            if (foodResult.length === 0) {
                return res.status(404).json({
                    message: "Food item not found"
                });
            }

            db.query(
                `SELECT
                    (SELECT COUNT(*) FROM sales WHERE item_id = ?) AS sales_count,
                    (SELECT COUNT(*) FROM wastage WHERE item_id = ?) AS wastage_count`,
                [id, id],
                (err, historyResult) => {
                    if (err) {
                        return res.status(500).json({
                            message: "Unable to check transaction history",
                            error: err.message
                        });
                    }

                    const history = historyResult[0];

                    if (
                        Number(history.sales_count) > 0 ||
                        Number(history.wastage_count) > 0
                    ) {
                        return res.status(409).json({
                            message: "This food item has Sales or Wastage history. Hide it instead of deleting it."
                        });
                    }

                    db.query(
                        `DELETE FROM food_items WHERE item_id = ?`,
                        [id],
                        (err, result) => {
                            if (err) {
                                return res.status(500).json({
                                    message: "Unable to delete food item",
                                    error: err.message
                                });
                            }

                            res.json({
                                message: "Food item permanently deleted successfully"
                            });
                        }
                    );
                }
            );
        }
    );
};
