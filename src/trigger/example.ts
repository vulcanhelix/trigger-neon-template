/**
 * Example Trigger.dev task
 * 
 * This is a starter template - replace with your actual task logic.
 */

import { task, logger } from "@trigger.dev/sdk";

export const exampleTask = task({
    id: "example-task",
    run: async (payload: { name: string }) => {
        logger.info("Running example task", { payload });

        // Your task logic here
        const result = `Hello, ${payload.name}!`;

        logger.info("Task completed", { result });
        return { success: true, result };
    },
});

// Scheduled task example
export const scheduledExample = task({
    id: "scheduled-example",
    // Add cron in trigger.config.ts or use schedules.task()
    run: async () => {
        logger.info("Running scheduled task");
        
        // Your scheduled logic here
        
        return { success: true, timestamp: new Date().toISOString() };
    },
});
