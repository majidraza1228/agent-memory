#!/usr/bin/env node
// Post an approval request to Slack and wait for the approver's reply in the thread.
// Usage:  node slack-ask.mjs "question text"
// Stdout: APPROVED | DENIED: <reason> | TIMEOUT | NOT_CONFIGURED
// Exit:   always 0 — the calling script reads stdout and decides what to do.
//
// Env:
//   FACTORY_SLACK_BOT_TOKEN  — xoxb-... bot token
//   FACTORY_SLACK_CHANNEL    — channel ID (C... or G...)
//   FACTORY_SLACK_APPROVER   — member ID of the person who can approve (U...)
//   FACTORY_SLACK_TIMEOUT_SEC — seconds to wait (default: 540)
import { log } from "./lib.mjs";

const token = process.env.FACTORY_SLACK_BOT_TOKEN;
const channel = process.env.FACTORY_SLACK_CHANNEL;
const approver = process.env.FACTORY_SLACK_APPROVER;
const timeoutSec = Number(process.env.FACTORY_SLACK_TIMEOUT_SEC ?? 540);
const question = process.argv[2] ?? "(no question provided)";

if (!token || !channel || !approver) {
  console.log("NOT_CONFIGURED");
  process.exit(0);
}

const APPROVE_WORDS = /^(approve|yes|ok|lgtm|go|✅)$/i;
const DENY_WORDS = /^(deny|no|reject|stop|❌)/i;

async function slackApi(method, body) {
  const res = await fetch(`https://slack.com/api/${method}`, {
    method: "POST",
    headers: { "Content-Type": "application/json; charset=utf-8", Authorization: `Bearer ${token}` },
    body: JSON.stringify(body),
  });
  const json = await res.json();
  if (!json.ok) throw new Error(`Slack ${method} error: ${json.error}`);
  return json;
}

async function postMessage(text, threadTs) {
  return slackApi("chat.postMessage", {
    channel,
    text,
    ...(threadTs ? { thread_ts: threadTs } : {}),
  });
}

async function getReplies(threadTs, oldest) {
  return slackApi("conversations.replies", { channel, ts: threadTs, oldest, limit: 10 });
}

async function main() {
  // Post the approval request
  let postResult;
  try {
    postResult = await postMessage(
      `:raising_hand: *Factory checkpoint — approval needed*\n\n${question}\n\nReply \`approve\` or \`deny <reason>\` in this thread.`,
    );
  } catch (err) {
    log("slack-ask", "error", { phase: "post", error: String(err) });
    console.error(`Could not post to Slack: ${err}`);
    console.log("NOT_CONFIGURED");
    process.exit(0);
  }

  const threadTs = postResult.ts;
  log("slack-ask", "posted", { ts: threadTs, question: question.slice(0, 120) });

  // Poll for a reply from the approver — checks both the thread AND the channel itself,
  // so the user can reply either way.
  const deadline = Date.now() + timeoutSec * 1000;
  let oldestThread = threadTs;
  let oldestChannel = threadTs;
  let pollCount = 0;

  async function getChannelMessages(oldest) {
    return slackApi("conversations.history", { channel, oldest, limit: 10, inclusive: false });
  }

  async function checkMessages(messages, source) {
    for (const msg of messages ?? []) {
      if (msg.ts === threadTs || msg.bot_id) continue;
      if (msg.user !== approver) continue;

      const text = (msg.text ?? "").trim();

      if (APPROVE_WORDS.test(text)) {
        log("slack-ask", "approved", { ts: msg.ts, text, source });
        await postMessage(":white_check_mark: Approved. Continuing.", threadTs);
        console.log("APPROVED");
        process.exit(0);
      }

      if (DENY_WORDS.test(text)) {
        const reason = text.replace(/^(deny|no|reject|stop|❌)\s*/i, "").trim();
        log("slack-ask", "denied", { ts: msg.ts, reason, source });
        await postMessage(":x: Denied. Stopping.", threadTs);
        console.log(reason ? `DENIED: ${reason}` : "DENIED");
        process.exit(0);
      }
    }
  }

  while (Date.now() < deadline) {
    await new Promise((r) => setTimeout(r, 5000)); // poll every 5 s
    pollCount++;

    try {
      // Check thread replies
      const thread = await getReplies(threadTs, oldestThread);
      const threadMsgs = (thread.messages ?? []).filter((m) => m.ts !== threadTs);
      if (threadMsgs.length) oldestThread = threadMsgs.at(-1).ts;
      await checkMessages(threadMsgs, "thread");
    } catch (err) {
      log("slack-ask", "poll-error", { count: pollCount, source: "thread", error: String(err) });
    }

    try {
      // Also check channel-level messages (user may reply outside the thread)
      const channel_ = await getChannelMessages(oldestChannel);
      const chanMsgs = channel_.messages ?? [];
      if (chanMsgs.length) oldestChannel = chanMsgs[0].ts; // newest first
      await checkMessages(chanMsgs, "channel");
    } catch (err) {
      log("slack-ask", "poll-error", { count: pollCount, source: "channel", error: String(err) });
    }
  }

  // Timed out
  log("slack-ask", "timeout", { timeoutSec });
  try {
    await postMessage(`:hourglass: No response after ${timeoutSec}s — falling back to session.`, threadTs);
  } catch {}
  console.log("TIMEOUT");
  process.exit(0);
}

main().catch((err) => {
  log("slack-ask", "fatal", { error: String(err) });
  console.error(`slack-ask fatal: ${err}`);
  console.log("NOT_CONFIGURED");
  process.exit(0);
});
