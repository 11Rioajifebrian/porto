import "server-only";
import dns from "node:dns";
import mongoose from "mongoose";

// Opsional, untuk development lokal: sebagian jaringan Windows (DNS IPv6) membuat resolver Node
// gagal melakukan lookup SRV "mongodb+srv://" (querySrv ECONNREFUSED). Contoh: MONGODB_DNS_SERVERS=1.1.1.1,8.8.8.8
function applyDnsOverride() {
  const servers = (process.env.MONGODB_DNS_SERVERS ?? "")
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean);
  if (servers.length === 0) return;
  dns.setServers(servers);
  dns.promises.setServers(servers);
}

type Cache = { conn: typeof mongoose | null; promise: Promise<typeof mongoose> | null };

const globalForMongoose = globalThis as unknown as { __mongoose?: Cache };
const cached: Cache = globalForMongoose.__mongoose ?? { conn: null, promise: null };
globalForMongoose.__mongoose = cached;

export class DatabaseNotConfiguredError extends Error {
  constructor() {
    super("MONGODB_URI is not set");
    this.name = "DatabaseNotConfiguredError";
  }
}

export function isDatabaseConfigured() {
  return Boolean(process.env.MONGODB_URI);
}

export async function connectDB() {
  const uri = process.env.MONGODB_URI;
  if (!uri) throw new DatabaseNotConfiguredError();
  if (cached.conn) return cached.conn;
  if (!cached.promise) {
    applyDnsOverride();
    cached.promise = mongoose.connect(uri, { serverSelectionTimeoutMS: 8000 }).catch((err) => {
      cached.promise = null;
      throw err;
    });
  }
  cached.conn = await cached.promise;
  return cached.conn;
}
