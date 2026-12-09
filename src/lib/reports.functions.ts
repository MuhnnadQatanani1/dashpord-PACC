import { createServerFn } from "@tanstack/react-start";
import { getCurrentAdmin, requireAdmin } from "./admin-session.server";

export type ReportCategory = "annual" | "quarterly" | "specialized" | "surveys" | "international";

export interface ReportItem {
  id: string;
  category: ReportCategory;
  title_ar: string;
  title_en: string;
  description_ar: string;
  description_en: string;
  publish_date: string;
  pages: number;
  size_mb: number;
  file_url: string | null;
  original_filename: string | null;
  added_by: string | null;
  is_published: boolean;
  created_at: string;
  updated_at: string;
  file_mime: string | null;
}

export const REPORT_CATEGORIES: ReportCategory[] = [
  "annual",
  "quarterly",
  "specialized",
  "surveys",
  "international",
];

function normalizeReportRow(row: Record<string, unknown>): ReportItem {
  return {
    ...row,
    file_data: undefined,
    is_published: Boolean(row.is_published),
    created_at:
      row.created_at instanceof Date ? row.created_at.toISOString() : String(row.created_at ?? ""),
    updated_at:
      row.updated_at instanceof Date ? row.updated_at.toISOString() : String(row.updated_at ?? ""),
  } as unknown as ReportItem;
}

export const getReports = createServerFn({ method: "GET" }).handler(async () => {
  const sql = (await import("mssql")).default;
  const { getPool } = await import("./db.server");
  const pool = await getPool();
  const result = await pool
    .request()
    .query("SELECT * FROM reports WHERE is_published = 1 ORDER BY publish_date DESC, created_at DESC");
  return (result.recordset as Record<string, unknown>[]).map(normalizeReportRow);
});

export const getAdminReports = createServerFn({ method: "GET" }).handler(async () => {
  await requireAdmin();
  const sql = (await import("mssql")).default;
  const { getPool } = await import("./db.server");
  const pool = await getPool();
  const result = await pool
    .request()
    .query("SELECT * FROM reports ORDER BY publish_date DESC, created_at DESC");
  return (result.recordset as Record<string, unknown>[]).map(normalizeReportRow);
});

export const createReport = createServerFn({ method: "POST" })
  .validator((d: Partial<ReportItem> & { file_data_b64?: string }) => d)
  .handler(async ({ data }) => {
    await requireAdmin();
    const sql = (await import("mssql")).default;
    const { getPool } = await import("./db.server");
    const pool = await getPool();
    const fileBuf = data.file_data_b64 ? Buffer.from(data.file_data_b64, "base64") : null;
    await pool
      .request()
      .input("category", sql.NVarChar(50), data.category ?? "annual")
      .input("title_ar", sql.NVarChar(500), data.title_ar ?? "")
      .input("title_en", sql.NVarChar(500), data.title_en ?? null)
      .input("description_ar", sql.NVarChar(sql.MAX), data.description_ar ?? null)
      .input("description_en", sql.NVarChar(sql.MAX), data.description_en ?? null)
      .input("publish_date", sql.NVarChar(20), data.publish_date ?? "")
      .input("pages", sql.Int, data.pages ?? 0)
      .input("size_mb", sql.Float, data.size_mb ?? 0)
      .input("file_url", sql.NVarChar(1000), data.file_url ?? null)
      .input("original_filename", sql.NVarChar(255), data.original_filename ?? null)
      .input("added_by", sql.NVarChar(255), data.added_by ?? null)
      .input("is_published", sql.Bit, data.is_published ?? true)
      .input("file_data", sql.VarBinary(sql.MAX), fileBuf)
      .input("file_mime", sql.NVarChar(100), data.file_mime ?? null)
      .query(
        `INSERT INTO reports (category, title_ar, title_en, description_ar, description_en, publish_date, pages, size_mb, file_url, original_filename, added_by, is_published, file_data, file_mime)
         VALUES (@category, @title_ar, @title_en, @description_ar, @description_en, @publish_date, @pages, @size_mb, @file_url, @original_filename, @added_by, @is_published, @file_data, @file_mime)`,
      );
  });

export const updateReport = createServerFn({ method: "POST" })
  .validator((d: Partial<ReportItem> & { id: string; file_data_b64?: string }) => d)
  .handler(async ({ data }) => {
    await requireAdmin();
    const sql = (await import("mssql")).default;
    const { getPool } = await import("./db.server");
    const pool = await getPool();
    const fileBuf = data.file_data_b64 ? Buffer.from(data.file_data_b64, "base64") : null;
    const req = pool.request();
    req
      .input("id", sql.Int, Number(data.id))
      .input("category", sql.NVarChar(50), data.category ?? "annual")
      .input("title_ar", sql.NVarChar(500), data.title_ar ?? "")
      .input("title_en", sql.NVarChar(500), data.title_en ?? null)
      .input("description_ar", sql.NVarChar(sql.MAX), data.description_ar ?? null)
      .input("description_en", sql.NVarChar(sql.MAX), data.description_en ?? null)
      .input("publish_date", sql.NVarChar(20), data.publish_date ?? "")
      .input("pages", sql.Int, data.pages ?? 0)
      .input("size_mb", sql.Float, data.size_mb ?? 0)
      .input("file_url", sql.NVarChar(1000), data.file_url ?? null)
      .input("original_filename", sql.NVarChar(255), data.original_filename ?? null)
      .input("added_by", sql.NVarChar(255), data.added_by ?? null)
      .input("is_published", sql.Bit, data.is_published ?? true)
      .input("file_mime", sql.NVarChar(100), data.file_mime ?? null);

    if (fileBuf) {
      req.input("file_data", sql.VarBinary(sql.MAX), fileBuf);
      await req.query(
        `UPDATE reports SET category=@category, title_ar=@title_ar, title_en=@title_en,
         description_ar=@description_ar, description_en=@description_en, publish_date=@publish_date,
         pages=@pages, size_mb=@size_mb, file_url=@file_url, original_filename=@original_filename,
         added_by=@added_by, is_published=@is_published, file_data=@file_data, file_mime=@file_mime, updated_at=GETDATE()
         WHERE id=@id`,
      );
    } else {
      await req.query(
        `UPDATE reports SET category=@category, title_ar=@title_ar, title_en=@title_en,
         description_ar=@description_ar, description_en=@description_en, publish_date=@publish_date,
         pages=@pages, size_mb=@size_mb, file_url=@file_url, original_filename=@original_filename,
         added_by=@added_by, is_published=@is_published, file_mime=@file_mime, updated_at=GETDATE()
         WHERE id=@id`,
      );
    }
  });

export const deleteReport = createServerFn({ method: "POST" })
  .validator((d: { id: string }) => d)
  .handler(async ({ data }) => {
    await requireAdmin();
    const sql = (await import("mssql")).default;
    const { getPool } = await import("./db.server");
    const pool = await getPool();
    await pool
      .request()
      .input("id", sql.Int, Number(data.id))
      .query("DELETE FROM reports WHERE id=@id");
  });

export const getReportById = createServerFn({ method: "GET" })
  .validator((d: { id: string }) => d)
  .handler(async ({ data }) => {
    const admin = await getCurrentAdmin().catch(() => null);
    const sql = (await import("mssql")).default;
    const { getPool } = await import("./db.server");
    const pool = await getPool();
    const result = await pool
      .request()
      .input("id", sql.Int, Number(data.id))
      .query(
        admin
          ? "SELECT * FROM reports WHERE id = @id"
          : "SELECT * FROM reports WHERE id = @id AND is_published = 1",
      );
    const row = result.recordset[0] as Record<string, unknown> | undefined;
    if (!row) return null;
    return normalizeReportRow(row);
  });

export const getReportFile = createServerFn({ method: "GET" })
  .validator((d: { id: string }) => d)
  .handler(async ({ data }) => {
    const admin = await getCurrentAdmin().catch(() => null);
    const sql = (await import("mssql")).default;
    const { getPool } = await import("./db.server");
    const pool = await getPool();
    const result = await pool
      .request()
      .input("id", sql.Int, Number(data.id))
      .query(
        admin
          ? "SELECT file_data, file_mime, original_filename FROM reports WHERE id = @id"
          : "SELECT file_data, file_mime, original_filename FROM reports WHERE id = @id AND is_published = 1",
      );
    const row = result.recordset[0] as Record<string, unknown> | undefined;
    if (!row || !row.file_data) return null;
    const buf = row.file_data as Buffer;
    return {
      data_b64: buf.toString("base64"),
      mime: (row.file_mime as string) || "application/octet-stream",
      filename: (row.original_filename as string) || "report",
    };
  });
