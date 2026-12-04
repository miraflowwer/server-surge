(function () {
  "use strict";

  const colors = ["crimson", "orange", "gold", "teal"];
  const label = {
    start: "Start Game",
    demo: "Try Demo Mode",
    "demo-next": "Next Demo Step",
    "demo-bank": "Save Backup (-25% Heat)",
    "demo-overload": "Preview Meltdown (100%)",
    "demo-reset": "Restart Demo",
    clusters: "Meet the Clusters",
    play: "Start Round 1",
    "begin-round": "Launch Round",
    launch: "Launch Wave",
    scale: "Scale Up",
    defend: "Defend",
    "next-wave": "Next Wave",
    bank: "Save Backup (-25% Heat)",
    "next-team": "Next Team",
    "start-overtime": "Launch Overtime: Zero-Day Surge",
    finish: "Close Curtains to Leaderboard",
    "open-curtains": "Open Stage Curtains",
    reveal: "Reveal Next Rank",
    "reveal-all": "Reveal All",
    "start-tie": "Start Sudden Death",
    "tie-next": "Continue",
    handoff: "Show Talk #2 Handoff"
  };

  const handles = {
    state: "server-surge.v2.presenter",
    stage: "server-surge.v2.projector",
    channel: "server-surge.v2.sync",
    wire: "server-surge.v2"
  };

  const file = location.protocol === "file:";
  const targetOrigin = file ? "*" : location.origin;
  const senderOrigin = file ? "null" : location.origin;

  function read(key) {
    try {
      return JSON.parse(localStorage.getItem(key));
    } catch {
      return null;
    }
  }

  function write(key, value) {
    try {
      localStorage.setItem(key, JSON.stringify(value));
      return true;
    } catch {
      return false;
    }
  }

  function channel() {
    if (file) return null;
    try {
      return new BroadcastChannel(handles.channel);
    } catch {
      return null;
    }
  }

  function safe(value) {
    return String(value ?? "").replace(/[&<>"']/g, char => (
      { "&": "&amp;", "<": "&lt;", ">": "&gt;", "\"": "&quot;", "'": "&#39;" }[char]
    ));
  }

  function sprite(name, classes = "") {
    return `<img class="sprite ${classes}" src="assets/${name}.png" alt="" draggable="false">`;
  }

  function tune(action) {
    return ({
      scale: "orange",
      defend: "teal",
      "next-wave": "gold",
      "demo-next": "gold",
      bank: "green",
      "demo-bank": "green",
      "open-curtains": "gold",
      reveal: "gold",
      "start-tie": "gold",
      "start-overtime": "crimson",
      "demo-overload": "crimson",
      finish: "gold"
    })[action] ?? "orange";
  }

  function options(view) {
    const { screen, turn, demo, pendingTie, reveal, tie, curtainsOpen } = view;
    switch (screen) {
      case "title":
        return ["start"];
      case "rules":
        return ["demo", "clusters"];
      case "demo":
        if (!demo) return ["clusters"];
        if (demo.phase === "solve") return ["scale", "defend"];
        if (demo.phase === "review") {
          return demo.step === 1 ? ["demo-next", "demo-bank"] : ["demo-bank"];
        }
        return ["clusters", "demo-reset"];
      case "clusters":
        return ["play"];
      case "round_intro":
        return ["begin-round"];
      case "checkpoint":
        return ["start-overtime", "finish"];
      case "handoff":
        return [];
      case "leaderboard":
        if (pendingTie) return ["start-tie"];
        if (!curtainsOpen) return ["open-curtains", "reveal-all"];
        return reveal < 4 ? ["reveal", "reveal-all"] : ["handoff"];
      case "tiebreak":
        return tie?.phase === "solve" ? ["scale", "defend"] : ["tie-next"];
      default:
        switch (turn?.phase) {
          case "ready":
            return ["launch"];
          case "solve":
            return ["scale", "defend"];
          case "review":
            return ["next-wave", "bank"];
          default:
            return ["next-team"];
        }
    }
  }

  function clockText(milliseconds) {
    const seconds = Math.ceil(Math.max(0, milliseconds) / 1000);
    return String(Math.floor(seconds / 60)).padStart(2, "0") + ":" + String(seconds % 60).padStart(2, "0");
  }

  function left(timer, now = Date.now()) {
    return timer ? Math.max(0, timer.end === null ? timer.left : timer.end - now) : 0;
  }

  const numeric = new Intl.NumberFormat("en-US");
  const number = value => numeric.format(value ?? 0);
  const ordinal = value => ["", "1ST", "2ND", "3RD", "4TH"][value] ?? "";

  globalThis.SurgeUI = Object.freeze({
    colors,
    label,
    handles,
    file,
    targetOrigin,
    senderOrigin,
    read,
    write,
    channel,
    safe,
    sprite,
    tune,
    options,
    clockText,
    left,
    number,
    ordinal
  });
})();
