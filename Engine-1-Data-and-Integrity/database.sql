CREATE DATABASE IF NOT EXISTS canteen_databs;

USE canteen_databs;

CREATE TABLE IF NOT EXISTS food_items (
    item_id INT AUTO_INCREMENT PRIMARY KEY,
    item_name VARCHAR(100) NOT NULL UNIQUE,
    price DECIMAL(10,2) NOT NULL,
    quantity INT NOT NULL DEFAULT 0,
    is_active TINYINT(1) NOT NULL DEFAULT 1,
    CHECK (price > 0),
    CHECK (quantity >= 0)
);

CREATE TABLE IF NOT EXISTS sales (
    sale_id INT AUTO_INCREMENT PRIMARY KEY,
    item_id INT NOT NULL,
    quantity INT NOT NULL,
    selling_price DECIMAL(10,2) NOT NULL,
    sale_date DATE NOT NULL,

    CHECK (quantity > 0),
    CHECK (selling_price > 0),

    FOREIGN KEY (item_id)
    REFERENCES food_items(item_id)
    ON DELETE RESTRICT
);

CREATE TABLE IF NOT EXISTS wastage (
    wastage_id INT AUTO_INCREMENT PRIMARY KEY,
    item_id INT NOT NULL,
    quantity INT NOT NULL,
    wastage_date DATE NOT NULL,
    reason VARCHAR(255) DEFAULT 'Unsold food',

    CHECK (quantity > 0),

    FOREIGN KEY (item_id)
    REFERENCES food_items(item_id)
    ON DELETE RESTRICT
);

INSERT INTO food_items
(item_name, price, quantity, is_active)
VALUES
('Idli', 15.00, 50, 1),
('Dosa', 30.00, 40, 1),
('Tea', 10.00, 100, 1),
('Coffee', 15.00, 80, 1),
('Pongal', 40.00, 30, 1),
('Vada', 12.00, 60, 1),
('Upma', 40.00, 25, 1),
('Poori', 25.00, 20, 0);

INSERT INTO sales
(item_id, quantity, selling_price, sale_date)
VALUES
(1, 20, 15.00, '2026-11-21'),
(2, 10, 30.00, '2026-11-21'),
(3, 15, 10.00, '2026-11-21');

INSERT INTO wastage
(item_id, quantity, wastage_date, reason)
VALUES
(1, 2, '2026-11-21', 'Unsold food'),
(2, 1, '2026-11-21', 'Over preparation');



