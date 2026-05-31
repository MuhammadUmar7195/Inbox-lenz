import { cleanupOldSummaries } from "../services/thread-service.js";

async function runCleanup() {
  console.log("Starting data retention cleanup...");
  try {
    const deletedCount = await cleanupOldSummaries(30);
    console.log(
      `Cleanup complete. Deleted ${deletedCount} old summaries for free users.`,
    );
    process.exit(0);
  } catch (error) {
    console.error("Cleanup failed:", error);
    process.exit(1);
  }
}

runCleanup();
