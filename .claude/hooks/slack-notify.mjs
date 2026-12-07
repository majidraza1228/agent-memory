#!/usr/bin/env node
// Post a one-way notification to Slack. Never blocks a turn — errors are logged, not thrown.
// Usage: node slack-notify.mjs "message text"
// Env:   FACTORY_SLACK_BOT_TOKEN, FACTORY_SLACK_CHANNEL
import { log } from "./lib.mjs";

const token = process.env.FACTORY_SLACK_BOT_TOKEN;
const channel = process.env.FACTORY_SLACK_CHANNEL;
const text = process.argv[2] ?? "";

if (!token || !channel) {
  console.log("NOT_CONFIGURED");
  process.exit(0);
}

async function post(payload) {
  const res = await fetch("https://slack.com/api/chat.postMessage", {
    method: "POST",
    headers: { "Content-Type": "application/json; charset=utf-8", Authorization: `Bearer ${token}` },
    body: JSON.stringify(payload),
  });
  return res.json();
}

try {
  const result = await post({ channel, text: `:bell: *Factory notification*\n${text}` });
  if (!result.ok) {
    log("slack-notify", "error", { error: result.error });
    console.error(`Slack error: ${result.error}`);
  } else {
    log("slack-notify", "sent", { ts: result.ts });
  }
} catch (err) {
  log("slack-notify", "error", { error: String(err) });
  console.error(`Slack notify failed: ${err}`);
}
process.exit(0);
