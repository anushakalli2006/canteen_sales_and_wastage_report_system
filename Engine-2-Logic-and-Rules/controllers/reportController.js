
const db = require("../config/db");
const { isValidDateString } = require("../middleware/validation");

// Get Daily, Weekly and Monthly Reports (with optional startDate/endDate filter)
exports.getReport = (req, res) => {
    const { period } = req.params;
    const { startDate, endDate } = req.query;

    let dateFormat;

    if (period === "daily") {
        dateFormat = "%Y-%m-%d";
    } else if (period === "weekly") {
        dateFormat = "%x-W%v";
    } else if (period === "monthly") {
        dateFormat = "%Y-%m";
    } else {
        return res.status(400).json({
            message: "Invalid period. Use daily, weekly or monthly."
        });
    }

    if (startDate && !isValidDateString(String(startDate))) {
        return res.status(400).json({ message: "Invalid startDate format. Use YYYY-MM-DD." });
    }
    if (endDate && !isValidDateString(String(endDate))) {
        return res.status(400).json({ message: "Invalid endDate format. Use YYYY-MM-DD." });
    }
    if (startDate && endDate && String(startDate) > String(endDate)) {
        return res.status(400).json({ message: "Start date cannot be after end date." });
    }

    const salesConditions = [];
    const salesParams = [dateFormat];
    if (startDate) {
        salesConditions.push("s.sale_date >= ?");
        salesParams.push(String(startDate));
    }
    if (endDate) {
        salesConditions.push("s.sale_date <= ?");
        salesParams.push(String(endDate));
    }
    const salesWhere = salesConditions.length ? `WHERE ${salesConditions.join(" AND ")}` : "";

    const wastageConditions = [];
    const wastageParams = [dateFormat];
    if (startDate) {
        wastageConditions.push("w.wastage_date >= ?");
        wastageParams.push(String(startDate));
    }
    if (endDate) {
        wastageConditions.push("w.wastage_date <= ?");
        wastageParams.push(String(endDate));
    }
    const wastageWhere = wastageConditions.length ? `WHERE ${wastageConditions.join(" AND ")}` : "";

    const sql = `
        SELECT
            report_period,
            ROUND(SUM(total_sales), 2) AS total_sales,
            ROUND(SUM(total_wastage), 2) AS total_wastage
        FROM (
            SELECT
                DATE_FORMAT(s.sale_date, ?) AS report_period,
                SUM(s.quantity * s.selling_price) AS total_sales,
                0 AS total_wastage
            FROM sales s
            ${salesWhere}
            GROUP BY report_period

            UNION ALL

            SELECT
                DATE_FORMAT(w.wastage_date, ?) AS report_period,
                0 AS total_sales,
                SUM(w.quantity * f.price) AS total_wastage
            FROM wastage w
            JOIN food_items f
                ON w.item_id = f.item_id
            ${wastageWhere}
            GROUP BY report_period
        ) AS combined_reports
        GROUP BY report_period
        ORDER BY report_period DESC
    `;

    db.query(sql, [...salesParams, ...wastageParams], (err, result) => {
        if (err) {
            return res.status(500).json({
                message: "Unable to generate report",
                error: err.message
            });
        }

        res.json(result);
    });
};
