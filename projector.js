(function () {
  "use strict";

  const U = SurgeUI;
  const stage = document.getElementById("stage");
  const currentLayer = document.getElementById("screen-current");
  const shutter = document.getElementById("shutter");
  const curtains = document.getElementById("curtains");
  const channel = U.channel();
  const token = location.hash.slice(1);
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");

  const fallback = {
    screen: "title",
    teams: [],
    round: 1,
    roundInfo: { key: "launch", title: "Launch Day", rules: [] },
    reveal: 0,
    curtainsOpen: false,
    rows: [],
    turn: null,
    demo: null,
    timer: null
  };

  let rev = -1;
  let current = null;
  let serialized = "";
  let scoreFrame = 0;
  let swapTimer = 0;
  let clearPrevTimer = 0;
  let fullscreenArmed = false;

  const action = (type, label = U.label[type]) =>
    `<button type="button" class="hot arcade ${U.tune(type)}" data-action="${type}">${label}</button>`;

  const waves = (both = false) =>
    `<div aria-hidden="true" class="edge-waves right"><i></i><i></i><i></i></div>${
      both ? '<div aria-hidden="true" class="edge-waves left"><i></i><i></i><i></i></div>' : ""
    }`;

  function heading(title) {
    return `<h1 class="screen-title">${title}</h1>`;
  }

  function themeFor(view) {
    if (["play", "overload", "round_intro"].includes(view.screen)) {
      return view.roundInfo?.key ?? "launch";
    }
    return "launch";
  }

  function titleScreen() {
    return `${waves()}<div class="cover title-cover">
      ${U.sprite("server-idle", "cover-art")}
      ${heading("Server Surge")}
      <p class="subtitle">CyberSecureU 2026: Break. Defend. Secure.</p>
      ${action("start")}
    </div>`;
  }

  function rulesScreen() {
    const cards = [
      ["icon-scale", "1. Read and Act", "Real user traffic? Pick Scale Up. Cyber attack or risk? Pick Defend."],
      ["icon-heat", "2. Manage Heat", "Heat stays all game. Hotter servers get harder alerts. Hit 100% and you are out."],
      ["icon-backup", "3. Save Backup", "Bank your pot between waves and cool Heat by 25% before meltdown."]
    ];
    return `<div class="rules">
      ${heading("How to Play")}
      <div class="rule-cards">${cards.map(([icon, title, text]) => `
        <article class="pixel-card rule">
          ${U.sprite(icon)}
          <h2>${title}</h2>
          <p>${text}</p>
        </article>`).join("")}
      </div>
    </div>`;
  }

  function clustersScreen(view) {
    return `<div class="clusters">
      <header>${heading("Meet the Clusters")}<p>Find your row and pick a team captain.</p></header>
      <div class="cluster-grid">${view.teams.map(team => `
        <article class="pixel-card cluster-card ${U.colors[team.id]}">
          ${U.sprite("cluster-" + (team.id + 1))}
          <h2>${U.safe(team.name)}</h2>
        </article>`).join("")}
      </div>
    </div>`;
  }

  function roundIntroScreen(view) {
    const info = view.roundInfo;
    const tag = view.round <= 3 ? `Round ${view.round} of 3` : "Overtime Round";
    return `<div class="round-splash ${info.key}">
      ${U.sprite(info.sprite || "server-idle", "splash-art")}
      <div class="round-tag">${tag}</div>
      <h1>${U.safe(info.title)}</h1>
      <div class="splash-rules">${(info.rules || []).map(rule => `<span>${U.safe(rule)}</span>`).join("")}</div>
    </div>`;
  }

  function heatGauge(percentage, previous = percentage, tierText = "") {
    const cells = Array.from({ length: 10 }, (_, i) => {
      const from = Math.min(1, Math.max(0, (previous - i * 10) / 10));
      const to = Math.min(1, Math.max(0, (percentage - i * 10) / 10));
      return `<i><b style="--from:${from};--to:${to}"></b></i>`;
    }).join("");
    const danger = percentage >= 70;
    const delta = percentage - previous;
    const motion = delta > 0 ? "heat-rise" : delta < 0 ? "heat-cool" : "";
    const badge = delta !== 0
      ? `<span class="heat-delta ${delta > 0 ? "up" : "down"}">${delta > 0 ? "+" + delta : delta}%</span>`
      : "";
    return `<div class="heat ${motion}" data-danger="${danger}">
      ${badge}
      <div class="heat-label">Heat<strong>${percentage}%</strong></div>
      <div class="heat-cells" aria-hidden="true">${cells}</div>
      <div class="heat-tier">${danger ? "Danger" : tierText || "Cool"}</div>
    </div>`;
  }

  function scoreStrip(view) {
    const roundLabel = view.round <= 3 ? `Round ${view.round}` : "Overtime";
    return `<header class="score-strip">
      <div class="score-strip-grid">${view.teams.map(team => {
        const isCurrent = !team.eliminated && team.id === view.team;
        return `<div class="score-cell ${isCurrent ? "current" : ""} ${team.eliminated ? "eliminated" : ""}" aria-label="${U.safe(team.name)}">
          <div class="score-cell-top">
            <span>C${team.id + 1}</span>
            <strong>${U.number(team.score)}</strong>
          </div>
          ${team.eliminated
            ? `<div class="out-stamp">OUT | 100%</div>`
            : `<div class="mini-heat" data-danger="${team.heat >= 70}">
                <div class="mini-heat-track"><span class="mini-heat-fill" style="transform:scaleX(${team.heat / 100})"></span></div>
                <span>${team.heat}%</span>
              </div>`}
        </div>`;
      }).join("")}</div>
      <div class="round-pill">
        <small>${roundLabel}</small>
        <span>${U.safe(view.roundInfo.title)}</span>
      </div>
    </header>`;
  }

  function serverVisual({ variant = "server-idle", userCubes = 0, pop = false, shield = false, cool = false, boost = false, jolt = false }) {
    const cls = [
      shield ? "shield-up" : "",
      cool ? "cool-pop" : "",
      boost ? "server-boost" : "",
      jolt ? "server-jolt" : ""
    ].filter(Boolean).join(" ");
    return `<div class="server-art ${cls}">
      ${(shield || cool) ? '<span class="fx-ring" aria-hidden="true"></span>' : ""}
      ${U.sprite(variant, "server-main")}
      ${Array.from({ length: Math.min(4, userCubes) }, (_, i) =>
        U.sprite("user-cube", "user-cube cube-" + i + (pop && i === userCubes - 1 ? " pop" : ""))
      ).join("")}
    </div>`;
  }

  function timerBar() {
    return `<div class="wave-clock"><div class="wave-clock-fill"></div><span class="wave-clock-label"></span></div>`;
  }

  function demoGuideText(demo) {
    if (demo.phase === "overload") return "100% Heat causes Elimination. Banked points stay safe!";
    if (demo.phase === "banked") return "Backup saved! Your pot locks in and Heat cools by -25%.";
    if (demo.step === 1 && demo.phase === "solve") return "Step 1 of 3: Real campus traffic. Try SCALE UP!";
    if (demo.step === 1 && demo.phase === "review") return "Step 1 done! Now push NEXT WAVE to see a cyber threat.";
    if (demo.step === 2 && demo.phase === "solve") return "Step 2 of 3: Suspicious login attack. Try DEFEND!";
    return "Step 3 of 3: Click SAVE BACKUP to lock in +500 and cool Heat -25%!";
  }

  function demoScreen(view) {
    const { demo, card } = view;
    if (demo.phase === "overload") {
      return `<div class="overload-frame game-board">
        <header class="demo-header"><h1>Demo Mode</h1><span class="demo-guide">${demoGuideText(demo)}</span></header>
        <div class="overload-main">
          ${serverVisual({ variant: "server-overload" })}
          <article class="loss">
            <h1>Server Overload!</h1>
            <div class="elim-line">Demo Meltdown Preview</div>
            <p>Turn pot lost (0 saved) | Previously banked points stay safe</p>
          </article>
        </div>
        <p class="postmortem"><strong>${U.safe(card.concept)}:</strong> ${U.safe(card.feedback)}</p>
        <div class="stage-actions">${U.options(view).map(type => action(type)).join("")}</div>
      </div>`;
    }

    const ended = demo.phase === "banked";
    const reviewing = demo.phase === "review" || ended;
    const right = demo.result?.right;
    let variant = "server-idle";
    if (ended) variant = "backup-cool";
    else if (reviewing && right && demo.result.choice === "defend") variant = "server-shield";

    const cardClass = ended
      ? "banked-card card-hit-good"
      : reviewing
        ? (right ? "correct card-hit-good" : "incorrect card-hit-bad")
        : "card-deal";
    const outcome = demo.result
      ? `${right ? "+" + U.number(demo.result.points) + " pts" : "Wrong call"} | +${demo.result.heatAdded}% heat`
      : "";

    return `<div class="game-board">
      <header class="demo-header">
        <h1>Demo Mode</h1>
        <span class="demo-guide">${demoGuideText(demo)}</span>
      </header>
      <div class="game-body">
        <div class="game-server">
          ${serverVisual({
            variant,
            userCubes: view.userCubes,
            pop: view.cue === "scale",
            boost: reviewing && right && demo.result.choice === "scale",
            shield: reviewing && right && demo.result.choice === "defend",
            cool: ended,
            jolt: reviewing && !right
          })}
          <div class="team-caption gold">
            <strong>Practice Server</strong>
            <span>No points counted yet</span>
          </div>
        </div>
        <div class="game-data">
          <article class="alert-card ${cardClass}">
            ${ended
              ? `<div class="outcome-line">Backup Saved | Heat Cooled -${demo.cooled}%</div>
                 <h2>+${U.number(demo.saved)} Practice Points Banked!</h2>
                 <p>Your server cooled down safely. Ready to meet the four clusters?</p>`
              : reviewing
                ? `<div class="outcome-line">${outcome}</div>
                   <h2>${U.safe(card.title)}</h2>
                   <p>${U.safe(card.feedback)}</p>
                   <div class="concept-line">Concept: ${U.safe(card.concept)}</div>`
                : `<h2>${U.safe(card.title)}</h2>
                   <p>${U.safe(card.clue)}</p>`}
          </article>
          <div class="pot ${ended ? "banked pot-bump" : reviewing && right ? "pot-bump" : ""}">
            <span>${ended ? "Practice Banked" : "Unsaved Pot"}</span>
            <strong>${U.number(ended ? demo.saved : demo.pot)}</strong>
            ${ended ? `<span class="pot-note">Heat cooled by -${demo.cooled}%</span>` : ""}
          </div>
          ${heatGauge(demo.heat, demo.prevHeat, "Demo")}
        </div>
      </div>
      <div class="game-footer">
        ${demo.phase === "solve" ? timerBar() : ""}
        <div class="stage-actions">${U.options(view).map(type => action(type)).join("")}</div>
      </div>
    </div>`;
  }

  function playScreen(view) {
    const { turn, card, team, teams } = view;
    const ended = turn.phase === "banked";
    const reviewing = turn.phase === "review" || ended;
    const right = turn.result?.right;
    let variant = "server-idle";
    if (ended) variant = "backup-cool";
    else if (reviewing && right && turn.result.choice === "defend") variant = "server-shield";

    const cardClass = ended
      ? "banked-card card-hit-good"
      : reviewing
        ? (right ? "correct card-hit-good" : "incorrect card-hit-bad")
        : "card-deal";
    const outcome = turn.result
      ? `${right ? "+" + U.number(turn.result.points) + " pts" : "Wrong call"} | +${turn.result.heatAdded}% heat`
      : "";

    return `<div class="game-board">
      ${scoreStrip(view)}
      <div class="game-body">
        <div class="game-server">
          ${serverVisual({
            variant,
            userCubes: view.userCubes,
            pop: view.cue === "scale" || (ended && right && turn.result?.choice === "scale"),
            boost: reviewing && right && turn.result?.choice === "scale",
            shield: reviewing && right && turn.result?.choice === "defend",
            cool: ended,
            jolt: reviewing && !right
          })}
          <div class="team-caption ${U.colors[team]}">
            <strong>${U.safe(teams[team].name)}</strong>
            <span>${turn.wave ? `Wave ${turn.wave} of ${turn.maxWaves}` : "Up Next"}</span>
            <span class="tier-tag" data-tier="${turn.tier}">${turn.tierLabel} Alert</span>
          </div>
        </div>
        <div class="game-data">
          <article class="alert-card ${cardClass}">
            ${turn.phase === "ready"
              ? `<h2>${U.safe(teams[team].name)}, Get Ready!</h2>
                 <p>Your server starts this turn at ${turn.heat}% Heat. Read each alert carefully before locking in.</p>`
              : ended
                ? `<div class="outcome-line">${turn.autoBanked ? "Max Wave Reached" : "Backup Saved"} | Heat Cooled -${turn.cooled}%</div>
                   <h2>+${U.number(turn.saved)} Points Banked!</h2>
                   <p>${U.safe(card.feedback)}</p>
                   <div class="concept-line">Concept: ${U.safe(card.concept)}</div>`
                : reviewing
                  ? `<div class="outcome-line">${outcome}</div>
                     <h2>${U.safe(card.title)}</h2>
                     <p>${U.safe(card.feedback)}</p>
                     <div class="concept-line">Concept: ${U.safe(card.concept)}</div>`
                  : `<h2>${U.safe(card.title)}</h2>
                     <p>${U.safe(card.clue)}</p>`}
          </article>
          <div class="pot ${ended ? "banked pot-bump" : reviewing && right ? "pot-bump" : ""}">
            <span>${ended ? "Turn Banked" : "Unsaved Pot"}</span>
            <strong>+${U.number(ended ? turn.saved : turn.pot)}</strong>
            ${ended && turn.bonus ? `<span class="pot-note">Includes +${U.number(turn.bonus)} Full-Streak Bonus</span>` : ""}
            ${ended && turn.cooled ? `<span class="pot-note">Server cooled by -${turn.cooled}% Heat</span>` : ""}
          </div>
          ${heatGauge(turn.heat, turn.prevHeat, turn.tierLabel)}
        </div>
      </div>
      <div class="game-footer">
        ${turn.phase === "solve" ? timerBar() : ""}
        <div class="stage-actions">${U.options(view).map(type => action(type)).join("")}</div>
      </div>
    </div>`;
  }

  function overloadScreen(view) {
    const activeTeam = view.teams[view.team];
    return `<div class="overload-frame game-board">
      ${scoreStrip(view)}
      <div class="overload-main">
        ${serverVisual({ variant: "server-overload" })}
        <article class="loss">
          <h1>Server Overload!</h1>
          <div class="elim-line">${U.safe(activeTeam.name)} Eliminated</div>
          <p>Turn pot lost (0 saved) | Banked score kept: ${U.number(activeTeam.score)} pts</p>
        </article>
      </div>
      <p class="postmortem"><strong>${U.safe(view.card.concept)}:</strong> ${U.safe(view.card.feedback)}</p>
      <div class="stage-actions">${action("next-team")}</div>
    </div>`;
  }

  function checkpointScreen(view) {
    return `<div class="checkpoint">
      ${heading(view.round === 3 ? "Hacker Wave Complete" : "Overtime Complete")}
      <p>Stand by for the host call: Overtime Surge or Final Leaderboard.</p>
      <div class="checkpoint-grid">${view.teams.map(team => `
        <article class="pixel-card checkpoint-card ${U.colors[team.id]} ${team.eliminated ? "eliminated" : ""}">
          ${U.sprite(team.eliminated ? "server-eliminated" : "cluster-" + (team.id + 1))}
          <h2>${U.safe(team.name)}</h2>
          <strong>${U.number(team.score)} pts</strong>
          <span>${team.eliminated ? "Eliminated (100%)" : `Alive | ${team.heat}% Heat`}</span>
        </article>`).join("")}
      </div>
    </div>`;
  }

  function leaderboardScreen(view, previous) {
    const index = new Map(view.rows.map(row => [row.slot, row]));
    const last = previous?.screen === "leaderboard" ? previous.reveal : 0;
    const victory = view.curtainsOpen && view.reveal === 4 && last < 4;

    const slot = n => {
      const row = index.get(n);
      const featured = n === 0 && row;
      const fresh = row && last <= 3 - n;
      return `<div class="podium-slot slot-${n} ${row ? "revealed" : ""} ${fresh ? "rank-reveal" : ""}">
        ${featured ? U.sprite("crown", "crown") : ""}
        ${row ? U.sprite("cluster-" + (row.id + 1), "podium-server") : ""}
        <div class="podium-block">${row ? `
          <div class="podium-label">
            <strong>${U.ordinal(row.place)}</strong>
            <span>${U.safe(row.name)}</span>
            <b ${featured && victory ? `data-roll="${row.score}"` : ""}>${U.number(row.score)} pts</b>
          </div>` : ""}
        </div>
      </div>`;
    };

    const fourth = index.get(3);
    let status = "";
    if (view.pendingTie) status = "First place is tied! Sudden Death is up next.";
    else if (view.sharedWin && view.reveal === 4) status = "Shared First Place Champions!";
    else if (view.lastStanding && view.reveal === 4) status = "Last Cluster Standing!";

    return `<div class="leaderboard ${victory ? "victory" : ""}">
      ${heading("Final Leaderboard")}
      <p class="rank-status">${status}</p>
      <div class="podium">${slot(1)}${slot(0)}${slot(2)}</div>
      <div class="fourth ${fourth ? "revealed" : ""} ${fourth && last === 0 ? "rank-reveal" : ""}">
        ${fourth ? `<strong>${U.ordinal(fourth.place)}</strong><span>${U.safe(fourth.name)}</span><b>${U.number(fourth.score)} pts</b>` : ""}
      </div>
      ${victory ? `<div class="confetti" aria-hidden="true">${Array.from({ length: 48 }, (_, i) =>
        `<i style="--x:${(i * 29 + 5) % 96}%;--drift:${((i % 7) - 3) * 14}px;--fall:${22 + (i * 11) % 62};--delay:${560 + (i * 67) % 520}ms;--color:var(--${U.colors[i % 4]})"></i>`
      ).join("")}</div>` : ""}
    </div>`;
  }

  function tieBreakScreen(view) {
    const { tie, card } = view;
    const names = tie.remaining.map(id => U.safe(view.teams[id].name)).join(" vs ");
    const solving = tie.phase === "solve";
    let status = `${tie.voters} of ${tie.remaining.length} choices locked in`;
    if (!solving) {
      status = tie.winners.length > 1
        ? "Shared first place!"
        : tie.winners.length
          ? "Champion decided!"
          : tie.outcome
            ? "Correct clusters advance!"
            : "Everyone stays for the next alert!";
    }
    return `<div class="tie-stage">
      <header>${heading("Sudden Death")}<p>${names}</p></header>
      <article class="pixel-card tie-alert">
        <h2>${U.safe(solving ? card.title : card.concept)}</h2>
        <p>${U.safe(solving ? card.clue : card.feedback)}</p>
      </article>
      <p class="tie-status">${status}</p>
      ${solving ? timerBar() : ""}
    </div>`;
  }

  function handoffScreen() {
    return `${waves(true)}<div class="cover handoff">
      ${U.sprite("handoff-lock", "cover-art")}
      <div class="handoff-pill">Up Next: Talk #2</div>
      ${heading("Securing the Cloud")}
      <p class="subtitle">CyberSecureU 2026 | JPCS QCU x AWS SBG QCU</p>
    </div>`;
  }

  function buildMarkup(view, previous) {
    switch (view.screen) {
      case "title": return titleScreen();
      case "rules": return rulesScreen();
      case "demo": return demoScreen(view);
      case "clusters": return clustersScreen(view);
      case "round_intro": return roundIntroScreen(view);
      case "play": return playScreen(view);
      case "overload": return overloadScreen(view);
      case "checkpoint": return checkpointScreen(view);
      case "leaderboard": return leaderboardScreen(view, previous);
      case "tiebreak": return tieBreakScreen(view);
      case "handoff": return handoffScreen();
      default: return titleScreen();
    }
  }

  function animateScore() {
    const score = currentLayer.querySelector("[data-roll]");
    if (!score || reduced.matches) return;
    const target = Number(score.dataset.roll);
    score.textContent = "0 pts";
    const start = performance.now() + 720;
    const step = now => {
      const progress = Math.min(1, Math.max(0, (now - start) / 760));
      score.textContent = U.number(Math.round(target * (1 - (1 - progress) ** 3))) + " pts";
      if (progress < 1) scoreFrame = requestAnimationFrame(step);
    };
    scoreFrame = requestAnimationFrame(step);
  }

  function updateCurtains(view, previous) {
    if (view.screen !== "leaderboard") {
      curtains.dataset.state = "hidden";
      return;
    }
    if (!view.curtainsOpen) {
      curtains.dataset.state = "closed";
    } else if (previous?.screen === "leaderboard" && !previous.curtainsOpen) {
      curtains.dataset.state = "opening";
      setTimeout(() => {
        if (current?.screen === "leaderboard" && current.curtainsOpen) {
          curtains.dataset.state = "hidden";
        }
      }, 820);
    } else {
      curtains.dataset.state = "hidden";
    }
  }

  function commitDOM(view, previous) {
    stage.dataset.screen = view.screen;
    stage.dataset.theme = themeFor(view);
    currentLayer.innerHTML = `<section class="screen">${buildMarkup(view, previous)}</section>`;
    updateCurtains(view, previous);
    cancelAnimationFrame(scoreFrame);
    if (view.screen === "leaderboard") animateScore();
    updateClock();
  }

  function render(view) {
    const previous = current;
    const slideChanged = !!previous && previous.screen !== view.screen;
    const useShutter = slideChanged && view.screen !== "leaderboard" && !reduced.matches;
    current = view;

    clearTimeout(swapTimer);
    clearTimeout(clearPrevTimer);

    if (useShutter) {
      shutter.classList.remove("sweep");
      void shutter.offsetWidth;
      shutter.classList.add("sweep");
      swapTimer = setTimeout(() => {
        commitDOM(current, previous);
      }, 360);
      clearPrevTimer = setTimeout(() => {
        shutter.classList.remove("sweep");
      }, 840);
    } else {
      shutter.classList.remove("sweep");
      commitDOM(view, previous);
    }
  }

  function updateClock() {
    const clock = currentLayer.querySelector(".wave-clock");
    if (!clock || !current?.timer) return;
    const remaining = U.left(current.timer);
    const seconds = Math.ceil(remaining / 1000);
    const ready = current.timer.end === null && remaining === 15000;
    clock.dataset.ready = String(ready);
    clock.dataset.urgent = String(!ready && seconds <= 4);
    clock.dataset.expired = String(seconds === 0);
    clock.children[0].style.transform = `scaleX(${remaining / 15000})`;
    const text = ready
      ? "15 SEC | READY"
      : seconds
        ? seconds + " sec" + (current.timer.end === null ? " | Paused" : "")
        : "LOCK IN NOW!";
    if (clock.children[1].textContent !== text) clock.children[1].textContent = text;
  }

  function receive(message) {
    if (message?.wire !== U.handles.wire || (token && message.token !== token)) return;
    if (message.type === "fullscreen") {
      window.surgeFullscreen(true);
      return;
    }
    if (message.type !== "state" || message.rev <= rev || !message.view) return;
    rev = message.rev;
    const next = JSON.stringify(message.view);
    if (next === serialized) return;
    serialized = next;
    render(message.view);
  }

  function send(type, data = {}) {
    const message = { wire: U.handles.wire, type, token, ...data };
    channel?.postMessage(message);
    if (window.opener && !window.opener.closed) window.opener.postMessage(message, U.targetOrigin);
  }

  window.surgeFullscreen = async function (arm = false) {
    if (document.fullscreenElement) return true;
    fullscreenArmed ||= arm;
    if (!document.fullscreenEnabled || navigator.userActivation?.isActive === false) return false;
    try {
      await document.documentElement.requestFullscreen();
      fullscreenArmed = false;
      return !!document.fullscreenElement;
    } catch {
      return false;
    }
  };

  document.addEventListener("keydown", event => {
    if (event.key.toLowerCase() === "f" && !event.metaKey && !event.ctrlKey) window.surgeFullscreen();
  });

  stage.addEventListener("click", event => {
    if (fullscreenArmed) window.surgeFullscreen();
    const button = event.target.closest("[data-action]");
    if (button) send("action", { action: button.dataset.action, rev });
  });

  document.addEventListener("fullscreenchange", () => {
    if (document.fullscreenElement) send("fullscreen-ready");
  });

  window.addEventListener("message", event => {
    if (event.origin === U.senderOrigin && event.source === window.opener) receive(event.data);
  });

  window.addEventListener("storage", event => {
    if (event.key === U.handles.stage) receive(U.read(U.handles.stage));
  });

  if (channel) channel.onmessage = event => receive(event.data);

  receive(U.read(U.handles.stage));
  if (!current) render(fallback);
  send("hello");
  setInterval(() => send("hello"), 1000);
  setInterval(updateClock, 70);
})();
