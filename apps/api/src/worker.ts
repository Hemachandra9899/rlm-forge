import { Worker } from "bullmq";
import { prisma } from "./db.js";
import { redisConnection } from "./queue.js";
import { config } from "./config.js";

const RLM_RUNTIME_URL = config.RLM_RUNTIME_URL;

new Worker(
  "research-jobs",
  async (job) => {
    const { researchJobId } = job.data as { researchJobId: string };

    const researchJob = await prisma.researchJob.update({
      where: { id: researchJobId },
      data: { status: "RUNNING" },
    });

    const run = await prisma.agentRun.create({
      data: {
        projectId: researchJob.projectId,
        jobId: researchJob.id,
        query: researchJob.question,
        depth: 0,
        status: "RUNNING",
      },
    });

    const runtimeResp = await fetch(`${RLM_RUNTIME_URL}/execute`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        runId: run.id,
        projectId: researchJob.projectId,
        query: researchJob.question,
      }),
    });

    const runtimeResult = await runtimeResp.json();

    await prisma.agentStep.create({
      data: {
        runId: run.id,
        stepIndex: 0,
        code: null,
        stdout: JSON.stringify(runtimeResult),
        stderr: null,
        result: runtimeResult,
      },
    });

    const report = await prisma.report.create({
      data: {
        projectId: researchJob.projectId,
        jobId: researchJob.id,
        title: "Day 1 Placeholder Report",
        content:
          "RLM Forge infra is working with Prisma + BullMQ. Real NVIDIA model reasoning starts next.",
        metadata: {
          runtimeResult,
        },
      },
    });

    await prisma.agentRun.update({
      where: { id: run.id },
      data: {
        status: "COMPLETED",
        finalOutput: runtimeResult,
      },
    });

    await prisma.researchJob.update({
      where: { id: researchJob.id },
      data: { status: "COMPLETED" },
    });

    return {
      reportId: report.id,
      status: "completed",
    };
  },
  { connection: redisConnection }
);

console.log("RLM Forge worker running...");
