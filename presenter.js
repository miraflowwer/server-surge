(function () {
  "use strict";

  const U = SurgeUI;
  const E = Surge;
  const $ = id => document.getElementById(id);
  const audio = SurgeAudio;
  const channel = U.channel();

  const initial = () => ({
    rev: Date.now(),
    model: { game: E.newGame(), history: [] },
    muted: false,
    session: E.clock(E.SESSION_TIME, null),
    token: Math.random().toString(36).slice(2)
  });

  let state = U.read(U.handles.state) ?? initial();
  if (!state?.model?.game?.teams?.[0] || typeof state.model.game.teams[0].heat !== "number") {
    state = initial();
  }
  if (U.file && !window.name) window.name = "surge-host:" + state.token;
  if (U.file && window.name.startsWith("surge-host:")) state.token = window.name.slice(11);

  let view;
  let projector;
  let armOnConnect = false;
  let lastSeen = 0;
  let notice = "";
  let tickValue;
  let timerDeadline;
  let confirmAction;

  const railSteps = [
    ["title", "Title", "title"],
    ["rules", "Rules", "rules"],
    ["demo", "Demo", "demo"],
    ["clusters", "Clusters", "clusters"],
    ["r1", "R1 Launch", null],
    ["r2", "R2 Surge", null],
    ["r3", "R3 Hacker", null],
    ["leaderboard", "Podium", "leaderboard"],
    ["handoff", "Talk #2", "handoff"]
  ];

  const timerHTML = () => `<div class="host-timer"><span id="host-wave-time"></span>
    <div class="host-timer-track" aria-hidden="true"><span id="host-wave-fill"></span></div></div>`;

  function control(type, title, classes = "", key = "", extra = "") {
    return `<button type="button" data-control="${type}" class="${classes}" ${extra}>${title}${key ? `<kbd>${key}</kbd>` : ""}</button>`;
  }

  function teamName(id) {
    return U.safe(view.teams[id]?.name ?? "");
  }

  function actionText(type) {
    if (type === "scale" || type === "defend") {
      const tie = view.tie;
      return tie ? U.label[type] + " (" + teamName(tie.remaining[tie.voters]) + ")" : U.label[type];
    }
    if (type === "reveal") {
      return ["Reveal 4th", "Reveal 3rd", "Reveal 2nd", "Reveal 1st Champion"][view.reveal] ?? "Reveal";
    }
    if (type === "begin-round") {
      return "Start " + U.safe(view.roundInfo.title);
    }
    return U.label[type] ?? type;
  }

  function activeRailKey(v) {
    if (["title", "rules", "demo", "clusters", "leaderboard", "handoff"].includes(v.screen)) return v.screen;
    if (v.screen === "tiebreak") return "leaderboard";
    if (v.round === 1) return "r1";
    if (v.round === 2) return "r2";
    return "r3";
  }

  function renderRail() {
    const active = activeRailKey(view);
    const activeIdx = railSteps.findIndex(([key]) => key === active);
    $("slide-rail").innerHTML = railSteps.map(([key, label, jump], idx) => {
      const cls = idx === activeIdx ? "rail-step active" : idx < activeIdx ? "rail-step done" : "rail-step";
      if (!jump) return `<button type="button" class="${cls}" disabled>${label}</button>`;
      return `<button type="button" class="${cls}" data-control="jump" data-jump="${jump}">${label}</button>`;
    }).join("");
  }

  function focusHTML() {
    const { screen, turn, demo, card, tie, teams, team, round, roundInfo } = view;
    if (screen === "title") {
      return `<div class="focus-overview">${U.sprite("server-idle")}
        <div><p class="focus-meta">Slide 1</p><h2 id="focus-title">Server Surge</h2>
        <p>Open the Projector Window on the extended display, then click Start Game when ready.</p></div></div>`;
    }
    if (screen === "rules") {
      return `<div class="focus-overview">${U.sprite("icon-heat")}
        <div><p class="focus-meta">Slide 2 | Briefing</p><h2 id="focus-title">How to Play</h2>
        <p>Walk through the three rules briefly: Read and Act, Manage Persistent Heat (hotter = harder, 100% = out), and Save Backup (-25% Heat). Then open Demo Mode.</p></div></div>`;
    }
    if (screen === "clusters") {
      return `<div class="focus-overview">${U.sprite("cluster-3")}
        <div><p class="focus-meta">Slide 4 | Setup</p><h2 id="focus-title">Meet the Clusters</h2>
        <p>Assign the 4 rows to Cluster 1 through Cluster 4 and ask each row to pick a vocal captain. Click any cluster on the right to rename it.</p></div></div>`;
    }
    if (screen === "round_intro") {
      return `<div class="focus-overview">${U.sprite(roundInfo.sprite || "server-idle")}
        <div><p class="focus-meta">Round Splash</p><h2 id="focus-title">${U.safe(roundInfo.title)}</h2>
        <p>${U.safe(roundInfo.subtitle)}</p></div></div>`;
    }
    if (screen === "checkpoint") {
      const left = E.timeLeft(state.session, Date.now());
      const rec = left > E.OVERTIME_THRESHOLD_MS
        ? "More than 5:30 left on the 25:00 clock. Recommended: Launch Overtime: Zero-Day Surge!"
        : "5:30 or less left on the clock. Recommended: Close Curtains to Final Leaderboard now.";
      return `<div class="focus-overview">${U.sprite("hacker-skull")}
        <div><p class="focus-meta">Host Pacing Checkpoint</p><h2 id="focus-title">Round ${round} Complete</h2>
        <p>${rec}</p></div></div>`;
    }
    if (screen === "leaderboard") {
      const detail = view.pendingTie
        ? `First place is tied between ${E.leadingTeams(state.model.game).map(teamName).join(" and ")}.`
        : !view.curtainsOpen
          ? "Stage curtains are closed. Click Open Stage Curtains when the room is ready for the podium reveal."
          : view.reveal === 4
            ? `${view.rows.filter(r => r.place === 1).map(r => U.safe(r.name)).join(" and ")} ${view.sharedWin ? "share first place!" : "wins!"}`
            : `${view.reveal} of 4 places revealed. Step through the ranks to build suspense.`;
      return `<div class="focus-overview">${U.sprite("crown")}
        <div><p class="focus-meta">Climax | Podium</p><h2 id="focus-title">Final Leaderboard</h2>
        <p>${detail}</p></div></div>`;
    }
    if (screen === "handoff") {
      return `<div class="focus-overview">${U.sprite("handoff-lock")}
        <div><p class="focus-meta">Closing Slide</p><h2 id="focus-title">Up Next: Securing the Cloud</h2>
        <p>Clean handoff slide is live on the projector for Talk #2.</p></div></div>`;
    }
    if (screen === "tiebreak" && tie) {
      const voting = tie.phase === "solve";
      const msg = voting
        ? `Lock in ${teamName(tie.remaining[tie.voters])}'s choice (${tie.voters} of ${tie.remaining.length} locked).`
        : tie.winners.length
          ? `${tie.winners.map(teamName).join(" and ")} wins Sudden Death!`
          : "No one eliminated. Launch next Sudden Death alert.";
      return `<p class="focus-meta">Sudden Death Tie-Breaker</p>
        <h2 id="focus-title">${U.safe(card.title)}</h2>
        <p>${U.safe(card.clue)}</p>
        <p>${msg}</p>
        ${voting ? timerHTML() : ""}`;
    }
    if (screen === "demo" && demo) {
      const tally = `<dl class="focus-tally">
        <div><dt>Demo Heat</dt><dd>${demo.heat}%</dd></div>
        <div><dt>Practice Pot</dt><dd>${U.number(demo.pot)}</dd></div>
        <div><dt>Saved</dt><dd>${U.number(demo.saved)}</dd></div>
      </dl>`;
      const title = demo.phase === "overload" ? "Demo Meltdown Preview (100%)"
        : demo.phase === "banked" ? `Backup Saved! Heat Cooled -${demo.cooled}%`
        : U.safe(card?.title);
      const body = demo.phase === "banked"
        ? "The room saw Scale Up, Defend, and -25% Backup cooling. You can preview 100% Overload or move to Meet the Clusters."
        : demo.phase === "review" || demo.phase === "overload"
          ? U.safe(card?.feedback)
          : U.safe(card?.clue);
      return `<p class="focus-meta">Slide 3 | Interactive Demo Mode (Step ${demo.step} of 3)</p>
        <h2 id="focus-title">${title}</h2>
        <p>${body}</p>${tally}${demo.phase === "solve" ? timerHTML() : ""}`;
    }

    const tally = `<dl class="focus-tally">
      <div><dt>Cluster Heat</dt><dd>${turn.heat}%</dd></div>
      <div><dt>Unsaved Pot</dt><dd>+${U.number(turn.pot)}</dd></div>
      <div><dt>Saved This Turn</dt><dd>${U.number(turn.saved)}</dd></div>
    </dl>`;
    const waveText = turn.wave ? ` | Wave ${turn.wave}/${turn.maxWaves} (${turn.tierLabel})` : "";
    const cues = {
      ready: [`${teamName(team)}, Get Ready`, `Starts this turn at ${turn.heat}% Heat. Launch Wave 1 when the row is focused.`],
      solve: [U.safe(card?.title), U.safe(card?.clue)],
      review: [turn.result?.right ? `Right! +${U.number(turn.result.points)} pts` : `Wrong! +${turn.result?.heatAdded}% Heat`, U.safe(card?.feedback)],
      banked: [`+${U.number(turn.saved)} Banked (-${turn.cooled}% Heat)`, U.safe(card?.feedback)],
      overload: [`${teamName(team)} Eliminated!`, U.safe(card?.feedback)]
    };
    const [title, desc] = cues[turn.phase];
    return `<p class="focus-meta">Round ${round}: ${U.safe(roundInfo.title)} | ${teamName(team)}${waveText}</p>
      <h2 id="focus-title">${title}</h2>
      <p>${desc}</p>${tally}${turn.phase === "solve" ? timerHTML() : ""}`;
  }

  function render() {
    const game = state.model.game;
    view = E.stageModel(game);
    renderRail();
    $("focus-card").dataset.screen = view.screen;
    $("focus-card").innerHTML = focusHTML();

    const card = view.card ? E.scenario(game) : null;
    $("answer-key").dataset.answer = card?.correct ?? "";
    $("answer-key").innerHTML = card
      ? `<h2>Answer Key</h2>
         <strong>${U.label[card.correct]}</strong>
         <b>${U.safe(card.concept)}</b>
         <p>${U.safe(card.hostCue)}</p>`
      : `<h2>Answer Key</h2><p>The correct call and one-line explanation appear here as soon as an alert is live.</p>`;

    $("scores").innerHTML = game.teams.map(team => {
      const active = ["play", "overload"].includes(view.screen) && team.id === view.team ? "active" : "";
      const elim = team.eliminated ? "eliminated" : "";
      const heatLabel = team.eliminated ? "OUT" : team.heat + "%";
      const danger = team.eliminated || team.heat >= 70 ? "danger" : "";
      const item = `<span class="swatch ${U.colors[team.id]}" aria-hidden="true"></span>
        <span>${U.safe(team.name)}</span>
        <strong>${U.number(team.score)}</strong>
        <span class="heat-chip ${danger}">${heatLabel}</span>`;
      return control("team", item, `score-line ${active} ${elim}`, "", `data-team="${team.id}" title="Edit ${U.safe(team.name)}"`);
    }).join("");

    const actions = U.options(view);
    const keyed = ["scale", "next-wave", "demo-next"].includes(actions[0]);
    $("primary").innerHTML = actions.map((type, i) =>
      control(type, actionText(type), "hot " + U.tune(type), keyed && i < 2 ? String(i + 1) : "")
    ).join("");
    $("primary").hidden = !actions.length;

    $("wave-controls").hidden = !view.timer;
    if (view.timer) {
      const ready = view.timer.end === null && view.timer.left === E.WAVE_TIME;
      const label = ready ? "Start Timer" : view.timer.end === null ? "Resume Timer" : "Pause Timer";
      $("wave-controls").innerHTML =
        control("timer-toggle", label, ready ? "timer-ready" : "", "T") +
        control("timer-reset", "Reset 15s", "", "R");
    } else {
      $("wave-controls").innerHTML = "";
    }

    const secondaryButtons = [
      control("undo", "Undo", "", "Z", state.model.history.length ? "" : "disabled")
    ];
    if (game.screen === "demo" && game.demo?.phase !== "overload") {
      secondaryButtons.push(control("demo-overload", "Preview Meltdown (100%)", "crimson"));
    }
    if (["rules", "demo", "clusters", "round_intro", "play", "overload"].includes(game.screen)) {
      secondaryButtons.push(control("finish", "Finish to Leaderboard"));
    }
    secondaryButtons.push(control("reset-game", "Reset Game", "danger-text"));
    $("secondary").innerHTML = secondaryButtons.join("");

    $("notice").textContent = notice;
    $("mute").setAttribute("aria-pressed", String(state.muted));
    $("mute").innerHTML = (state.muted ? "Unmute" : "Mute") + " <kbd>M</kbd>";
    audio.mute(state.muted);
    updateClocks(false);
  }

  function updateClocks(sound = true) {
    const left = E.timeLeft(state.session, Date.now());
    const clock = $("session-clock");
    clock.textContent = U.clockText(left);
    clock.dataset.urgency = left <= 120000 ? "critical" : left <= 300000 ? "warning" : "";
    $("pace-hint").textContent = left <= 120000
      ? "Wrap up now"
      : left <= 330000
        ? "Ready for Podium"
        : "On pace";

    const toggle = document.querySelector('[data-control="clock-toggle"]');
    toggle.textContent = state.session.end !== null && left ? "Pause" : left < E.SESSION_TIME ? "Resume" : "Start";
    toggle.disabled = !left;

    const wave = $("host-wave-time");
    if (wave && view.timer) {
      const remaining = U.left(view.timer);
      const seconds = Math.ceil(remaining / 1000);
      const ready = view.timer.end === null && remaining === E.WAVE_TIME;
      wave.textContent = ready
        ? "15 sec | Ready (Press T to start)"
        : seconds
          ? seconds + " sec" + (view.timer.end === null ? " | Paused" : "")
          : "LOCK IN NOW!";
      wave.parentElement.dataset.urgent = String(seconds <= 4);
      $("host-wave-fill").style.transform = `scaleX(${remaining / E.WAVE_TIME})`;
      const pauseBtn = document.querySelector('[data-control="timer-toggle"]');
      if (pauseBtn) pauseBtn.disabled = !remaining;
      if (sound && view.timer.end !== null && seconds <= 3 &&
          (tickValue !== seconds || timerDeadline !== view.timer.end)) {
        audio.play(seconds ? "tick" : "expired");
      }
      if (sound) {
        tickValue = seconds;
        timerDeadline = view.timer.end;
      }
    } else {
      tickValue = undefined;
      timerDeadline = undefined;
    }

    const synced = Date.now() - lastSeen < 4200;
    $("open-projector").textContent = synced ? "Projector Synced" : "Open Projector Window";
    $("open-projector").dataset.synced = String(synced);
  }

  const packet = (type, data = {}) => ({ wire: U.handles.wire, type, token: state.token, ...data });
  const projection = () => packet("state", { rev: state.rev, view, muted: state.muted });

  function send(message, to = projector, broadcast = true) {
    if (broadcast) channel?.postMessage(message);
    if (to && !to.closed) to.postMessage(message, U.targetOrigin);
  }

  function persist() {
    U.write(U.handles.state, state);
    const update = projection();
    U.write(U.handles.stage, update);
    send(update);
  }

  function syncFromStorage() {
    const saved = U.read(U.handles.state);
    if (saved && saved.rev > state.rev) {
      state = saved;
      render();
    }
  }

  function commit(next) {
    state = { ...next, rev: Math.max(state.rev + 1, Date.now()) };
    render();
    persist();
  }

  function dispatch(type, extra = {}) {
    const now = Date.now();
    const model = E.dispatch(state.model, { type, ...extra }, now);
    if (model === state.model) return;
    const session = { ...state.session };
    if (type === "start" && session.left === E.SESSION_TIME && session.end === null) {
      E.resume(session, now);
    }
    const cue = model.game.cue;
    if (cue === "coolBackup" && (type === "scale" || type === "defend")) {
      audio.play(model.game.turn?.result?.right ? type : "wrong");
      audio.play("coolBackup", 0.28);
    } else if (cue) {
      audio.play(cue);
    }
    commit({ ...state, model, session });
  }

  function openProjector() {
    const url = new URL("projector.html", location.href);
    url.hash = state.token;
    projector = window.open(url.href, "server-surge-projector", "popup,width=1280,height=720");
    if (projector) projector.focus();
    else showNotice("Allow the projector popup in your browser, then click again.");
  }

  function showNotice(message) {
    notice = message;
    $("notice").textContent = message;
  }

  function requestFullscreen() {
    if (!projector || projector.closed) {
      if (Date.now() - lastSeen >= 4200) {
        armOnConnect = true;
        openProjector();
        if (!projector) return;
      } else {
        send(packet("fullscreen"));
      }
      showNotice("Click the Projector window or press F there to go fullscreen.");
      return;
    }
    try {
      if (typeof projector.surgeFullscreen === "function") {
        projector.surgeFullscreen(true).then(ok =>
          showNotice(ok ? "" : "Click the Projector window or press F there to go fullscreen."));
        return;
      }
    } catch {
      // Direct file windows may isolate cross-window calls.
    }
    send(packet("fullscreen"));
    showNotice("Click the Projector window or press F there to go fullscreen.");
  }

  function receive(message, source = null) {
    if (message?.wire !== U.handles.wire || (source && message.token !== state.token)) return;
    if (message.type === "hello") {
      lastSeen = Date.now();
      if (source) projector = source;
      send(projection(), source, !source);
      if (armOnConnect) {
        armOnConnect = false;
        send(packet("fullscreen"), source, !source);
      }
      updateClocks(false);
    } else if (message.type === "fullscreen-ready") {
      showNotice("");
    } else if (message.type === "action") {
      lastSeen = Date.now();
      syncFromStorage();
      if (message.rev !== state.rev || !U.options(view).includes(message.action)) return;
      if (view.screen === "tiebreak") return;
      dispatch(message.action);
    }
  }

  if (channel) channel.onmessage = event => receive(event.data);
  window.addEventListener("message", event => {
    if (event.origin === U.senderOrigin && event.source && event.source !== window) receive(event.data, event.source);
  });
  window.addEventListener("storage", event => {
    if (event.key === U.handles.state) syncFromStorage();
  });

  function ask(title, detail, button, onConfirm) {
    confirmAction = onConfirm;
    $("confirm-title").textContent = title;
    $("confirm-detail").textContent = detail;
    $("confirm-button").textContent = button;
    $("confirm-dialog").returnValue = "cancel";
    $("confirm-dialog").showModal();
  }

  $("confirm-dialog").addEventListener("close", () => {
    if ($("confirm-dialog").returnValue === "confirm") confirmAction?.();
  });

  function handle(type, dataset = {}) {
    audio.unlock();
    syncFromStorage();
    showNotice("");
    switch (type) {
      case "projector":
        if (projector && !projector.closed) projector.focus();
        else openProjector();
        break;
      case "fullscreen":
        requestFullscreen();
        break;
      case "mute":
        commit({ ...state, muted: !state.muted });
        break;
      case "clock-toggle": {
        const session = { ...state.session };
        const now = Date.now();
        if (session.end === null) E.resume(session, now);
        else E.pause(session, now);
        commit({ ...state, session });
        break;
      }
      case "clock-reset":
        commit({ ...state, session: E.clock(E.SESSION_TIME, null) });
        break;
      case "reset-game":
        ask(
          "Reset Entire Game?",
          "This clears all cluster names, scores, Heat, and turns and resets the 25:00 clock.",
          "Reset Game",
          () => commit({ ...initial(), muted: state.muted, token: state.token })
        );
        break;
      case "finish":
        if (view.turn?.pot) {
          ask(
            "Close Curtains to Leaderboard?",
            "The active cluster's unsaved pot will be discarded.",
            "Go to Leaderboard",
            () => dispatch("finish")
          );
        } else {
          dispatch("finish");
        }
        break;
      case "jump":
        if (dataset.jump) dispatch("jump-screen", { screen: dataset.jump });
        break;
      case "team": {
        const form = $("team-form");
        const row = state.model.game.teams[Number(dataset.team)];
        form.elements.id.value = row.id;
        form.elements.name.value = row.name;
        form.elements.score.value = row.score;
        form.elements.heat.value = row.heat;
        form.elements.eliminated.checked = row.eliminated;
        $("team-dialog").showModal();
        break;
      }
      case "cancel-team":
        $("team-dialog").close();
        break;
      default:
        dispatch(type);
    }
  }

  $("team-form").addEventListener("submit", event => {
    event.preventDefault();
    const fields = event.currentTarget.elements;
    const name = fields.name.value.trim();
    if (!name) {
      fields.name.setCustomValidity("Enter a cluster name.");
      fields.name.reportValidity();
      return;
    }
    syncFromStorage();
    dispatch("edit-team", {
      id: Number(fields.id.value),
      name,
      score: Math.round(fields.score.valueAsNumber),
      heat: Math.round(fields.heat.valueAsNumber),
      eliminated: fields.eliminated.checked
    });
    $("team-dialog").close();
  });

  $("team-form").elements.name.addEventListener("input", event => event.target.setCustomValidity(""));

  document.addEventListener("click", event => {
    const button = event.target.closest("[data-control]");
    if (button) handle(button.dataset.control, button.dataset);
  });

  document.addEventListener("keydown", event => {
    if (event.repeat || event.altKey || event.ctrlKey || event.metaKey ||
        event.target.closest("input, textarea, select, dialog, [contenteditable]")) return;
    const [first, second] = U.options(view);
    const key = event.key.toLowerCase();
    let mapped = null;
    if (key === "m") mapped = "mute";
    else if (key === "t" && view.timer) mapped = "timer-toggle";
    else if (key === "r" && view.timer) mapped = "timer-reset";
    else if (key === "z") mapped = "undo";
    else if (key === "1" && ["scale", "next-wave", "demo-next"].includes(first)) mapped = first;
    else if (key === "2" && ["defend", "bank", "demo-bank"].includes(second)) mapped = second;
    else if ((key === "enter" || key === " ") && first && !["scale", "next-wave", "demo-next"].includes(first)) mapped = first;
    if (!mapped) return;
    event.preventDefault();
    const targetBtn = document.querySelector(`[data-control="${mapped}"]`);
    if (targetBtn) {
      targetBtn.classList.add("btn-pressed");
      setTimeout(() => targetBtn.classList.remove("btn-pressed"), 160);
    }
    handle(mapped);
  });

  document.addEventListener("pointerdown", audio.unlock, { once: true });

  render();
  persist();
  setInterval(updateClocks, 100);
})();
