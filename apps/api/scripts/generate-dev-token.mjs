import dotenv from "dotenv";
import { SignJWT } from "jose";
import { fileURLToPath } from "node:url";

const envPath = new URL("../../../.env", import.meta.url);
dotenv.config({ path: fileURLToPath(envPath) });

const secret = process.env.JWT_SECRET;

if (!secret || new TextEncoder().encode(secret).length < 32) {
  throw new Error("JWT_SECRET must contain at least 32 bytes");
}

const token = await new SignJWT({
  userId: "20000000-0000-4000-8000-000000000001",
  tenantId: "10000000-0000-4000-8000-000000000001",
  role: "admin"
})
  .setProtectedHeader({ alg: "HS256" })
  .setIssuedAt()
  .setIssuer(process.env.JWT_ISSUER)
  .setAudience(process.env.JWT_AUDIENCE)
  .setExpirationTime("1h")
  .sign(new TextEncoder().encode(secret));

console.log(token);