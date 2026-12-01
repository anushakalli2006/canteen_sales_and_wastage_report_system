const db = require("../config/db");

// 1. Add Wastage
exports.addWastage = (req, res) => {
    const { food_id, quantity } = req.body;

    if (
        !Number.isInteger(food_id) ||
        food_id <= 0 ||
        !Number.isInteger(quantity) ||
        quantity <= 0
    ) {
        return res.status(400).json({
            message: "Invalid food ID or quantity"
        });
    }

    db.beginTransaction((err) => {
        if (err) {
            return res.status(500).json({
                message: "Transaction failed"
            });
        }

        db.query(
            "SELECT * FROM food_items WHERE id = ? FOR UPDATE",
            [food_id],
            (err, result) => {
                if (err || result.length === 0) {
                    return db.rollback(() => {
                        res.status(err ? 500 : 404).json({
                            message: err
                                ? "Database error"
                                : "Food not found"
                        });
                    });
                }

                const food = result[0];

                if (food.available_quantity < quantity) {
                    return db.rollback(() => {
                        res.status(400).json({
                            message: "Insufficient food quantity"
                        });
                    });
                }

                const wastage_amount =
                    Number(food.price) * quantity;

                db.query(
                    `INSERT INTO wastage
                    (food_id, quantity, wastage_amount)
                    VALUES (?, ?, ?)`,
                    [food_id, quantity, wastage_amount],
                    (err, result) => {
                        if (err) {
                            return db.rollback(() => {
                                res.status(500).json({
                                    message: "Wastage insertion failed"
                                });
                            });
                        }

                        db.query(
                            `UPDATE food_items
                            SET available_quantity =
                            available_quantity - ?
                            WHERE id = ?`,
                            [quantity, food_id],
                            (err) => {
                                if (err) {
                                    return db.rollback(() => {
                                        res.status(500).json({
                                            message: "Stock update failed"
                                        });
                                    });
                                }

                                db.commit((err) => {
                                    if (err) {
                                        return db.rollback(() => {
                                            res.status(500).json({
                                                message: "Wastage failed"
                                            });
                                        });
                                    }

                                    res.status(201).json({
                                        message: "Wastage recorded successfully",
                                        wastage_id: result.insertId,
                                        wastage_amount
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


// 2. View All Wastage
exports.getWastage = (req, res) => {
    const sql = `
        SELECT wastage.*, food_items.name AS food_name
        FROM wastage
        JOIN food_items ON wastage.food_id = food_items.id
        ORDER BY wastage.id DESC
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