const db = require("../config/db");

// Get Daily, Weekly and Monthly Reports
exports.getReport = (req, res) => {
    const { period } = req.params;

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

    const sql = `
        SELECT
            report_period,
            SUM(total_sales) AS total_sales,
            SUM(total_wastage) AS total_wastage
        FROM (
            SELECT
                DATE_FORMAT(sale_date, ?) AS report_period,
                SUM(total_amount) AS total_sales,
                0 AS total_wastage
            FROM sales
            GROUP BY report_period

            UNION ALL

            SELECT
                DATE_FORMAT(wastage_date, ?) AS report_period,
                0 AS total_sales,
                SUM(wastage_amount) AS total_wastage
            FROM wastage
            GROUP BY report_period
        ) AS combined_reports
        GROUP BY report_period
        ORDER BY report_period DESC
    `;

    db.query(sql, [dateFormat, dateFormat], (err, result) => {
        if (err) {
            return res.status(500).json({
                message: "Unable to generate report",
                error: err.message
            });
        }

        res.json(result);
    });
};