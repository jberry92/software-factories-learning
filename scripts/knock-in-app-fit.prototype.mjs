// THROWAWAY: Development-only vendor validation, never imported by app/.
// No dependencies. Never print raw responses, credentials, headers, or tokens.
import { readFileSync, writeFileSync, existsSync, lstatSync, mkdirSync } from "node:fs";
import { createPrivateKey, sign } from "node:crypto";
import { parseEnv } from "node:util";
import { fileURLToPath } from "node:url";

const base = "https://api.knock.app/v1";
const workflow = "wf-cadence-in-app-fit-v1";
const channel = "503e27c6-e439-4f61-9391-28d043e8e48f";
const conversation = "wf-cadence-conversation-v1";
const recipients = {
  instructor: "wf-cadence-setup-instructor-v1",
  student: "wf-cadence-setup-student-v1",
};
const names = {
  instructor: "Cadence validation Instructor",
  student: "Cadence validation Student",
};
const directory = fileURLToPath(new URL("../docs/prototypes/knock-in-app-fit/", import.meta.url));
const evidencePath = `${directory}/observations.json`;
const htmlPath = `${directory}/knock-in-app-fit.prototype.html`;
const mode = process.argv[2];
let evidence;
let config;
let privateKey;

function requireFact(condition, message) {
  if (!condition) throw new Error(message);
}

function save() {
  writeFileSync(evidencePath, `${JSON.stringify(evidence, null, 2)}\n`);
}

function render() {
  const html = readFileSync(htmlPath, "utf8");
  const json = JSON.stringify(evidence).replaceAll("<", "\\u003c");
  writeFileSync(htmlPath, html.replace(
    /const evidence = \/\* OBSERVATIONS_START \*\/.*?\/\* OBSERVATIONS_END \*\//s,
    `const evidence = /* OBSERVATIONS_START */ ${json} /* OBSERVATIONS_END */`,
  ));
}

function tokenFor(role) {
  const now = Math.floor(Date.now() / 1000);
  const encode = (value) => Buffer.from(JSON.stringify(value)).toString("base64url");
  const content = `${encode({ alg: "RS256", typ: "JWT" })}.${encode({
    sub: recipients[role],
    iat: now,
    exp: now + 300,
    explicit_grants: true,
    grants: {
      [`${base}/users/${recipients[role]}`]: {
        "user/feed_read": [{}],
        "user/feed_write": [{}],
      },
    },
  })}`;
  return `${content}.${sign("RSA-SHA256", Buffer.from(content), privateKey).toString("base64url")}`;
}

async function request(path, { server = false, token, method = "GET", body, idempotency } = {}) {
  let response;
  try {
    response = await fetch(`${base}${path}`, {
      method,
      redirect: "error",
      signal: AbortSignal.timeout(15000),
      headers: {
        Authorization: `Bearer ${server ? config.KNOCK_API_KEY : config.VITE_KNOCK_PUBLIC_API_KEY}`,
        Accept: "application/json",
        ...(token ? { "X-Knock-User-Token": token } : {}),
        ...(body ? { "Content-Type": "application/json" } : {}),
        ...(idempotency ? { "Idempotency-Key": idempotency } : {}),
      },
      ...(body ? { body: JSON.stringify(body) } : {}),
    });
  } catch {
    throw new Error("Network failure; no automatic retry. Inspect the saved send ledger before proceeding.");
  }
  let data;
  try { data = await response.json(); } catch { data = null; }
  evidence.httpRequests += 1;
  return { status: response.status, data };
}

function check(label, condition, response) {
  const fact = {
    label,
    passed: Boolean(condition),
    ...(response ? { httpStatus: response.status } : {}),
    at: new Date().toISOString(),
  };
  evidence.checks.push(fact);
  save();
  console.log(`${condition ? "PASS" : "FAIL"}: ${label}${response ? ` (HTTP ${response.status})` : ""}`);
  requireFact(condition, "Validation stopped at a failed check; see sanitized observations.");
}

function opaque(value) {
  requireFact(typeof value === "string" && /^[a-zA-Z0-9_-]{1,128}$/.test(value), "Unexpected identifier shape.");
  return value;
}

function timestamp(value) {
  requireFact(value == null || (typeof value === "string" && Number.isFinite(Date.parse(value))), "Unexpected timestamp shape.");
  return value ?? null;
}

function feedPath(role) {
  return `/users/${recipients[role]}/feeds/${channel}?source=${workflow}&page_size=50`;
}

function cleanFeed(data) {
  requireFact(Array.isArray(data?.entries), "Unexpected feed shape.");
  return {
    total: data.meta.total_count,
    unread: data.meta.unread_count,
    unseen: data.meta.unseen_count,
    entries: data.entries.map((item) => {
      requireFact(item.source?.key === workflow && item.data?.conversation_id === conversation, "Unexpected feed source/data.");
      requireFact(["question", "reply"].includes(item.data.activity_type), "Unexpected activity type.");
      requireFact(["wf-cadence-question-v1", "wf-cadence-reply-v1"].includes(item.data.activity_id), "Unexpected activity identifier.");
      return {
        id: opaque(item.id),
        conversationId: conversation,
        activityId: item.data.activity_id,
        activityType: item.data.activity_type,
        insertedAt: timestamp(item.inserted_at),
        readAt: timestamp(item.read_at),
        seenAt: timestamp(item.seen_at),
        archivedAt: timestamp(item.archived_at),
      };
    }),
  };
}

async function snapshot(key, label) {
  const feeds = {};
  for (const role of Object.keys(recipients)) {
    // A newly minted token for each fetch; no cached local inbox or read state.
    const response = await request(feedPath(role), { token: tokenFor(role) });
    check(`${label}: ${role} authenticated feed`, response.status === 200, response);
    feeds[role] = cleanFeed(response.data);
  }
  const entry = { key, label, at: new Date().toISOString(), feeds };
  evidence.snapshots.push(entry);
  save();
  return entry;
}

async function securityChecks(label) {
  for (const [owner, intruder] of [["instructor", "student"], ["student", "instructor"]]) {
    const cross = await request(feedPath(owner), { token: tokenFor(intruder) });
    check(`${label}: ${intruder} cannot read ${owner} feed`, cross.status === 403, cross);
  }
  const unsigned = await request(feedPath("instructor"));
  check(`${label}: unsigned feed rejected with missing_user_token`,
    unsigned.status === 400 && JSON.stringify(unsigned.data).includes('"missing_user_token"'), unsigned);
}

async function validateProfiles() {
  for (const role of Object.keys(recipients)) {
    const response = await request(`/users/${recipients[role]}`, { server: true });
    check(`${role} is the expected synthetic identity without email/phone`,
      response.status === 200 && response.data?.id === recipients[role] &&
      response.data?.name === names[role] && !response.data?.email && !response.data?.phone_number, response);
  }
}

async function send(activityType, role, actor) {
  const activityId = activityType === "question" ? "wf-cadence-question-v1" : "wf-cadence-reply-v1";
  const ledger = {
    activityType,
    recipient: recipients[role],
    actor: recipients[actor],
    requestedAt: new Date().toISOString(),
    state: "reserved-before-request",
    idempotencyKey: `${workflow}-${activityId}-2026-11-30`,
  };
  requireFact(evidence.sends.length < 2 && role !== actor, "Two-message ceiling or self-notification guard.");
  evidence.sends.push(ledger);
  save(); // Reserve before the request; a crash never authorizes another send.
  const started = Date.now();
  const response = await request(`/workflows/${workflow}/trigger`, {
    server: true,
    method: "POST",
    idempotency: ledger.idempotencyKey,
    body: {
      actor: recipients[actor],
      recipients: [recipients[role]],
      data: {
        conversation_id: conversation,
        activity_id: activityId,
        activity_type: activityType,
      },
    },
  });
  ledger.httpStatus = response.status;
  if (response.status === 200 && response.data?.workflow_run_id) {
    ledger.workflowRunId = opaque(response.data.workflow_run_id);
    ledger.state = "accepted";
  } else {
    ledger.state = "not-confirmed-do-not-retry";
  }
  save();
  check(`${activityType} trigger accepted for ${role}`, ledger.state === "accepted", response);
  // Bounded immediate GET samples, not a persistent poller or background job.
  // No sleeps, no trigger retries; report elapsed time, not a delivery SLA.
  let found = false;
  for (let attempt = 0; attempt < 8; attempt++) {
    const feed = await request(feedPath(role), { token: tokenFor(role) });
    check(`${activityType}: feed sample ${attempt + 1}`, feed.status === 200, feed);
    const clean = cleanFeed(feed.data);
    if (clean.entries.some((item) => item.activityId === activityId)) {
      ledger.observedInFeedAfterMs = Date.now() - started;
      found = true;
      break;
    }
  }
  check(`${activityType} found in recipient feed within bounded sampling`, found);
  save();
}

function compareSavedItems(previous, current) {
  for (const role of Object.keys(recipients)) {
    const before = previous.feeds[role];
    const after = current.feeds[role];
    check(`Later visit: same ${role} items and authoritative read state`,
      JSON.stringify(before) === JSON.stringify(after));
  }
}

async function main() {
  requireFact(["capture", "resume-rejected404", "revisit", "render"].includes(mode),
    "Use capture <private-env-file> --approved-two-free-messages, revisit <private-env-file>, or render.");
  if (mode === "render") {
    evidence = JSON.parse(readFileSync(evidencePath, "utf8"));
    render();
    return;
  }
  const envPath = process.argv[3];
  requireFact(Boolean(envPath), "Supply the private gitignored environment file path, never credential values.");
  const stat = lstatSync(envPath);
  requireFact(stat.isFile() && !stat.isSymbolicLink() && stat.nlink === 1 && (stat.mode & 0o077) === 0,
    "Environment file must be a private regular file (0600).");
  config = parseEnv(readFileSync(envPath, "utf8"));
  requireFact(/^sk_test_[\w-]+$/.test(config.KNOCK_API_KEY) && /^pk_test_[\w-]+$/.test(config.VITE_KNOCK_PUBLIC_API_KEY),
    "Development test keys required.");
  requireFact(config.VITE_KNOCK_FEED_CHANNEL_ID === channel, "Unexpected channel identifier.");
  try {
    privateKey = createPrivateKey(Buffer.from(config.KNOCK_SIGNING_KEY, "base64"));
    requireFact(privateKey.asymmetricKeyType === "rsa", "RSA signing key required.");
  } catch {
    throw new Error("Signing key could not be loaded; details suppressed.");
  }
  if (mode === "revisit") {
    evidence = JSON.parse(readFileSync(evidencePath, "utf8"));
    requireFact(evidence.kind === "cadence-knock-in-app-fit" && evidence.captureComplete, "A complete capture is required.");
    await validateProfiles();
    const previous = evidence.snapshots.findLast((entry) => entry.key === "read");
    const current = await snapshot("revisit", "Later visit: fresh process and freshly signed tokens");
    compareSavedItems(previous, current);
    await securityChecks("Later visit with populated feeds");
    evidence.lastRevisitAt = current.at;
    const firstInsertion = Math.min(...Object.values(current.feeds).flatMap(
      (feed) => feed.entries.map((item) => Date.parse(item.insertedAt)),
    ));
    evidence.revisitAgeSeconds = Math.round((Date.parse(current.at) - firstInsertion) / 1000);
    evidence.revisitComplete = true;
    save();
    render();
    console.log("Later-visit capture complete. Zero additional sends.");
    return;
  }
  requireFact(process.argv[4] === "--approved-two-free-messages", "Explicit two-message Free-allowance approval required.");
  if (mode === "resume-rejected404") {
    evidence = JSON.parse(readFileSync(evidencePath, "utf8"));
    requireFact(evidence.kind === "cadence-knock-in-app-fit" && !evidence.captureComplete &&
      !evidence.rejectedTriggers && evidence.sends.length === 1 &&
      evidence.sends[0].httpStatus === 404 && !evidence.sends[0].workflowRunId,
      "Resume is only allowed once after the original explicit 404 rejection.");
    evidence.rejectedTriggers = evidence.sends;
    evidence.sends = [];
    evidence.stopped = false;
    evidence.workflowCorrection = {
      at: new Date().toISOString(),
      observation: "Human reported Trigger API Call → End (empty draft); then added the in-app step and confirmed a Development commit.",
      reasonForResume: "Original request returned explicit HTTP 404 with no accepted run. Only successful responses are idempotency-cached per vendor docs. Preserve rejection and reuse the same key; still at most two accepted one-recipient triggers.",
      source: "https://docs.knock.app/api-reference/overview/idempotent-requests",
    };
    save();
  } else {
    requireFact(!existsSync(evidencePath), "Capture already exists. Refusing more sends; use revisit.");
    mkdirSync(directory, { recursive: true });
    evidence = {
    kind: "cadence-knock-in-app-fit",
    startedAt: new Date().toISOString(),
    environment: "jberry / Development (human-confirmed; test-key prefixes checked)",
    plan: "Free (human-confirmed during setup; allowance rechecked for this capture)",
    allowance: "Human checked current included allowance and approved at most two messages; exact usage/reset/payment status not collected.",
    workflow,
    workflowConfiguration: "Human confirmed one in-app feed step committed to Development; no email, delay, batching or dashboard test sends. Runtime key cannot inspect the workflow definition.",
    channel,
    recipients,
    conversation,
    approvedMessageCeiling: 2,
    httpRequests: 0,
    sends: [],
    checks: [],
    snapshots: [],
    captureComplete: false,
    revisitComplete: false,
    limitations: [
      "Synthetic events only. Cadence event capture, Enrollment eligibility, identity/session binding and navigation access checks are not integrated or validated.",
      "REST feed creation/fetch, not a WebSocket/browser real-time test or a latency guarantee.",
      "A later fresh-process fetch demonstrates short-lived persistence only, not an aging/retention test.",
      "Read/unread mutations demonstrate vendor affordances; they do not choose Cadence's final read actions, badge or interaction.",
      "No retry/duplicate guarantee, outage behavior, unavailable-target behavior, or final lifecycle policy is established.",
      "No exact dashboard metering delta or verified hard cap. No paid spending, email or real-recipient delivery.",
    ],
    documentation: [
      {
        url: "https://docs.knock.app/manage-your-account/knock-plans",
        finding: "A successfully delivered recipient/channel message counts once; Development usage can accrue; in-app feeds do not support sandbox mode.",
      },
      {
        url: "https://knock.app/pricing",
        finding: "Free advertises 10,000 messages/month; FAQ says messages are not hard-capped. Documentation, not a verified account-specific cap.",
      },
      {
        url: "https://docs.knock.app/manage-your-account/data-retention",
        finding: "Feed items and status updates remain available indefinitely; Free message logs and API logs expire after 30 days. Not tested by aging.",
      },
      {
        url: "https://docs.knock.app/integrations/in-app/feeds",
        finding: "Sent content/metadata cannot be updated; default responses include trigger data and recipient/actor properties. Minimal metadata and authorized Cadence detail lookups matter.",
      },
    ],
    };
  }
  save();
  await validateProfiles();
  await securityChecks("Before sends");
  const empty = await snapshot("empty", "Before any workflow sends");
  check("Both workflow-filtered feeds start empty",
    Object.values(empty.feeds).every((feed) => feed.total === 0 && feed.entries.length === 0));
  await send("question", "instructor", "student");
  const question = await snapshot("question", "Student Question → Instructor");
  check("Only Instructor has the Question notification; author gets none",
    question.feeds.instructor.entries.length === 1 && question.feeds.student.entries.length === 0);
  await send("reply", "student", "instructor");
  const reply = await snapshot("reply", "Instructor Reply → Student Question Participant");
  check("Each recipient has one unread item for the same conversation",
    Object.values(reply.feeds).every((feed) => feed.entries.length === 1 && feed.unread === 1 &&
      feed.entries[0].readAt === null));
  await securityChecks("After sends with populated feeds");
  const instructorMessage = reply.feeds.instructor.entries[0].id;
  const crossWrite = await request(`/messages/${instructorMessage}/read`, {
    token: tokenFor("student"), method: "PUT",
  });
  check("Student cannot mark Instructor's message read", crossWrite.status === 403, crossWrite);
  const unchanged = await snapshot("cross-write", "Denied cross-recipient read-state change");
  check("Denied mutation leaves Instructor item unread", unchanged.feeds.instructor.entries[0].readAt === null);
  const read = await request(`/messages/${instructorMessage}/read`, {
    token: tokenFor("instructor"), method: "PUT",
  });
  check("Instructor can mark own item read", read.status === 200, read);
  const readState = await snapshot("read", "Instructor marks own item read; fresh authenticated fetch");
  check("Knock stores Instructor read state; Student remains unread",
    Boolean(readState.feeds.instructor.entries[0].readAt) && readState.feeds.instructor.unread === 0 &&
    readState.feeds.student.unread === 1 && readState.feeds.student.entries[0].readAt === null);
  const authoritative = await request(`/messages/${instructorMessage}`, { server: true });
  check("Server message and recipient feed agree on read timestamp",
    authoritative.status === 200 && authoritative.data?.read_at === readState.feeds.instructor.entries[0].readAt,
    authoritative);
  evidence.captureComplete = true;
  evidence.captureFinishedAt = new Date().toISOString();
  save();
  render();
  console.log("Capture complete. Two accepted one-recipient triggers only. Use revisit later; do not recapture.");
}

try {
  await main();
} catch {
  // Intentionally suppress all exception details, including crypto/HTTP bodies.
  if (evidence) {
    evidence.stopped = true;
    try { save(); render(); } catch { /* Nothing secret-bearing is logged. */ }
  }
  console.error("Prototype stopped safely. Inspect sanitized checks; do not retry sends or delete the ledger.");
  process.exitCode = 1;
}
