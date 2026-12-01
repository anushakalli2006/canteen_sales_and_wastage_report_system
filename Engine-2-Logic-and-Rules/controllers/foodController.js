
const db = require("../config/db");

// 1. Add Food
exports.addFood = (req, res) => {
    const { name, price, available_quantity } = req.body;

    if (
        !name || !name.trim() ||
        !Number.isFinite(price) || price <= 0 ||
        !Number.isInteger(available_quantity) ||
        available_quantity < 0
    ) {
        return res.status(400).json({
            message: "Invalid food details"
        });
    }

    const sql = `
        INSERT INTO food_items
        (name, price, available_quantity)
        VALUES (?, ?, ?)
    `;

    db.query(sql, [name.trim(), price, available_quantity],
        (err, result) => {
            if (err) {
                return res.status(500).json({
                    error: err.message
                });
            }

            res.status(201).json({
                message: "Food added successfully",
                id: result.insertId
            });
        });
};

// 2. View All Food
exports.getFood = (req, res) => {
    db.query("SELECT * FROM food_items", (err, result) => {
        if (err) {
            return res.status(500).json({
                error: err.message
            });
        }

        res.json(result);
    });
};

// 3. Update Food
exports.updateFood = (req, res) => {
    const { name, price, available_quantity } = req.body;
    const id = Number(req.params.id);

    if (
        !Number.isInteger(id) || id <= 0 ||
        !name || !name.trim() ||
        !Number.isFinite(price) || price <= 0 ||
        !Number.isInteger(available_quantity) ||
        available_quantity < 0
    ) {
        return res.status(400).json({
            message: "Invalid food details"
        });
    }

    const sql = `
        UPDATE food_items
        SET name=?, price=?, available_quantity=?
        WHERE id=?
    `;

    db.query(sql, [name.trim(), price, available_quantity, id],
        (err, result) => {
            if (err) {
                return res.status(500).json({
                    error: err.message
                });
            }

            if (result.affectedRows === 0) {
                return res.status(404).json({
                    message: "Food not found"
                });
            }

            res.json({
                message: "Food updated successfully"
            });
        });
};

// 4. Delete Food
exports.deleteFood = (req, res) => {
    const id = Number(req.params.id);

    if (!Number.isInteger(id) || id <= 0) {
        return res.status(400).json({
            message: "Invalid food ID"
        });
    }

    db.query("DELETE FROM food_items WHERE id=?", [id],
        (err, result) => {
            if (err) {
                return res.status(500).json({
                    error: err.message
                });
            }

            if (result.affectedRows === 0) {
                return res.status(404).json({
                    message: "Food not found"
                });
            }

            res.json({
                message: "Food deleted successfully"
            });
        });
};
