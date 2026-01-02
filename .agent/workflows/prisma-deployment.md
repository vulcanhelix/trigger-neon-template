---
description: Prisma + Trigger.dev cross-platform binary targets troubleshooting (Linux/macOS compatibility)
---

# Prisma + Trigger.dev Cross-Platform Binary Targets

## Problem Summary

When developing on **macOS** and deploying to **Trigger.dev** (which runs on **Linux**), Prisma client binaries generated locally will fail at runtime because they're compiled for the wrong platform.

### Symptoms

- Deployment succeeds, but tasks fail at runtime
- Errors like: `Error: Query engine library for current platform "debian-openssl-X.X.x" could not be found`
- Errors mentioning: `You may have forgotten to run prisma generate`
- Tasks work locally on macOS but crash on Trigger.dev

## Root Cause

Prisma generates platform-specific binary query engines. When you run `prisma generate` on macOS, it creates `darwin` binaries. Trigger.dev runs tasks in Linux containers, which cannot execute macOS binaries.

## Solution

### 1. Update `prisma/schema.prisma`

Add the `binaryTargets` configuration to the generator block:

```prisma
generator client {
  provider      = "prisma-client-js"
  binaryTargets = ["native", "debian-openssl-3.0.x"]
}
```

**Explanation:**
- `native` - Generates binaries for your local development machine (macOS/Windows/Linux)
- `debian-openssl-3.0.x` - Generates binaries for Debian-based Linux (used by most container runtimes including Trigger.dev)

// turbo
### 2. Regenerate Prisma Client

After updating the schema, regenerate the client:

```bash
npx prisma generate
```

### 3. Verify Binary Files

Check that both binary targets are generated:

```bash
ls -la node_modules/.prisma/client/
```

You should see files for both `darwin` and `debian` platforms.

// turbo
### 4. Redeploy to Trigger.dev

```bash
npx trigger.dev@latest deploy
```

## Additional Binary Targets (if needed)

If you encounter issues with Alpine Linux or other distributions, add additional targets:

```prisma
generator client {
  provider      = "prisma-client-js"
  binaryTargets = [
    "native",
    "debian-openssl-3.0.x",
    "linux-musl-openssl-3.0.x"  // For Alpine Linux
  ]
}
```

### Common Binary Target Values

| Target | Use Case |
|--------|----------|
| `native` | Local development (auto-detects OS) |
| `debian-openssl-3.0.x` | Debian/Ubuntu Linux containers |
| `linux-musl-openssl-3.0.x` | Alpine Linux containers |
| `rhel-openssl-3.0.x` | RHEL/CentOS/Fedora containers |

## Trigger.dev Specific Configuration

Ensure `trigger.config.ts` includes the Prisma extension:

```typescript
import { defineConfig } from "@trigger.dev/sdk/v3";
import { prismaExtension } from "@trigger.dev/build/extensions/prisma";

export default defineConfig({
  // ... other config
  build: {
    extensions: [
      // For Prisma 7 with prisma-client provider:
      prismaExtension({ mode: "modern" }),
      
      // For Prisma 5.x/6.x with prisma-client-js:
      // prismaExtension({ mode: "legacy", schema: "prisma/schema.prisma" }),
    ],
  },
});
```

This extension ensures Prisma client files are properly bundled for deployment.

## Verification Checklist

- [ ] `binaryTargets` includes `"native"` and `"debian-openssl-3.0.x"` in `schema.prisma`
- [ ] Ran `npx prisma generate` after updating schema
- [ ] `prismaExtension` is configured in `trigger.config.ts`
- [ ] Redeployed to Trigger.dev after changes

## Related Issues

- Neon database connections work identically on both platforms (no special config needed)
- This issue affects ANY Prisma deployment to Linux, not just Trigger.dev
- The same fix applies to Vercel, Railway, Fly.io, Docker containers, etc.