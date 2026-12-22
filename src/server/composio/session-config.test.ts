import { describe, expect, it } from "vitest";
import { composioSessionConfig, maxAccountsPerApp } from "./session-config";

describe("composioSessionConfig", () => {
  it("turns on multi-account and keeps slackbot off", () => {
    expect(maxAccountsPerApp).toBe(5);
    expect(composioSessionConfig()).toEqual({
      toolkits: { disable: ["slackbot"] },
      multiAccount: {
        enable: true,
        maxAccountsPerToolkit: 5,
        requireExplicitSelection: true,
      },
    });
  });
});
