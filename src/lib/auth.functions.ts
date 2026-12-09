import { createServerFn } from "@tanstack/react-start";
import {
  endAdminSession,
  getCurrentAdmin,
  requireAdmin,
  startAdminSession,
} from "./admin-session.server";

export interface AdminUser {
  id: number;
  email: string;
  display_name: string | null;
}

export const adminLogin = createServerFn({ method: "POST" })
  .validator((d: { email: string; password: string }) => d)
  .handler(async ({ data }): Promise<AdminUser | null> => {
    const sql = (await import("mssql")).default;
    const { getPool, sha256 } = await import("./db.server");
    const pool = await getPool();
    const result = await pool
      .request()
      .input("email", sql.NVarChar(255), data.email)
      .input("hash", sql.NVarChar(255), sha256(data.password))
      .query(
        "SELECT id, email, display_name FROM admin_users WHERE email = @email AND password_hash = @hash",
      );
    const user = result.recordset[0] ?? null;
    if (user) await startAdminSession(user.id);
    return user;
  });

export const getAdminSession = createServerFn({ method: "GET" }).handler(async () => {
  try {
    return await getCurrentAdmin();
  } catch {
    return null;
  }
});

export const adminLogout = createServerFn({ method: "POST" }).handler(async () => {
  await endAdminSession();
  return { ok: true };
});

export type ChangePasswordResult = {
  ok: boolean;
  reason?: "auth" | "short" | "error";
};

export const adminChangePassword = createServerFn({ method: "POST" })
  .validator((d: { currentPassword: string; newPassword: string }) => d)
  .handler(async ({ data }): Promise<ChangePasswordResult> => {
    try {
      const admin = await requireAdmin();
      if (!data.currentPassword || data.newPassword.length < 8) {
        return { ok: false, reason: "short" };
      }

      const sql = (await import("mssql")).default;
      const { getPool, sha256 } = await import("./db.server");
      const pool = await getPool();

      const current = await pool
        .request()
        .input("id", sql.Int, admin.id)
        .input("hash", sql.NVarChar(255), sha256(data.currentPassword))
        .query("SELECT id FROM admin_users WHERE id = @id AND password_hash = @hash");

      if (!current.recordset[0]) return { ok: false, reason: "auth" };

      await pool
        .request()
        .input("id", sql.Int, admin.id)
        .input("hash", sql.NVarChar(255), sha256(data.newPassword))
        .query("UPDATE admin_users SET password_hash = @hash WHERE id = @id");

      // Invalidate every session for this admin so the old password cannot be reused.
      await pool
        .request()
        .input("id", sql.Int, admin.id)
        .query("DELETE FROM admin_sessions WHERE admin_user_id = @id");

      return { ok: true };
    } catch {
      return { ok: false, reason: "error" };
    }
  });
