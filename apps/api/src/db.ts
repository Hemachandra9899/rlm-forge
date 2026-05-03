import { PrismaClient } from "@prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";
import { config } from "./config.js";

const adapter = new PrismaPg({ connectionString: config.DIRECT_URL || config.DATABASE_URL });
export const prisma = new PrismaClient({ adapter });
