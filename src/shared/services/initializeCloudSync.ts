import { getCloudSyncScheduler } from "@/shared/services/cloudSyncScheduler";
import { isSlimProfile } from "@/shared/constants/craftProfile";
import { cleanupProviderConnections } from "@/lib/db/providers";

/**
 * Initialize cloud sync scheduler
 * This should be called when the application starts
 */
export async function initializeCloudSync() {
  try {
    // Cleanup null fields from existing data
    await cleanupProviderConnections();

    // Leave local model health, budget resets and token checks running in initCloudSync.
    if (isSlimProfile()) return;

    // Create scheduler instance with default 15-minute interval
    const scheduler = await getCloudSyncScheduler(null, 15);

    // Start the scheduler
    await scheduler.start();

    return scheduler;
  } catch (error) {
    console.error("[CloudSync] Error initializing scheduler:", error);
    throw error;
  }
}

// For development/testing purposes
if (typeof require !== "undefined" && require.main === module) {
  initializeCloudSync().catch((err) => console.error("[CloudSync] init failed:", err));
}

export default initializeCloudSync;
