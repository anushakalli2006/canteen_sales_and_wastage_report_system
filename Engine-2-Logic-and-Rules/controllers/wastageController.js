
const db = require("../config/db");
const {
    parsePositiveInt,
    getTodayDateString,
    isValidDateString,
    isPastOrTodayDate
} = require("../middleware/validation");

// Add Wastage
exports.addWastage = (req, res) => {
    const food_id = parsePositiveInt(req.body.food_id);
    const quantity = parsePositiveInt(req.body.quantity);
    const reason = (req.body.reason || "Unsold food").trim() || "Unsold food";
    const wastageDate = req.body.wastage_date
        ? String(req.body.wastage_date).trim()
        : getTodayDateString();

    if (!food_id) {
        return res.status(400).json({
            message: "Please select a valid food item"
        });
    }

    if (!quantity) {
        return res.status(400).json({
            message: "Wasted quantity must be a whole number greater than 0"
        });
    }

    if (quantity > 9999999) {
        return res.status(400).json({
            message: "Wasted quantity exceeds maximum allowed limit"
        });
    }

    if (!isValidDateString(wastageDate)) {
        return res.status(400).json({
            message: "Please enter a valid wastage date (YYYY-MM-DD)"
        });
    }

    if (!isPastOrTodayDate(wastageDate)) {
        return res.status(400).json({
            message: "Future dates are not allowed for wastage"
        });
    }

    db.beginTransaction((err) => {
        if (err) {
            return res.status(500).json({
                message: "Transaction failed",
                error: err.message
            });
        }

        // Get food details and lock the stock row
        db.query(
            `SELECT item_id, item_name, price, quantity AS available_quantity
             FROM food_items
             WHERE item_id = ?
             FOR UPDATE`,
            [food_id],
            (err, result) => {
                if (err || result.length === 0) {
                    return db.rollback(() => {
                        res.status(err ? 500 : 404).json({
                            message: err
                                ? "Database error"
                                : "Food not found",
                            error: err ? err.message : undefined
                        });
                    });
                }

                const food = result[0];
                const available = Number(food.available_quantity);

                // Check available stock
                if (quantity > available) {
                    return db.rollback(() => {
                        res.status(400).json({
                            message: `Wastage quantity exceeds available stock! Only ${available} ${food.item_name} pieces available.`
                        });
                    });
                }

                const wastage_amount = Number((Number(food.price) * quantity).toFixed(2));

                // Insert wastage record
                db.query(
                    `INSERT INTO wastage
                     (item_id, quantity, wastage_date, reason)
                     VALUES (?, ?, ?, ?)`,
                    [food_id, quantity, wastageDate, reason],
                    (err, wastageResult) => {
                        if (err) {
                            return db.rollback(() => {
                                res.status(500).json({
                                    message: "Wastage insertion failed",
                                    error: err.message
                                });
                            });
                        }

                        // Reduce available food stock
                        db.query(
                            `UPDATE food_items
                             SET quantity = quantity - ?
                             WHERE item_id = ?`,
                            [quantity, food_id],
                            (err) => {
                                if (err) {
                                    return db.rollback(() => {
                                        res.status(500).json({
                                            message: "Stock update failed",
                                            error: err.message
                                        });
                                    });
                                }

                                // Save both operations
                                db.commit((err) => {
                                    if (err) {
                                        return db.rollback(() => {
                                            res.status(500).json({
                                                message: "Wastage recording failed",
                                                error: err.message
                                            });
                                        });
                                    }

                                    res.status(201).json({
                                        message: "Wastage recorded successfully",
                                        wastage_id: wastageResult.insertId,
                                        food_name: food.item_name,
                                        quantity: quantity,
                                        remaining_quantity: available - quantity,
                                        wastage_amount: wastage_amount
                                    });
                                });
                            }
                        );
                    }
                );
            }
        );
    });
};


// View All Wastage
exports.getWastage = (req, res) => {
    const sql = `
        SELECT
            wastage.wastage_id AS id,
            wastage.item_id AS food_id,
            food_items.item_name AS food_name,
            wastage.quantity,
            wastage.wastage_date,
            wastage.reason,
            (wastage.quantity * food_items.price)
                AS wastage_amount
        FROM wastage
        JOIN food_items
        ON wastage.item_id = food_items.item_id
        ORDER BY wastage.wastage_id DESC
    `;

    db.query(sql, (err, result) => {
        if (err) {
            return res.status(500).json({
                message: "Unable to fetch wastage",
                error: err.message
            });
        }

        res.json(result);
    });
};

// Delete Wastage Record and restore stock
exports.deleteWastage = (req, res) => {
    const wastageId = parsePositiveInt(req.params.id);
    if (!wastageId) {
        return res.status(400).json({ message: "Invalid wastage record ID" });
    }

    db.beginTransaction((err) => {
        if (err) {
            return res.status(500).json({
                message: "Transaction failed",
                error: err.message
            });
        }

        db.query(
            `SELECT wastage_id, item_id, quantity FROM wastage WHERE wastage_id = ? FOR UPDATE`,
            [wastageId],
            (findErr, rows) => {
                if (findErr || rows.length === 0) {
                    return db.rollback(() => {
                        res.status(findErr ? 500 : 404).json({
                            message: findErr ? "Database error" : "Wastage record not found",
                            error: findErr ? findErr.message : undefined
                        });
                    });
                }

                const record = rows[0];

                db.query(
                    `DELETE FROM wastage WHERE wastage_id = ?`,
                    [wastageId],
                    (delErr) => {
                        if (delErr) {
                            return db.rollback(() => {
                                res.status(500).json({
                                    message: "Unable to delete wastage record",
                                    error: delErr.message
                                });
                            });
                        }

                        db.query(
                            `UPDATE food_items SET quantity = quantity + ? WHERE item_id = ?`,
                            [record.quantity, record.item_id],
                            (stockErr) => {
                                if (stockErr) {
                                    return db.rollback(() => {
                                        res.status(500).json({
                                            message: "Unable to restore stock quantity",
                                            error: stockErr.message
                                        });
                                    });
                                }

                                db.commit((commitErr) => {
                                    if (commitErr) {
                                        return db.rollback(() => {
                                            res.status(500).json({
                                                message: "Delete transaction failed",
                                                error: commitErr.message
                                            });
                                        });
                                    }

                                    res.json({
                                        message: "Wastage record deleted successfully"
                                    });
                                });
                            }
                        );
                    }
                );
            }
        );
    });
};
