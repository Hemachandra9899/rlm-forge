import { Queue, type ConnectionOptions } from "bullmq";
import { createRequire } from "module";
import { config } from "./config.js";

const require = createRequire(import.meta.url);
const IORedis = require("ioredis");

export const redisConnection: ConnectionOptions = new IORedis(config.REDIS_URL, {
  maxRetriesPerRequest: null,
}) as unknown as ConnectionOptions;

export const researchQueue = new Queue("research-jobs", {
  connection: redisConnection,
});
