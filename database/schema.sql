-- =============================================================================
-- RELEVO 2034 — Esquema Relacional MySQL (Barranquilla Limpia + Empresas + EcoPuntos)
-- Compatible con MySQL 8.0+ y MariaDB 10.6+
-- =============================================================================

CREATE DATABASE IF NOT EXISTS `relevo2034`
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE `relevo2034`;

-- 1. Bloques / Zonas urbanas de Barranquilla (RELEVO Maps)
CREATE TABLE IF NOT EXISTS `blocks` (
  `id` VARCHAR(50) NOT NULL,
  `code` VARCHAR(20) NOT NULL,
  `name` VARCHAR(120) NOT NULL,
  `neighborhoods` VARCHAR(255) NOT NULL,
  `zone_type` VARCHAR(80) NOT NULL,
  `population_est` INT NOT NULL DEFAULT 0,
  `map_x` DECIMAL(5,2) NOT NULL,
  `map_y` DECIMAL(5,2) NOT NULL,
  `lat` DECIMAL(9,6) NOT NULL,
  `lng` DECIMAL(9,6) NOT NULL,
  `legacy_priority` VARCHAR(180) NOT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uq_blocks_code` (`code`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 2. Usuarios (Personas, Empresas aliadas y Administradores)
CREATE TABLE IF NOT EXISTS `users` (
  `id` INT NOT NULL AUTO_INCREMENT,
  `name` VARCHAR(120) NOT NULL,
  `email` VARCHAR(160) NOT NULL,
  `password_hash` VARCHAR(255) NOT NULL,
  `role` ENUM('citizen', 'company', 'admin') NOT NULL DEFAULT 'citizen',
  `profile_type` ENUM('habitante', 'turista', 'estudiante', 'comerciante', 'reciclador', 'empresa', 'administrador') NOT NULL DEFAULT 'habitante',
  `phone` VARCHAR(40) NULL,
  `block_id` VARCHAR(50) NULL,
  `ecopuntos` INT NOT NULL DEFAULT 0,
  `total_puntos_ganados` INT NOT NULL DEFAULT 0,
  `avatar_color` VARCHAR(20) NOT NULL DEFAULT '#1B6B50',
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uq_users_email` (`email`),
  KEY `idx_users_role` (`role`),
  KEY `idx_users_block` (`block_id`),
  CONSTRAINT `fk_users_block` FOREIGN KEY (`block_id`) REFERENCES `blocks` (`id`) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 3. Sesiones autenticadas (Cookies HttpOnly)
CREATE TABLE IF NOT EXISTS `sessions` (
  `token` VARCHAR(128) NOT NULL,
  `user_id` INT NOT NULL,
  `expires_at` DATETIME NOT NULL,
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`token`),
  KEY `idx_sessions_user` (`user_id`),
  KEY `idx_sessions_expires` (`expires_at`),
  CONSTRAINT `fk_sessions_user` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 4. Reportes ciudadanos con foto, confirmación y evidencia de solución
CREATE TABLE IF NOT EXISTS `reports` (
  `id` INT NOT NULL AUTO_INCREMENT,
  `user_id` INT NOT NULL,
  `block_id` VARCHAR(50) NOT NULL,
  `title` VARCHAR(160) NOT NULL,
  `description` TEXT NOT NULL,
  `category` ENUM(
    'acumulacion_residuos',
    'botadero_informal',
    'arroyo_residuos',
    'alcantarilla_obstruida',
    'espacio_deteriorado',
    'reciclaje_eco'
  ) NOT NULL,
  `severity` ENUM('baja', 'moderada', 'alta', 'critica') NOT NULL DEFAULT 'moderada',
  `address_detail` VARCHAR(220) NOT NULL,
  `estimated_kg` DECIMAL(7,2) NOT NULL DEFAULT 5.00,
  `photo_url` VARCHAR(500) NOT NULL,
  `lat` DECIMAL(9,6) NULL,
  `lng` DECIMAL(9,6) NULL,
  `status` ENUM('pendiente', 'verificado', 'rechazado', 'resuelto') NOT NULL DEFAULT 'pendiente',
  `points_suggested` INT NOT NULL DEFAULT 80,
  `points_awarded` INT NOT NULL DEFAULT 0,
  `admin_note` VARCHAR(320) NULL,
  `verified_by` INT NULL,
  `verified_at` DATETIME NULL,
  `resolution_photo_url` VARCHAR(500) NULL,
  `resolution_note` VARCHAR(320) NULL,
  `resolved_by` INT NULL,
  `resolved_at` DATETIME NULL,
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `idx_reports_user` (`user_id`),
  KEY `idx_reports_block` (`block_id`),
  KEY `idx_reports_status` (`status`),
  KEY `idx_reports_category` (`category`),
  CONSTRAINT `fk_reports_user` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE,
  CONSTRAINT `fk_reports_block` FOREIGN KEY (`block_id`) REFERENCES `blocks` (`id`),
  CONSTRAINT `fk_reports_verifier` FOREIGN KEY (`verified_by`) REFERENCES `users` (`id`) ON DELETE SET NULL,
  CONSTRAINT `fk_reports_resolver` FOREIGN KEY (`resolved_by`) REFERENCES `users` (`id`) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 5. Catálogo de recompensas canjeables con EcoPuntos (RELEVO Eco)
CREATE TABLE IF NOT EXISTS `rewards` (
  `id` INT NOT NULL AUTO_INCREMENT,
  `title` VARCHAR(160) NOT NULL,
  `partner` VARCHAR(120) NOT NULL,
  `category` ENUM('alojamiento', 'restaurante', 'movilidad', 'comercio', 'impacto') NOT NULL,
  `description` TEXT NOT NULL,
  `points_cost` INT NOT NULL,
  `discount_cop` INT NOT NULL DEFAULT 0,
  `base_price_cop` INT NULL,
  `stock` INT NOT NULL DEFAULT 50,
  `badge_text` VARCHAR(60) NULL,
  `is_conceptual` TINYINT(1) NOT NULL DEFAULT 1,
  `active` TINYINT(1) NOT NULL DEFAULT 1,
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `idx_rewards_active` (`active`),
  KEY `idx_rewards_category` (`category`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 6. Canjes de EcoPuntos (Cupones generados)
CREATE TABLE IF NOT EXISTS `redemptions` (
  `id` INT NOT NULL AUTO_INCREMENT,
  `user_id` INT NOT NULL,
  `reward_id` INT NOT NULL,
  `points_spent` INT NOT NULL,
  `coupon_code` VARCHAR(40) NOT NULL,
  `status` ENUM('activo', 'usado', 'cancelado') NOT NULL DEFAULT 'activo',
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `used_at` DATETIME NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uq_redemptions_coupon` (`coupon_code`),
  KEY `idx_redemptions_user` (`user_id`),
  KEY `idx_redemptions_reward` (`reward_id`),
  CONSTRAINT `fk_redemptions_user` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE,
  CONSTRAINT `fk_redemptions_reward` FOREIGN KEY (`reward_id`) REFERENCES `rewards` (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 7. Libro mayor de EcoPuntos (Auditoría de puntos ganados y canjeados)
CREATE TABLE IF NOT EXISTS `point_transactions` (
  `id` INT NOT NULL AUTO_INCREMENT,
  `user_id` INT NOT NULL,
  `amount` INT NOT NULL,
  `type` ENUM('bienvenida', 'reporte_verificado', 'canje_recompensa', 'bono_admin') NOT NULL,
  `description` VARCHAR(255) NOT NULL,
  `reference_id` INT NULL,
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `idx_tx_user` (`user_id`),
  KEY `idx_tx_type` (`type`),
  CONSTRAINT `fk_tx_user` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 8. Proyectos de Infraestructura de Doble Vida (Brújula de Legado + RELEVO Legado)
CREATE TABLE IF NOT EXISTS `legacy_projects` (
  `id` INT NOT NULL AUTO_INCREMENT,
  `name` VARCHAR(160) NOT NULL,
  `block_id` VARCHAR(50) NOT NULL,
  `use_2034` VARCHAR(160) NOT NULL,
  `use_2035` VARCHAR(160) NOT NULL,
  `initial_state` VARCHAR(200) NOT NULL,
  `score_utilidad` INT NOT NULL,
  `score_necesidad` INT NOT NULL,
  `score_beneficiarios` INT NOT NULL,
  `score_sostenibilidad` INT NOT NULL,
  `score_viabilidad` INT NOT NULL,
  `operator_proposed` VARCHAR(140) NOT NULL,
  `estimated_beneficiaries` INT NOT NULL,
  `status` VARCHAR(80) NOT NULL DEFAULT 'Propuesta conceptual',
  PRIMARY KEY (`id`),
  KEY `idx_legacy_block` (`block_id`),
  CONSTRAINT `fk_legacy_block` FOREIGN KEY (`block_id`) REFERENCES `blocks` (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
