import "dotenv/config";

const mongoUri = process.env.MONGODB_URI;
const jwtAccessSecret = process.env.JWT_ACCESS_SECRET;

if (!jwtAccessSecret) {
  throw new Error("JWT_ACCESS_SECRET is not configured");
}

if (!mongoUri) {
  throw new Error("MONGODB_URI is not configured");
}

if (mongoUri.includes("<") || mongoUri.includes(">")) {
  throw new Error("MONGODB_URI contains placeholder credentials");
}

if (!jwtAccessSecret) {
  throw new Error("JWT_ACCESS_SECRET is not configured");
}

export const env = {
  jwtAccessSecret,
  mongoUri,
  port: Number(process.env.PORT) || 5000,
};
