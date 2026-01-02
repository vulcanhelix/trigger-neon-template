import { defineConfig } from "@trigger.dev/sdk";
import { prismaExtension } from "@trigger.dev/build/extensions/prisma";

export default defineConfig({
    // TODO: Replace with your Trigger.dev project ID
    project: "proj_REPLACE_ME",
    runtime: "node",
    logLevel: "log",
    maxDuration: 300,
    retries: {
        enabledInDev: true,
        default: {
            maxAttempts: 3,
            minTimeoutInMs: 1000,
            maxTimeoutInMs: 10000,
            factor: 2,
            randomize: true,
        },
    },
    dirs: ["src/trigger"],
    build: {
        external: ["googleapis"],
        extensions: [
            // Prisma 7 with prisma-client provider uses modern mode
            prismaExtension({
                mode: "modern",
            }),
        ],
    },
});
