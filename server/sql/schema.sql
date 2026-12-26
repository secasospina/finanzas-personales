-- =============================================================
-- Finanzas Personales - Esquema de base de datos (versión 1)
-- PostgreSQL 13+ (gen_random_uuid() es nativo, no requiere extensión)
--
-- Borrado suave (soft delete): income_sources, categories y
-- transactions tienen deleted_at. Borrar = marcar la fecha, no
-- eliminar la fila. Las consultas deben filtrar deleted_at IS NULL.
-- Esto prepara la sincronización del modo offline (versión 2).
-- =============================================================

-- -------------------------------------------------------------
-- Función que actualiza updated_at automáticamente en cada UPDATE
-- -------------------------------------------------------------
CREATE OR REPLACE FUNCTION set_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- -------------------------------------------------------------
-- users: los usuarios de la app
-- password_hash guarda la contraseña cifrada (bcrypt), nunca en texto plano
-- -------------------------------------------------------------
CREATE TABLE users (
  id             UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name           VARCHAR(100) NOT NULL,
  email          VARCHAR(255) NOT NULL UNIQUE,
  password_hash  VARCHAR(255) NOT NULL,
  created_at  TIMESTAMPTZ  NOT NULL DEFAULT now(),
  updated_at  TIMESTAMPTZ  NOT NULL DEFAULT now()
);

-- -------------------------------------------------------------
-- goals: metas de porcentaje del usuario (regla 50/30/20 por defecto)
-- Un solo registro por usuario y los tres porcentajes suman 100
-- -------------------------------------------------------------
CREATE TABLE goals (
  id           UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id      UUID NOT NULL UNIQUE REFERENCES users(id) ON DELETE CASCADE,
  needs_pct    SMALLINT NOT NULL DEFAULT 50 CHECK (needs_pct   BETWEEN 0 AND 100),
  wants_pct    SMALLINT NOT NULL DEFAULT 30 CHECK (wants_pct   BETWEEN 0 AND 100),
  savings_pct  SMALLINT NOT NULL DEFAULT 20 CHECK (savings_pct BETWEEN 0 AND 100),
  created_at   TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at   TIMESTAMPTZ NOT NULL DEFAULT now(),
  CONSTRAINT goals_sum_100 CHECK (needs_pct + wants_pct + savings_pct = 100)
);

-- -------------------------------------------------------------
-- income_sources: de dónde llega el dinero (ej. "Contrato Alcaldía")
-- type:      fees = honorarios, salary = salario, other = otro
-- frequency: biweekly = quincenal, monthly = mensual, variable
-- -------------------------------------------------------------
CREATE TABLE income_sources (
  id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id     UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  name        VARCHAR(100) NOT NULL,
  type        VARCHAR(20)  NOT NULL CHECK (type IN ('fees', 'salary', 'other')),
  frequency   VARCHAR(20)  NOT NULL CHECK (frequency IN ('biweekly', 'monthly', 'variable')),
  is_active   BOOLEAN      NOT NULL DEFAULT true,
  created_at  TIMESTAMPTZ  NOT NULL DEFAULT now(),
  updated_at  TIMESTAMPTZ  NOT NULL DEFAULT now(),
  deleted_at  TIMESTAMPTZ
);

-- Nombre único por usuario, sin contar las fuentes borradas
CREATE UNIQUE INDEX uq_income_sources_user_name
  ON income_sources (user_id, name)
  WHERE deleted_at IS NULL;

-- -------------------------------------------------------------
-- categories: categorías de gasto (ej. "Arriendo", "Restaurantes")
-- budget_group: needs = necesidades, wants = gustos,
--               savings = ahorro y deudas
-- -------------------------------------------------------------
CREATE TABLE categories (
  id            UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id       UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  name          VARCHAR(100) NOT NULL,
  budget_group  VARCHAR(20)  NOT NULL CHECK (budget_group IN ('needs', 'wants', 'savings')),
  is_fixed      BOOLEAN      NOT NULL DEFAULT false,
  is_active     BOOLEAN      NOT NULL DEFAULT true,
  created_at    TIMESTAMPTZ  NOT NULL DEFAULT now(),
  updated_at    TIMESTAMPTZ  NOT NULL DEFAULT now(),
  deleted_at    TIMESTAMPTZ
);

-- Nombre único por usuario, sin contar las categorías borradas
CREATE UNIQUE INDEX uq_categories_user_name
  ON categories (user_id, name)
  WHERE deleted_at IS NULL;

-- -------------------------------------------------------------
-- transactions: cada movimiento de dinero (ingreso o egreso)
-- - amount siempre positivo, en pesos (COP) como entero;
--   type indica si suma (income) o resta (expense)
-- - transaction_date: el día en que ocurrió (no cuándo se registró)
-- - un ingreso lleva fuente y no categoría; un egreso, lo contrario
-- -------------------------------------------------------------
CREATE TABLE transactions (
  id                UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id           UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  type              VARCHAR(10)  NOT NULL CHECK (type IN ('income', 'expense')),
  amount            BIGINT       NOT NULL CHECK (amount > 0),
  transaction_date  DATE         NOT NULL,
  income_source_id  UUID REFERENCES income_sources(id) ON DELETE RESTRICT,
  category_id       UUID REFERENCES categories(id)     ON DELETE RESTRICT,
  note              VARCHAR(255),
  created_at        TIMESTAMPTZ  NOT NULL DEFAULT now(),
  updated_at        TIMESTAMPTZ  NOT NULL DEFAULT now(),
  deleted_at        TIMESTAMPTZ,
  CONSTRAINT transactions_type_reference CHECK (
    (type = 'income'  AND income_source_id IS NOT NULL AND category_id IS NULL)
    OR
    (type = 'expense' AND category_id IS NOT NULL AND income_source_id IS NULL)
  )
);

-- Índice para filtrar rápido los movimientos vigentes de un usuario por mes
CREATE INDEX idx_transactions_user_date
  ON transactions (user_id, transaction_date)
  WHERE deleted_at IS NULL;

-- -------------------------------------------------------------
-- Triggers: mantienen updated_at al día en todas las tablas
-- -------------------------------------------------------------
CREATE TRIGGER trg_users_updated_at
  BEFORE UPDATE ON users
  FOR EACH ROW EXECUTE FUNCTION set_updated_at();

CREATE TRIGGER trg_goals_updated_at
  BEFORE UPDATE ON goals
  FOR EACH ROW EXECUTE FUNCTION set_updated_at();

CREATE TRIGGER trg_income_sources_updated_at
  BEFORE UPDATE ON income_sources
  FOR EACH ROW EXECUTE FUNCTION set_updated_at();

CREATE TRIGGER trg_categories_updated_at
  BEFORE UPDATE ON categories
  FOR EACH ROW EXECUTE FUNCTION set_updated_at();

CREATE TRIGGER trg_transactions_updated_at
  BEFORE UPDATE ON transactions
  FOR EACH ROW EXECUTE FUNCTION set_updated_at();
