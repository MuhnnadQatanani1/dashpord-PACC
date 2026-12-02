import sql from "mssql";
import { createHash } from "crypto";

let _pool: sql.ConnectionPool | null = null;

function getConnectionString(): string | undefined {
  const key = ["DATABASE", "_URL"].join("");
  return process.env[key] as string | undefined;
}

function sha256(input: string): string {
  return createHash("sha256").update(input).digest("hex");
}

async function ensureTables(pool: sql.ConnectionPool) {
  await pool.request().query(`
    IF NOT EXISTS (SELECT * FROM sys.tables WHERE name = 'reports')
    CREATE TABLE reports (
      id INT IDENTITY(1,1) PRIMARY KEY,
      category NVARCHAR(50) NOT NULL DEFAULT 'annual',
      title_ar NVARCHAR(500) NOT NULL,
      title_en NVARCHAR(500) NULL,
      description_ar NVARCHAR(MAX) NULL,
      description_en NVARCHAR(MAX) NULL,
      publish_date NVARCHAR(20) NOT NULL,
      pages INT NULL DEFAULT 0,
      size_mb FLOAT NULL DEFAULT 0,
      file_url NVARCHAR(1000) NULL,
      original_filename NVARCHAR(255) NULL,
      added_by NVARCHAR(255) NULL,
      is_published BIT NOT NULL DEFAULT 1,
      created_at DATETIME2 NOT NULL DEFAULT GETDATE(),
      updated_at DATETIME2 NOT NULL DEFAULT GETDATE()
    );
  `);

  const cols = await pool
    .request()
    .query("SELECT COLUMN_NAME FROM INFORMATION_SCHEMA.COLUMNS WHERE TABLE_NAME = 'reports'");
  const colNames = cols.recordset.map((r: Record<string, unknown>) => r.COLUMN_NAME as string);
  if (!colNames.includes("file_data")) {
    await pool.request().query("ALTER TABLE reports ADD file_data VARBINARY(MAX) NULL");
  }
  if (!colNames.includes("file_mime")) {
    await pool.request().query("ALTER TABLE reports ADD file_mime NVARCHAR(100) NULL");
  }
  if (!colNames.includes("is_published")) {
    await pool.request().query("ALTER TABLE reports ADD is_published BIT NOT NULL DEFAULT 1");
  }
  const extraReportCols: Array<[string, string]> = [
    ["period_covered", "NVARCHAR(255) NULL"],
    ["executive_summary_ar", "NVARCHAR(MAX) NULL"],
    ["executive_summary_en", "NVARCHAR(MAX) NULL"],
    ["methodology_ar", "NVARCHAR(MAX) NULL"],
    ["methodology_en", "NVARCHAR(MAX) NULL"],
    ["related_indicator_ids", "NVARCHAR(MAX) NULL"],
    ["cover_url", "NVARCHAR(500) NULL"],
  ];
  for (const [colName, colType] of extraReportCols) {
    if (!colNames.includes(colName)) {
      await pool.request().query(`ALTER TABLE reports ADD ${colName} ${colType}`);
    }
  }

  await pool.request().query(`
    IF NOT EXISTS (SELECT * FROM sys.tables WHERE name = 'admin_users')
    CREATE TABLE admin_users (
      id INT IDENTITY(1,1) PRIMARY KEY,
      email NVARCHAR(255) NOT NULL UNIQUE,
      password_hash NVARCHAR(255) NOT NULL,
      display_name NVARCHAR(255) NULL,
      created_at DATETIME2 NOT NULL DEFAULT GETDATE()
    );
  `);

  await pool.request().query(`
    IF NOT EXISTS (SELECT * FROM sys.tables WHERE name = 'admin_sessions')
    CREATE TABLE admin_sessions (
      token_hash NVARCHAR(128) PRIMARY KEY,
      admin_user_id INT NOT NULL,
      expires_at DATETIME2 NOT NULL,
      created_at DATETIME2 NOT NULL DEFAULT GETDATE(),
      CONSTRAINT FK_admin_sessions_user FOREIGN KEY (admin_user_id) REFERENCES admin_users(id)
    );
  `);

  await pool.request().query(`
    IF NOT EXISTS (SELECT * FROM sys.tables WHERE name = 'site_settings')
    CREATE TABLE site_settings (
      setting_key NVARCHAR(100) PRIMARY KEY,
      setting_value NVARCHAR(MAX) NULL,
      updated_at DATETIME2 NOT NULL DEFAULT GETDATE()
    );
  `);

  await pool.request().query(`
    IF NOT EXISTS (SELECT * FROM sys.tables WHERE name = 'portal_data_points')
    CREATE TABLE portal_data_points (
      id INT IDENTITY(1,1) PRIMARY KEY,
      dataset_key NVARCHAR(200) NOT NULL,
      row_key NVARCHAR(500) NOT NULL,
      metric_key NVARCHAR(500) NOT NULL DEFAULT 'value',
      year INT NOT NULL,
      value FLOAT NULL,
      note NVARCHAR(MAX) NULL,
      source_label NVARCHAR(500) NULL,
      updated_by NVARCHAR(255) NULL,
      created_at DATETIME2 NOT NULL DEFAULT GETDATE(),
      updated_at DATETIME2 NOT NULL DEFAULT GETDATE(),
      CONSTRAINT UQ_portal_data_points UNIQUE (dataset_key, row_key, metric_key, year)
    );
  `);

  const existing = await pool.request().query("SELECT COUNT(*) AS cnt FROM admin_users");
  const bootstrapEmail = process.env.ADMIN_EMAIL?.trim();
  const bootstrapPassword = process.env.ADMIN_PASSWORD;
  if (existing.recordset[0].cnt === 0 && bootstrapEmail && bootstrapPassword) {
    await pool
      .request()
      .input("email", sql.NVarChar(255), bootstrapEmail)
      .input("hash", sql.NVarChar(255), sha256(bootstrapPassword))
      .input("name", sql.NVarChar(255), process.env.ADMIN_DISPLAY_NAME?.trim() || "Administrator")
      .query(
        "INSERT INTO admin_users (email, password_hash, display_name) VALUES (@email, @hash, @name)",
      );
  }

  await pool.request().query(`
    IF NOT EXISTS (SELECT * FROM sys.tables WHERE name = 'opinion_poll_responses')
    CREATE TABLE opinion_poll_responses (
      id INT IDENTITY(1,1) PRIMARY KEY,
      rating INT NOT NULL CHECK (rating BETWEEN 1 AND 5),
      feedback NVARCHAR(MAX) NULL,
      locale NVARCHAR(5) NULL,
      page_path NVARCHAR(1000) NULL,
      user_agent NVARCHAR(1000) NULL,
      created_at DATETIME2 NOT NULL DEFAULT GETDATE()
    );
  `);

  await pool.request().query(`
    IF NOT EXISTS (SELECT * FROM sys.tables WHERE name = 'stories')
    CREATE TABLE stories (
      id UNIQUEIDENTIFIER PRIMARY KEY DEFAULT NEWID(),
      title_ar NVARCHAR(MAX) NOT NULL,
      title_en NVARCHAR(MAX) NOT NULL,
      body_ar NVARCHAR(MAX) NOT NULL,
      body_en NVARCHAR(MAX) NOT NULL,
      highlight_ar NVARCHAR(MAX) NULL,
      highlight_en NVARCHAR(MAX) NULL,
      callout_ar NVARCHAR(MAX) NULL,
      callout_en NVARCHAR(MAX) NULL,
      author_name_ar NVARCHAR(200) NULL,
      author_name_en NVARCHAR(200) NULL,
      author_title_ar NVARCHAR(200) NULL,
      author_title_en NVARCHAR(200) NULL,
      author_image_url NVARCHAR(500) NULL,
      year_range NVARCHAR(50) NULL,
      is_published BIT NOT NULL DEFAULT 1,
      display_order INT NOT NULL DEFAULT 0,
      created_at DATETIME2 NOT NULL DEFAULT GETDATE(),
      updated_at DATETIME2 NOT NULL DEFAULT GETDATE()
    );
  `);
}

export async function getPool(): Promise<sql.ConnectionPool> {
  if (_pool && _pool.connected) return _pool;
  const connectionString = getConnectionString();
  if (!connectionString) throw new Error("DATABASE_URL is not set");

  _pool = new sql.ConnectionPool(connectionString);
  await _pool.connect();
  await ensureTables(_pool);
  return _pool;
}

export { sha256 };
