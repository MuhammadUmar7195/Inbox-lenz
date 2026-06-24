import { purgeOldJobs } from "../services/queue.js";
import { cleanupOldSummaries } from "../services/thread-service.js";
import { purgeStaleUsagePeriods } from "../services/usage.js";

async function runCleanup() {
  console.log("Starting data retention cleanup...");
  try {
    const [deletedSummaries, deletedJobs, deletedPeriods] = await Promise.all([
      cleanupOldSummaries(30),
      purgeOldJobs(7),
      purgeStaleUsagePeriods(8),
    ]);
    console.log(
      `Cleanup complete. Summaries: ${deletedSummaries}, jobs: ${deletedJobs}, usage periods: ${deletedPeriods}.`,
    );
    process.exit(0);
  } catch (error) {
    console.error("Cleanup failed:", error);
    process.exit(1);
  }
}

runCleanup();
