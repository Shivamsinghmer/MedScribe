import mongoose from "mongoose";
import dns from "node:dns";
import { Resolver } from "node:dns";

// ── DNS Fix ─────────────────────────────────────────────────────────────────
// Root cause: default DNS is 127.0.0.1 (local stub resolver) which refuses
// SRV queries, breaking mongodb+srv:// connection strings.
// Confirmed: TCP to Atlas shard is fine. 8.8.8.8 resolves SRV correctly.
//
// The MongoDB Node.js driver calls dns.promises.resolve(hostname, 'SRV') and
// dns.promises.resolve(hostname, 'TXT'). We replace those with versions backed
// by a custom Resolver pointed at reliable public DNS servers.

const publicResolver = new Resolver();
publicResolver.setServers(["8.8.8.8:53", "1.1.1.1:53", "8.8.4.4:53"]);

const _origResolve = dns.promises.resolve;

dns.promises.resolve = async (hostname, rrtype) => {
  if (rrtype === "SRV") {
    return new Promise((resolve, reject) =>
      publicResolver.resolveSrv(hostname, (err, records) =>
        err ? reject(err) : resolve(records)
      )
    );
  }
  if (rrtype === "TXT") {
    return new Promise((resolve, reject) =>
      publicResolver.resolveTxt(hostname, (err, records) =>
        err ? reject(err) : resolve(records)
      )
    );
  }
  return _origResolve(hostname, rrtype);
};

// Also patch the callback-style APIs just in case
dns.resolveSrv = publicResolver.resolveSrv.bind(publicResolver);
dns.resolveTxt = publicResolver.resolveTxt.bind(publicResolver);
dns.resolve4   = publicResolver.resolve4.bind(publicResolver);
dns.setDefaultResultOrder("ipv4first");
// ────────────────────────────────────────────────────────────────────────────

let cached = global.mongoose;
if (!cached) {
  cached = global.mongoose = { conn: null, promise: null };
}

export async function connectDB() {
  const MONGODB_URI = process.env.MONGODB_URI;
  if (!MONGODB_URI) throw new Error("Please define MONGODB_URI in .env.local");

  if (cached.conn) return cached.conn;

  if (!cached.promise) {
    // Ensure a database name is present (Atlas URIs sometimes end with just '/')
    const _u = new URL(MONGODB_URI);
    const dbInPath = _u.pathname.replace(/^\//, "").split("?")[0].split("/")[0];
    if (!dbInPath) _u.pathname = "/medscribe";
    const uri = _u.toString();

    cached.promise = mongoose
      .connect(uri, {
        bufferCommands: false,
        serverSelectionTimeoutMS: 15000,
        connectTimeoutMS: 15000,
        socketTimeoutMS: 45000,
        family: 4,
      })
      .then((m) => {
        console.log("✅ MongoDB connected");
        return m;
      })
      .catch((err) => {
        cached.promise = null; // allow retry on next request
        throw err;
      });
  }

  cached.conn = await cached.promise;
  return cached.conn;
}
