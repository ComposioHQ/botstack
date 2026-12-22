import "server-only";
import type { Composio } from "@composio/core";

export const maxAccountsPerApp = 5;

/** One config for the bot's session and the connect flow, so both see every account. */
export const composioSessionConfig = () =>
  ({
    // Slack is a channel people message the bot on, never a tool it calls.
    toolkits: { disable: ["slackbot"] },
    multiAccount: {
      enable: true,
      maxAccountsPerToolkit: maxAccountsPerApp,
      requireExplicitSelection: true,
    },
  }) satisfies Parameters<Composio["create"]>[1];
