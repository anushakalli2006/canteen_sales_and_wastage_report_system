// Shared validation helpers for Engine 2 controllers

function parsePositiveInt(value) {
    if (value === undefined || value === null || value === "") return null;
    const str = String(value).trim();
    if (!/^\d+$/.test(str)) return null;
    const num = Number(str);
    if (!Number.isSafeInteger(num) || num <= 0) return null;
    return num;
}

function parseNonNegativeInt(value) {
    if (value === undefined || value === null || value === "") return null;
    const str = String(value).trim();
    if (!/^\d+$/.test(str)) return null;
    const num = Number(str);
    if (!Number.isSafeInteger(num) || num < 0) return null;
    return num;
}

function parseValidPrice(value) {
    if (value === undefined || value === null || value === "") return { valid: false, message: "Price is required" };
    const str = String(value).trim();
    if (!/^-?\d+(\.\d+)?$/.test(str)) {
        return { valid: false, message: "Price must be a valid number" };
    }
    const num = Number(str);
    if (!Number.isFinite(num) || num <= 0) {
        return { valid: false, message: "Price must be greater than 0" };
    }
    if (!/^\d+(\.\d{1,2})?$/.test(str)) {
        return { valid: false, message: "Price can have at most 2 decimal places" };
    }
    if (num > 9999999.99) {
        return { valid: false, message: "Price exceeds maximum allowed limit" };
    }
    return { valid: true, value: Number(num.toFixed(2)) };
}

function getTodayDateString() {
    const now = new Date();
    const year = now.getFullYear();
    const month = String(now.getMonth() + 1).padStart(2, "0");
    const day = String(now.getDate()).padStart(2, "0");
    return `${year}-${month}-${day}`;
}

function isValidDateString(dateStr) {
    if (typeof dateStr !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(dateStr)) {
        return false;
    }
    const [y, m, d] = dateStr.split("-").map(Number);
    const dt = new Date(Date.UTC(y, m - 1, d));
    return (
        dt.getUTCFullYear() === y &&
        dt.getUTCMonth() === m - 1 &&
        dt.getUTCDate() === d
    );
}

function isPastOrTodayDate(dateStr) {
    if (!isValidDateString(dateStr)) return false;
    return dateStr <= getTodayDateString();
}

module.exports = {
    parsePositiveInt,
    parseNonNegativeInt,
    parseValidPrice,
    getTodayDateString,
    isValidDateString,
    isPastOrTodayDate
};
