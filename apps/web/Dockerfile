# syntax=docker/dockerfile:1

FROM oven/bun:1.4.5 AS builder
WORKDIR /app
COPY bun.lock package.json bunfig.toml turbo.json tsconfig.json ./
COPY apps/web/package.json apps/web/package.json
# Fail the build if bun.lock is out of date instead of resolving new versions.
RUN bun install --frozen-lockfile --linker hoisted
COPY apps/web/ ./apps/web/
RUN bun run --cwd apps/web build

FROM oven/bun:1.4.5 AS runner
WORKDIR /app
ENV NODE_ENV=production
COPY bun.lock package.json bunfig.toml ./
COPY apps/web/package.json apps/web/package.json

RUN bun install --frozen-lockfile --production --linker hoisted

COPY --from=builder /app/apps/web/.output ./apps/web/.output

WORKDIR /app/apps/web

EXPOSE 3000
USER bun
CMD ["bun", "run", "start"]
