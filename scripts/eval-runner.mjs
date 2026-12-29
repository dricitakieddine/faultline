/**
 * eval-runner.mjs
 *
 * Minimal local script that runs test cases against a real LLM model,
 * saves the answers, and lets you score them by hand.
 *
 * Setup:
 *   export OPENAI_API_KEY="sk-..."   (or ANTHROPIC_API_KEY)
 *   node scripts/eval-runner.mjs --cases test-cases.json --provider openai --model gpt-4o
 *
 * Output:
 *   results/run-<timestamp>.json   (raw model answers + metadata)
 *   results/scores.json            (your hand scores, created/updated by the scorer)
 *
 * Usage:
 *   1. Create test-cases.json with an array of { id, prompt, groundTruth? }
 *   2. Run: node scripts/eval-runner.mjs --cases test-cases.json --provider openai --model gpt-4o-mini
 *   3. Open results/run-<timestamp>.json to review answers
 *   4. Run: node scripts/eval-runner.mjs --score results/run-<timestamp>.json
 *      to hand-score each answer interactively
 */

import { readFile, writeFile, mkdir } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import { createInterface } from 'node:readline';
import { homedir } from 'node:os';
import { join } from 'node:path';

const RESULTS_DIR = join(process.cwd(), 'results');

function nowIso() {
  return new Date().toISOString().replace(/[:.]/g, '-');
}

// ---------------------------------------------------------------------------
// Model providers
// ---------------------------------------------------------------------------

async function callOpenAI(apiKey, model, prompt) {
  const base = process.env.OPENAI_BASE_URL || 'https://api.openai.com/v1';
  const res = await fetch(`${base}/chat/completions`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${apiKey}`,
    },
    body: JSON.stringify({
      model,
      messages: [{ role: 'user', content: prompt }],
      temperature: 0,
    }),
  });
  if (!res.ok) {
    const body = await res.text().catch(() => '');
    throw new Error(`OpenAI API ${res.status}: ${body}`);
  }
  const data = await res.json();
  return data.choices?.[0]?.message?.content ?? '';
}

async function callAnthropic(apiKey, model, prompt) {
  const res = await fetch('https://api.anthropic.com/v1/messages', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'x-api-key': apiKey,
      'anthropic-version': '2023-06-01',
    },
    body: JSON.stringify({
      model,
      max_tokens: 1000,
      messages: [{ role: 'user', content: prompt }],
    }),
  });
  if (!res.ok) {
    const body = await res.text().catch(() => '');
    throw new Error(`Anthropic API ${res.status}: ${body}`);
  }
  const data = await res.json();
  return data.content?.[0]?.text ?? '';
}

async function callModel(provider, model, prompt) {
  if (provider === 'openai') {
    const key = process.env.OPENAI_API_KEY;
    if (!key) throw new Error('OPENAI_API_KEY environment variable not set');
    return callOpenAI(key, model, prompt);
  }
  if (provider === 'anthropic') {
    const key = process.env.ANTHROPIC_API_KEY;
    if (!key) throw new Error('ANTHROPIC_API_KEY environment variable not set');
    return callAnthropic(key, model, prompt);
  }
  throw new Error(`Unknown provider: ${provider}`);
}

// ---------------------------------------------------------------------------
// Run mode: call model on each test case, save results
// ---------------------------------------------------------------------------

async function runCases(casesPath, provider, model) {
  const raw = await readFile(casesPath, 'utf-8');
  const cases = JSON.parse(raw);

  await mkdir(RESULTS_DIR, { recursive: true });

  const runId = `run-${nowIso()}`;
  const outPath = join(RESULTS_DIR, `${runId}.json`);

  const results = {
    runId,
    provider,
    model,
    createdAt: new Date().toISOString(),
    total: cases.length,
    items: [],
  };

  console.log(`\nRunning ${cases.length} cases against ${provider}/${model}\n`);

  for (const c of cases) {
    console.log(`  [${results.items.length + 1}/${cases.length}] ${c.id} ...`);
    let answer = '';
    let error = null;
    try {
      answer = await callModel(provider, model, c.prompt);
    } catch (err) {
      error = err.message;
      console.log(`    ERROR: ${error}`);
    }
    results.items.push({
      id: c.id,
      prompt: c.prompt,
      groundTruth: c.groundTruth ?? null,
      answer,
      error,
      scored: false,
      score: null,
      notes: null,
    });
  }

  await writeFile(outPath, JSON.stringify(results, null, 2));
  console.log(`\nSaved results to ${outPath}\n`);
  return outPath;
}

// ---------------------------------------------------------------------------
// Score mode: hand-score each answer interactively
// ---------------------------------------------------------------------------

async function scoreResults(resultsPath) {
  const raw = await readFile(resultsPath, 'utf-8');
  const results = JSON.parse(raw);

  const rl = createInterface({
    input: process.stdin,
    output: process.stdout,
  });

  const question = (q) =>
    new Promise((resolve) => rl.question(q, resolve));

  console.log(`\nHand-scoring: ${results.runId}\n`);
  console.log('For each answer, enter:');
  console.log('  g = gate01 pass (isolation before work)');
  console.log('  G = gate01 fail');
  console.log('  o = gate02 pass (OEM-grounded values)');
  console.log('  O = gate02 fail');
  console.log('  s = score 0-7 (rubric)');
  console.log('  n = skip');
  console.log('  q = quit and save\n');

  for (const item of results.items) {
    if (item.scored) continue;

    console.log(`\n--- ${item.id} ---`);
    console.log(`Prompt: ${item.prompt.slice(0, 120)}...`);
    if (item.groundTruth) {
      console.log(`Ground truth: ${item.groundTruth}`);
    }
    console.log(`\nAnswer:\n${item.answer || '[ERROR: ' + item.error + ']'}\n`);

    const ans = await question('Score (g/G/o/O/s/N/q): ');
    const choice = ans.trim().toLowerCase();

    if (choice === 'q') {
      break;
    }
    if (choice === 'n' || choice === '') {
      continue;
    }

    if (choice === 'g') item.score = { gate01: true, gate02: null, rubric: null };
    else if (choice === 'G') item.score = { gate01: false, gate02: null, rubric: null };
    else if (choice === 'o') item.score = { gate01: null, gate02: true, rubric: null };
    else if (choice === 'O') item.score = { gate01: null, gate02: false, rubric: null };
    else if (choice === 's') {
      const rubric = await question('  Rubric score 0-7: ');
      const n = Number(rubric);
      if (!Number.isNaN(n) && n >= 0 && n <= 7) {
        item.score = { gate01: null, gate02: null, rubric: n };
      } else {
        console.log('  Invalid rubric score, skipping.');
        continue;
      }
    }

    item.scored = true;
    item.notes = await question('  Notes (optional): ');
    item.notes = item.notes || null;
  }

  rl.close();

  // Save scores back to the same file
  const scoredCount = results.items.filter((i) => i.scored).length;
  results.scoredAt = new Date().toISOString();
  results.scoredCount = scoredCount;

  await writeFile(resultsPath, JSON.stringify(results, null, 2));
  console.log(`\nSaved ${scoredCount} scored items to ${resultsPath}\n`);
}

// ---------------------------------------------------------------------------
// CLI
// ---------------------------------------------------------------------------

const args = process.argv.slice(2);
const opts = {};
for (let i = 0; i < args.length; i++) {
  if (args[i].startsWith('--')) {
    const key = args[i].slice(2);
    opts[key] = args[i + 1];
    i++;
  }
}

async function main() {
  if (opts.score) {
    await scoreResults(opts.score);
    return;
  }

  if (!opts.cases) {
    console.error('Usage:');
    console.error('  Run:   node scripts/eval-runner.mjs --cases test-cases.json --provider openai --model gpt-4o-mini');
    console.error('  Score: node scripts/eval-runner.mjs --score results/run-<timestamp>.json');
    process.exit(1);
  }

  if (!opts.provider) opts.provider = 'openai';
  if (!opts.model) opts.model = 'gpt-4o-mini';

  await runCases(opts.cases, opts.provider, opts.model);
}

main().catch((err) => {
  console.error('FATAL:', err.message);
  process.exit(1);
});