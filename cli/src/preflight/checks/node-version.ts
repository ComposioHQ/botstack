import { readFileSync } from "node:fs";
import { z } from "zod";
import type { PreflightProblem } from "../preflight-problem.ts";

const packageJson = new URL("../../../package.json", import.meta.url);

const packageSchema = z.object({ engines: z.object({ node: z.string() }) });

function parts(version: string): number[] {
  return version
    .replace(/^[^\d]*/, "")
    .split(".")
    .map((part) => Number.parseInt(part, 10) || 0);
}

export function checkNodeVersion(): PreflightProblem | undefined {
  const { engines } = packageSchema.parse(
    JSON.parse(readFileSync(packageJson, "utf8")),
  );
  const floor = engines.node.replace(/^>=/, "");
  const have = parts(process.versions.node);
  const need = parts(floor);
  const difference =
    need.map((n, i) => (have[i] ?? 0) - n).find((d) => d !== 0) ?? 0;
  if (difference >= 0) return undefined;
  return {
    what: `Node ${process.versions.node} is too old; this setup needs Node ${floor} or newer`,
    fix: `Install Node ${floor} or newer from https://nodejs.org.`,
  };
}
