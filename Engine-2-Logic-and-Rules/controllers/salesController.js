
const db = require("../config/db");
const { parsePositiveInt, parseValidPrice } = require("../middleware/validation");

// Add Sale
exports.addSale = (req, res) => {
    const food_id = parsePositiveInt(req.body.food_id);
    const quantity = parsePositiveInt(req.body.quantity);
    const hasCustomPrice =
        req.body.selling_price !== undefined &&
        req.body.selling_price !== null &&
        req.body.selling_price !== "";

    if (!food_id) {
        return res.status(400).json({
            message: "Please select a valid food item"
        });
    }

    if (!quantity) {
        return res.status(400).json({
            message: "Quantity must be a whole number greater than 0"
        });
    }

    if (quantity > 9999999) {
        return res.status(400).json({
            message: "Quantity exceeds maximum allowed limit"
        });
    }

    let customPrice = null;
    if (hasCustomPrice) {
        const priceCheck = parseValidPrice(req.body.selling_price);
        if (!priceCheck.valid) {
            return res.status(400).json({ message: priceCheck.message });
        }
        customPrice = priceCheck.value;
    }

    db.beginTransaction((err) => {
        if (err) {
            return res.status(500).json({
                message: "Transaction failed",
                error: err.message
            });
        }

        // Get food details and lock the row
        db.query(
            `SELECT item_id, item_name, price, quantity AS available_quantity
             FROM food_items
             WHERE item_id = ? AND is_active = 1
             FOR UPDATE`,
            [food_id],
            (err, result) => {

                if (err || result.length === 0) {
                    return db.rollback(() => {
                        res.status(err ? 500 : 404).json({
                            message: err
                                ? "Database error"
                                : "Active food item not found",
                            error: err ? err.message : undefined
                        });
                    });
                }

                const food = result[0];

                const available_quantity = Number(food.available_quantity);

                // CHECK AVAILABLE STOCK
                if (quantity > available_quantity) {
                    return db.rollback(() => {
                        res.status(400).json({
                            message: `Insufficient stock! Only ${available_quantity} ${food.item_name} available.`,
                            available_quantity: available_quantity,
                            requested_quantity: quantity
                        });
                    });
                }

                const selling_price = customPrice !== null ? customPrice : Number(food.price);
                const total_amount = Number((selling_price * quantity).toFixed(2));

                // Record sale
                db.query(
                    `INSERT INTO sales
                     (item_id, quantity, selling_price, sale_date)
                     VALUES (?, ?, ?, CURDATE())`,
                    [food_id, quantity, selling_price],
                    (err, saleResult) => {

                        if (err) {
                            return db.rollback(() => {
                                res.status(500).json({
                                    message: "Sale insertion failed",
                                    error: err.message
                                });
                            });
                        }

                        // Reduce available food quantity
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

                                // Commit transaction
                                db.commit((err) => {
                                    if (err) {
                                        return db.rollback(() => {
                                            res.status(500).json({
                                                message: "Sale failed",
                                                error: err.message
                                            });
                                        });
                                    }

                                    res.status(201).json({
                                        message: "Sale recorded successfully",
                                        sale_id: saleResult.insertId,
                                        food_name: food.item_name,
                                        quantity: quantity,
                                        available_quantity:
                                            available_quantity - quantity,
                                        selling_price: selling_price,
                                        total_amount: total_amount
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


// View All Sales
exports.getSales = (req, res) => {
    const sql = `
        SELECT
            sales.sale_id AS id,
            sales.item_id AS food_id,
            food_items.item_name AS food_name,
            sales.quantity,
            sales.selling_price,
            (sales.quantity * sales.selling_price) AS total_amount,
            sales.sale_date
        FROM sales
        JOIN food_items
            ON sales.item_id = food_items.item_id
        ORDER BY sales.sale_id DESC
    `;

    db.query(sql, (err, result) => {
        if (err) {
            return res.status(500).json({
                message: "Unable to fetch sales",
                error: err.message
            });
        }

        res.json(result);
    });
};
