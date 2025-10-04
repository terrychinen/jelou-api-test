SET FOREIGN_KEY_CHECKS = 0;

TRUNCATE TABLE `order_items`;
TRUNCATE TABLE `orders`;
TRUNCATE TABLE `products`;
TRUNCATE TABLE `customers`;
TRUNCATE TABLE `idempotency_keys`;

SET FOREIGN_KEY_CHECKS = 1;

-- 1. Clientes (Customers)
INSERT INTO `customers` (`id`, `name`, `email`, `phone`) VALUES
(1, 'ACME Corporation', 'contact@acme.com', '555-0101'),
(2, 'Stark Industries', 'tony@stark.com', '555-0102'),
(3, 'Wayne Enterprises', 'bruce@wayne.com', '555-0103');


-- 2. Productos (Products)
-- Los precios están en centavos (ej. 1999 = $19.99)
INSERT INTO `products` (`id`, `sku`, `name`, `price_cents`, `stock`) VALUES
(1, 'PROD-001', 'Quantum Widget', 1999, 100),
(2, 'PROD-002', 'Hyper Spanner', 4500, 50),
(3, 'PROD-003', 'Flux Capacitor', 99999, 10),
(4, 'PROD-004', 'Sonic Screwdriver', 7550, 25),
(5, 'PROD-005', 'Mjolnir', 150000, 1);
