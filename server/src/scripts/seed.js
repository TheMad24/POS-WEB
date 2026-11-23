import { env } from "../config/env.js";
import { connectDB, disconnectDB } from "../config/db.js";
import { User } from "../models/User.js";
import { hashPassword } from "../utils/password.js";
import { ROLES } from "../config/roles.js";

if (env.NODE_ENV === "production") {
  console.error("Refusing to seed in production.");
  process.exit(1);
}

await connectDB();

await User.deleteMany({});

const users = [
  { name: "Admin", username: "admin", password: "Admin12345", roles: [ROLES.ADMIN] },
  { name: "Salesman One", username: "sales1", password: "Sales12345", roles: [ROLES.SALESMAN] },
  { name: "Salesman Two", username: "sales2", password: "Sales12345", roles: [ROLES.SALESMAN, ROLES.ECOM_SALESMAN] },
];

for (const { password, ...rest } of users) {
  await User.create({ ...rest, passwordHash: await hashPassword(password) });
}

console.log(`Seeded ${users.length} users.`);
await disconnectDB();