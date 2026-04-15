sqlite3 ../sensor_data.db < calibration.sql
-- 1) Таблица калибровки
CREATE TABLE IF NOT EXISTS calibration (
  address     INTEGER PRIMARY KEY,           -- 3..9
  coeff       REAL    NOT NULL DEFAULT 1.0,  -- множитель
  tare_raw    REAL    NOT NULL DEFAULT 0.0,  -- сырое значение в момент "tare"
  updated_at  TEXT    NOT NULL DEFAULT (datetime('now'))  -- когда нажали "tare"
);

-- 2) Базовые коэффициенты
INSERT INTO calibration(address, coeff) VALUES
 (3,0.092145),(4,0.061648),(5,0.091172),
 (6,0.092252),(7,0.091595),(8,0.061722),(9,0.091568)
ON CONFLICT(address) DO UPDATE SET coeff=excluded.coeff;

-- 3) Индекс по времени для быстрых выборок
CREATE INDEX IF NOT EXISTS idx_readings_ts ON readings(ts_iso);

-- 4) VIEW “сырое” (единый формат)
DROP VIEW IF EXISTS v_readings_raw;
CREATE VIEW v_readings_raw AS
SELECT ts_iso, mass3, mass4, mass5, mass6, mass7, mass8, mass9
FROM measurements;

-- 5) VIEW “калиброванное” (имена колонок те же, что у сырых)
DROP VIEW IF EXISTS v_readings_calibrated;
CREATE VIEW v_readings_calibrated AS
SELECT
  ts_iso,

  CASE
    WHEN mass3 IS NULL THEN NULL
    WHEN ts_iso < (SELECT updated_at FROM calibration WHERE address=3)
      THEN mass3 * (SELECT coeff FROM calibration WHERE address=3)
    ELSE (mass3 - (SELECT tare_raw FROM calibration WHERE address=3))
         * (SELECT coeff FROM calibration WHERE address=3)
  END AS mass3,

  CASE
    WHEN mass4 IS NULL THEN NULL
    WHEN ts_iso < (SELECT updated_at FROM calibration WHERE address=4)
      THEN mass4 * (SELECT coeff FROM calibration WHERE address=4)
    ELSE (mass4 - (SELECT tare_raw FROM calibration WHERE address=4))
         * (SELECT coeff FROM calibration WHERE address=4)
  END AS mass4,

  CASE
    WHEN mass5 IS NULL THEN NULL
    WHEN ts_iso < (SELECT updated_at FROM calibration WHERE address=5)
      THEN mass5 * (SELECT coeff FROM calibration WHERE address=5)
    ELSE (mass5 - (SELECT tare_raw FROM calibration WHERE address=5))
         * (SELECT coeff FROM calibration WHERE address=5)
  END AS mass5,

  CASE
    WHEN mass6 IS NULL THEN NULL
    WHEN ts_iso < (SELECT updated_at FROM calibration WHERE address=6)
      THEN mass6 * (SELECT coeff FROM calibration WHERE address=6)
    ELSE (mass6 - (SELECT tare_raw FROM calibration WHERE address=6))
         * (SELECT coeff FROM calibration WHERE address=6)
  END AS mass6,

  CASE
    WHEN mass7 IS NULL THEN NULL
    WHEN ts_iso < (SELECT updated_at FROM calibration WHERE address=7)
      THEN mass7 * (SELECT coeff FROM calibration WHERE address=7)
    ELSE (mass7 - (SELECT tare_raw FROM calibration WHERE address=7))
         * (SELECT coeff FROM calibration WHERE address=7)
  END AS mass7,

  CASE
    WHEN mass8 IS NULL THEN NULL
    WHEN ts_iso < (SELECT updated_at FROM calibration WHERE address=8)
      THEN mass8 * (SELECT coeff FROM calibration WHERE address=8)
    ELSE (mass8 - (SELECT tare_raw FROM calibration WHERE address=8))
         * (SELECT coeff FROM calibration WHERE address=8)
  END AS mass8,

  CASE
    WHEN mass9 IS NULL THEN NULL
    WHEN ts_iso < (SELECT updated_at FROM calibration WHERE address=9)
      THEN mass9 * (SELECT coeff FROM calibration WHERE address=9)
    ELSE (mass9 - (SELECT tare_raw FROM calibration WHERE address=9))
         * (SELECT coeff FROM calibration WHERE address=9)
  END AS mass9

FROM readings;
