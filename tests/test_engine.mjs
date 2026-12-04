import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import vm from "node:vm";

const root = path.resolve(path.dirname(new URL(import.meta.url).pathname), "..");

// Load scenarios.js and engine.js in a clean VM context
const context = vm.createContext({
  Date,
  Math,
  Map,
  Set,
  Array,
  Object,
  Number,
  String,
  Boolean,
  JSON,
  Intl
});
context.globalThis = context;
vm.runInContext(fs.readFileSync(path.join(root, "scenarios.js"), "utf8"), context, { filename: "scenarios.js" });
vm.runInContext(fs.readFileSync(path.join(root, "engine.js"), "utf8"), context, { filename: "engine.js" });

const scenarios = context.SurgeScenarios;
const E = context.Surge;

function run(model, actions, now = 1000) {
  return actions.reduce((acc, action) => {
    const payload = typeof action === "string" ? { type: action } : action;
    return E.dispatch(acc, payload, now);
  }, model);
}

// 1. Audit all 130 scenarios
assert.equal(scenarios.length, 130, `Expected 130 scenarios, got ${scenarios.length}`);
const ids = new Set();
const titles = new Set();
const clues = new Set();
const tierCounts = { demo: 0, tier1: 0, tier2: 0, tier3: 0, tie: 0 };
const tierCorrect = {
  demo: { scale: 0, defend: 0 },
  tier1: { scale: 0, defend: 0 },
  tier2: { scale: 0, defend: 0 },
  tier3: { scale: 0, defend: 0 },
  tie: { scale: 0, defend: 0 }
};

for (const card of scenarios) {
  assert.ok(!ids.has(card.id), `Duplicate ID: ${card.id}`);
  assert.ok(!titles.has(card.title), `Duplicate title: ${card.title}`);
  assert.ok(!clues.has(card.clue), `Duplicate clue: ${card.clue}`);
  ids.add(card.id);
  titles.add(card.title);
  clues.add(card.clue);
  assert.ok(card.tier in tierCounts, `Unknown tier ${card.tier}`);
  tierCounts[card.tier] += 1;
  tierCorrect[card.tier][card.correct] += 1;
  assert.ok(card.title.length <= 32, `Title too long (${card.id}): ${card.title}`);
  assert.ok(card.clue.length <= 165, `Clue too long (${card.id}): ${card.clue.length} chars`);
  assert.ok(card.rightFeedback.startsWith("Right! "), `rightFeedback must lead with Right! (${card.id})`);
  assert.ok(card.wrongFeedback.startsWith("Wrong! "), `wrongFeedback must lead with Wrong! (${card.id})`);
  assert.ok(card.concept.length > 0 && card.hostCue.length > 0, `Missing concept/hostCue (${card.id})`);
}

assert.deepEqual(tierCounts, { demo: 3, tier1: 32, tier2: 40, tier3: 49, tie: 6 });
assert.deepEqual(tierCorrect.tier1, { scale: 16, defend: 16 });
assert.deepEqual(tierCorrect.tier2, { scale: 20, defend: 20 });
assert.deepEqual(tierCorrect.tier3, { scale: 25, defend: 24 });
assert.deepEqual(tierCorrect.tie, { scale: 3, defend: 3 });

// 2. Audit ZERO em-dashes across EVERY .js, .html, and .css file in server-surge/
const codeFiles = [
  "index.html",
  "projector.html",
  "styles.css",
  "projector.css",
  "presenter.css",
  "shared.js",
  "scenarios.js",
  "engine.js",
  "audio.js",
  "projector.js",
  "presenter.js"
];
for (const file of codeFiles) {
  const text = fs.readFileSync(path.join(root, file), "utf8");
  assert.ok(!text.includes("\u2014"), `Found em-dash in ${file}`);
}

// 3. Audit ZERO external CDN URLs in HTML/CSS (ignoring inline SVG namespace)
for (const file of ["index.html", "projector.html", "styles.css", "projector.css", "presenter.css"]) {
  const text = fs.readFileSync(path.join(root, file), "utf8").replace(/http:\/\/www\.w3\.org\/2000\/svg/g, "");
  assert.ok(!/https?:\/\//i.test(text), `Found external URL in ${file}`);
}

// 4. Demo Mode flow (host-controlled paused timer, Backup cooling, Meltdown preview)
let m = { game: E.newGame(() => 0.42), history: [] };
m = run(m, ["start", "demo"], 1000);
assert.equal(m.game.screen, "demo");
assert.equal(m.game.demo.cardId, "D01");
assert.equal(m.game.demo.timer.end, null, "Demo Step 1 timer must start paused so host chooses when to start it");
assert.equal(m.game.demo.timer.left, E.WAVE_TIME);
m = run(m, ["timer-toggle"], 2000);
assert.equal(m.game.demo.timer.end, 2000 + E.WAVE_TIME, "Host toggling Demo timer must start it");
m = run(m, ["scale", "demo-next"], 3000);
assert.equal(m.game.demo.timer.end, null, "Demo Step 2 timer must also start paused");
m = run(m, ["defend", "demo-bank"], 4000);
assert.equal(m.game.demo.phase, "banked");
assert.equal(m.game.demo.saved, 500);
assert.equal(m.game.demo.heat, 0);
assert.equal(m.game.demo.cooled, 25);
assert.equal(m.game.teams[0].score, 0, "Demo must not modify real team scores");

m = run(m, ["demo-overload"]);
assert.equal(m.game.demo.phase, "overload");
assert.equal(m.game.demo.heat, 100);

// 5. Persistent Heat, Partial Cooling, Tier Routing, Elimination, and 0 Duplicates across R1 + R2 + R3 + 2 Overtimes
m = { game: E.newGame(() => 0.37), history: [] };
m = run(m, ["start", "clusters", "play", "begin-round"], 5000);
assert.equal(m.game.screen, "play");
assert.equal(m.game.round, 1);
assert.equal(m.game.turn.phase, "solve", "begin-round must immediately start Wave 1");
assert.equal(m.game.turn.cards.length, 1);
assert.equal(m.game.turn.timer.end, 5000 + E.WAVE_TIME, "15s timer must start immediately on begin-round");

const seenCards = new Set();

function answerCurrent(model, wantRight) {
  const card = E.scenario(model.game);
  assert.ok(card, "Expected active card");
  assert.ok(!seenCards.has(card.id), `Duplicate scenario dealt: ${card.id}`);
  seenCards.add(card.id);
  const choice = wantRight ? card.correct : (card.correct === "scale" ? "defend" : "scale");
  return E.dispatch(model, { type: choice }, 2000);
}

// Cluster 1 in R1: 3 correct waves -> Auto-Banked with +150 streak bonus & -15% cool
assert.equal(m.game.turn.tiers[0], "tier1", "Cool heat (0%) should draw tier1");
m = answerCurrent(m, true);
m = run(m, ["next-wave"]);
m = answerCurrent(m, true);
m = run(m, ["next-wave"]);
m = answerCurrent(m, true);
assert.equal(m.game.turn.phase, "banked");
assert.equal(m.game.turn.autoBanked, true);
assert.equal(m.game.turn.bonus, 150);
assert.equal(m.game.teams[0].score, 200 + 250 + 350 + 150);
assert.ok(m.game.teams[0].heat > 0 && m.game.teams[0].heat <= 30, "Persistent heat should remain > 0 after -15% auto-cool");

// Cluster 2 in R1: next-team immediately starts Wave 1 + timer; 3 wrong calls -> 90% Heat (survives R1!)
m = run(m, ["next-team"], 6000);
assert.equal(m.game.turn.phase, "solve", "next-team must immediately start Wave 1");
assert.equal(m.game.turn.timer.end, 6000 + E.WAVE_TIME, "15s timer must start immediately on next-team");
m = answerCurrent(m, false);
assert.equal(m.game.teams[1].heat, 30);
m = run(m, ["next-wave"]);
m = answerCurrent(m, false);
assert.equal(m.game.teams[1].heat, 60);
m = run(m, ["next-wave"]);
assert.equal(m.game.turn.tiers[2], "tier2", "60% heat should draw tier2");
m = answerCurrent(m, false);
assert.equal(m.game.teams[1].eliminated, false, "3 misses in R1 = 90% heat, must survive R1");
assert.equal(m.game.teams[1].heat, 75, "90% - 15% auto-cool = 75%");
assert.equal(m.game.teams[1].score, 0);

// Cluster 3 in R1: 1 right + 1 wrong -> manual Save Backup cools -25% and ends turn
m = run(m, ["next-team"]);
m = answerCurrent(m, true);
const c3After1 = m.game.teams[2].heat;
m = run(m, ["next-wave"]);
m = answerCurrent(m, false);
const c3BeforeBank = m.game.teams[2].heat;
assert.equal(c3BeforeBank, c3After1 + 30);
m = run(m, ["bank"]);
assert.equal(m.game.turn.phase, "banked");
assert.equal(m.game.turn.autoBanked, false);
assert.equal(m.game.teams[2].heat, c3BeforeBank - 25);
assert.equal(m.game.teams[2].score, 200);

// Cluster 4 in R1: 1 right + manual Save Backup
m = run(m, ["next-team"]);
m = answerCurrent(m, true);
m = run(m, ["bank"]);
assert.equal(m.game.teams[3].score, 200);
assert.equal(m.game.teams[3].heat, 0);

// Transition to Round 2: Peak Surge splash
m = run(m, ["next-team"]);
assert.equal(m.game.screen, "round_intro");
assert.equal(m.game.round, 2);
m = run(m, ["begin-round"], 7000);
assert.equal(m.game.turn.phase, "solve");
assert.equal(m.game.turn.timer.end, 7000 + E.WAVE_TIME);

// Cluster 1 plays R2 (1 right + bank)
m = answerCurrent(m, true);
m = run(m, ["bank"]);

// Cluster 2 enters R2 at 75% Heat -> draws tier3 -> 1 wrong (+35%) -> 100% ELIMINATED!
m = run(m, ["next-team"]);
assert.equal(m.game.team, 1);
assert.equal(m.game.turn.tiers[0], "tier3", "75% heat must draw tier3");
m = answerCurrent(m, false);
assert.equal(m.game.screen, "overload");
assert.equal(m.game.teams[1].eliminated, true);
assert.equal(m.game.teams[1].heat, 100);
assert.equal(m.game.teams[1].score, 0);

// Test Undo restores elimination cleanly, then re-trigger elimination
const preElimHistory = m.history.length;
m = run(m, ["undo"]);
assert.equal(m.game.teams[1].eliminated, false);
assert.equal(m.game.teams[1].heat, 75);
assert.equal(m.history.length, preElimHistory - 1);
const cardRetry = E.scenario(m.game);
m = E.dispatch(m, { type: cardRetry.correct === "scale" ? "defend" : "scale" }, 3000);
assert.equal(m.game.teams[1].eliminated, true);

// Cluster 3 & 4 finish R2
m = run(m, ["next-team"]);
m = answerCurrent(m, true);
m = run(m, ["bank", "next-team"]);
m = answerCurrent(m, true);
m = run(m, ["bank", "next-team"]);

// Round 3: Hacker Wave splash!
assert.equal(m.game.screen, "round_intro");
assert.equal(m.game.round, 3);
assert.equal(m.game.cue, "hackerAlarm");
m = run(m, ["begin-round"], 8000);
assert.equal(m.game.turn.phase, "solve");
assert.equal(m.game.turn.timer.end, 8000 + E.WAVE_TIME);

// Alive clusters in R3: C1, C3, C4 (C2 is skipped!)
for (const expectedTeam of [0, 2, 3]) {
  assert.equal(m.game.team, expectedTeam, `Expected alive team ${expectedTeam}`);
  assert.equal(m.game.turn.tiers[0], "tier3", "Hacker Wave must force tier3");
  m = answerCurrent(m, true);
  m = run(m, ["next-wave"]);
  m = answerCurrent(m, true);
  m = run(m, ["bank", "next-team"]);
}

// End of Round 3 -> Checkpoint!
assert.equal(m.game.screen, "checkpoint");

// Trigger Overtime: Zero-Day Surge (Round 4)
m = run(m, ["start-overtime"]);
assert.equal(m.game.screen, "round_intro");
assert.equal(m.game.round, 4);
m = run(m, ["begin-round"], 9000);
assert.equal(m.game.turn.phase, "solve");
assert.equal(m.game.turn.timer.end, 9000 + E.WAVE_TIME);
for (const expectedTeam of [0, 2, 3]) {
  assert.equal(m.game.team, expectedTeam);
  m = answerCurrent(m, true);
  m = run(m, ["bank", "next-team"]);
}
assert.equal(m.game.screen, "checkpoint");

// Close Curtains -> Final Leaderboard
m = run(m, ["finish"]);
assert.equal(m.game.screen, "leaderboard");
assert.equal(m.game.curtainsOpen, false);
assert.equal(m.game.reveal, 0);

// Open Curtains -> Step 4th -> 3rd -> 2nd -> 1st -> Handoff
m = run(m, ["open-curtains"]);
assert.equal(m.game.curtainsOpen, true);
m = run(m, ["reveal", "reveal", "reveal", "reveal"]);
assert.equal(m.game.reveal, 4);
assert.equal(m.game.cue, "victory");
m = run(m, ["handoff"]);
assert.equal(m.game.screen, "handoff");

// 6. Verify Tie-Breaker flow on tied 1st place
let tieModel = { game: E.newGame(() => 0.1), history: [] };
tieModel = run(tieModel, [
  "start",
  { type: "edit-team", id: 0, name: "Cluster 1", score: 1500, heat: 20, eliminated: false },
  { type: "edit-team", id: 1, name: "Cluster 2", score: 1500, heat: 20, eliminated: false },
  "finish"
]);
assert.equal(tieModel.game.screen, "leaderboard");
assert.equal(E.stageModel(tieModel.game).pendingTie, true);
tieModel = run(tieModel, ["start-tie"]);
assert.equal(tieModel.game.screen, "tiebreak");
const tieCard = E.scenario(tieModel.game);
tieModel = run(tieModel, [tieCard.correct, tieCard.correct === "scale" ? "defend" : "scale", "tie-next"]);
assert.equal(tieModel.game.screen, "leaderboard");
assert.equal(E.stageModel(tieModel.game).pendingTie, false);
assert.equal(E.ranking(tieModel.game)[0].id, 0);

console.log(`ALL TESTS PASSED! (${scenarios.length} scenarios audited, ${seenCards.size} unique cards dealt across R1-R4 with 0 duplicates, 0 em-dashes, 0 external URLs)`);
