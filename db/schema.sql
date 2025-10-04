-- Usar SET NAMES utf8mb4 para soportar emojis y caracteres especiales.
SET NAMES utf8mb4;

-- Deshabilitar la verificación de claves foráneas temporalmente para evitar errores al crear tablas en desorden.
SET @OLD_UNIQUE_CHECKS=@@UNIQUE_CHECKS, UNIQUE_CHECKS=0;
SET @OLD_FOREIGN_KEY_CHECKS=@@FOREIGN_KEY_CHECKS, FOREIGN_KEY_CHECKS=0;
SET @OLD_SQL_MODE=@@SQL_MODE, SQL_MODE='ONLY_FULL_GROUP_BY,STRICT_TRANS_TABLES,NO_ZERO_IN_DATE,NO_ZERO_DATE,ERROR_FOR_DIVISION_BY_ZERO,NO_ENGINE_SUBSTITUTION';

-- -----------------------------------------------------
-- Tabla `customers`
-- Almacena la información de los clientes.
-- -----------------------------------------------------
CREATE TABLE IF NOT EXISTS `customers` (
  `id` INT UNSIGNED NOT NULL AUTO_INCREMENT,
  `name` VARCHAR(255) NOT NULL,
  `email` VARCHAR(255) NOT NULL,
  `phone` VARCHAR(45) NULL,
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `deleted_at` TIMESTAMP NULL DEFAULT NULL,
  PRIMARY KEY (`id`),
  UNIQUE INDEX `email_UNIQUE` (`email` ASC))
ENGINE = InnoDB
COMMENT = 'Tabla para almacenar los clientes del sistema B2B.';


-- -----------------------------------------------------
-- Tabla `products`
-- Almacena los productos disponibles para la venta.
-- -----------------------------------------------------
CREATE TABLE IF NOT EXISTS `products` (
  `id` INT UNSIGNED NOT NULL AUTO_INCREMENT,
  `sku` VARCHAR(100) NOT NULL,
  `name` VARCHAR(255) NOT NULL,
  `price_cents` INT UNSIGNED NOT NULL COMMENT 'Precio en centavos para evitar problemas con decimales.',
  `stock` INT UNSIGNED NOT NULL DEFAULT 0,
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE INDEX `sku_UNIQUE` (`sku` ASC))
ENGINE = InnoDB
COMMENT = 'Tabla para almacenar los productos y su stock.';


-- -----------------------------------------------------
-- Tabla `orders`
-- Almacena las órdenes de compra de los clientes.
-- -----------------------------------------------------
CREATE TABLE IF NOT EXISTS `orders` (
  `id` INT UNSIGNED NOT NULL AUTO_INCREMENT,
  `customer_id` INT UNSIGNED NOT NULL,
  `status` ENUM('CREATED', 'CONFIRMED', 'CANCELED') NOT NULL DEFAULT 'CREATED',
  `total_cents` INT UNSIGNED NOT NULL DEFAULT 0 COMMENT 'Total de la orden en centavos.',
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  INDEX `fk_orders_customers_idx` (`customer_id` ASC),
  CONSTRAINT `fk_orders_customers`
    FOREIGN KEY (`customer_id`)
    REFERENCES `customers` (`id`)
    ON DELETE RESTRICT -- Evita borrar un cliente si tiene órdenes
    ON UPDATE CASCADE)
ENGINE = InnoDB
COMMENT = 'Contiene las cabeceras de las órdenes de los clientes.';


-- -----------------------------------------------------
-- Tabla `order_items`
-- Almacena el detalle de los productos en cada orden.
-- -----------------------------------------------------
CREATE TABLE IF NOT EXISTS `order_items` (
  `id` INT UNSIGNED NOT NULL AUTO_INCREMENT,
  `order_id` INT UNSIGNED NOT NULL,
  `product_id` INT UNSIGNED NOT NULL,
  `qty` INT UNSIGNED NOT NULL,
  `unit_price_cents` INT UNSIGNED NOT NULL COMMENT 'Precio unitario en el momento de la compra.',
  `subtotal_cents` INT UNSIGNED NOT NULL COMMENT 'Subtotal (qty * unit_price_cents).',
  PRIMARY KEY (`id`),
  INDEX `fk_order_items_orders_idx` (`order_id` ASC),
  INDEX `fk_order_items_products_idx` (`product_id` ASC),
  CONSTRAINT `fk_order_items_orders`
    FOREIGN KEY (`order_id`)
    REFERENCES `orders` (`id`)
    ON DELETE CASCADE -- Si se borra la orden, se borra el detalle
    ON UPDATE CASCADE,
  CONSTRAINT `fk_order_items_products`
    FOREIGN KEY (`product_id`)
    REFERENCES `products` (`id`)
    ON DELETE RESTRICT -- Evita borrar un producto si está en una orden
    ON UPDATE CASCADE)
ENGINE = InnoDB
COMMENT = 'Tabla de detalle que une órdenes con productos.';


-- -----------------------------------------------------
-- Tabla `idempotency_keys`
-- Almacena las claves de idempotencia para garantizar que las operaciones críticas no se ejecuten dos veces.
-- -----------------------------------------------------
CREATE TABLE IF NOT EXISTS `idempotency_keys` (
  `key` VARCHAR(255) NOT NULL,
  `target_type` VARCHAR(100) NOT NULL COMMENT 'Tipo de entidad a la que se aplica la clave (ej. order_confirmation).',
  `target_id` INT UNSIGNED NOT NULL COMMENT 'ID de la entidad afectada.',
  `status` VARCHAR(50) NOT NULL COMMENT 'Estado de la operación (ej. completed, failed).',
  `response_body` JSON NULL COMMENT 'Cuerpo de la respuesta a devolver en reintentos.',
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `expires_at` TIMESTAMP NOT NULL,
  PRIMARY KEY (`key`),
  INDEX `idx_expires_at` (`expires_at` ASC))
ENGINE = InnoDB
COMMENT = 'Gestiona las claves de idempotencia para operaciones críticas.';


-- Restaurar la configuración original de las variables de sesión.
SET SQL_MODE=@OLD_SQL_MODE;
SET FOREIGN_KEY_CHECKS=@OLD_FOREIGN_KEY_CHECKS;
SET UNIQUE_CHECKS=@OLD_UNIQUE_CHECKS;
