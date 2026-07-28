import { neon } from "@neondatabase/serverless";
import { drizzle } from "drizzle-orm/neon-http";
import * as schema from "./schema";

const rawUrl = process.env.DATABASE_URL?.trim() || "";
const isValidUrl =
  rawUrl.length > 10 &&
  (rawUrl.startsWith("postgres://") || rawUrl.startsWith("postgresql://"));

export const sqlClient = isValidUrl ? neon(rawUrl) : null;
export const db = sqlClient ? drizzle(sqlClient, { schema }) : null;

export const isDbConnected = Boolean(db);

