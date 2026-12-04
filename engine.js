(function () {
  "use strict";

  const bank = new Map(SurgeScenarios.map(scenario => [scenario.id, scenario]));
  const WAVE_TIME = 15000;
  const SESSION_TIME = 25 * 60 * 1000;
  const CORRECT_HEAT = Object.freeze({ scale: 15, defend: 10 });
  const BACKUP_COOL = 25;
  const STREAK_COOL = 15;
  const OVERTIME_THRESHOLD_MS = 5 * 60 * 1000 + 30 * 1000;

  function roundConfig(roundNum) {
    if (roundNum === 1) {
      return {
        round: 1,
        key: "launch",
        title: "Launch Day",
        subtitle: "3 Waves Per Turn | Build Your Lead",
        rules: [
          "3 waves max per cluster turn",
          "Wrong call adds +30% Heat",
          "Save Backup cools -25% Heat"
        ],
        maxWaves: 3,
        points: [200, 250, 350],
        bonus: 150,
        wrongHeat: 30,
        forcedTier: null,
        sprite: "server-idle"
      };
    }
    if (roundNum === 2) {
      return {
        round: 2,
        key: "surge",
        title: "Peak Surge",
        subtitle: "Heat Carries Over | Hot Servers Face Harder Alerts",
        rules: [
          "3 waves max per cluster turn",
          "Wrong call adds +35% Heat",
          "40%+ Heat pulls tougher Tier 2 alerts"
        ],
        maxWaves: 3,
        points: [300, 400, 500],
        bonus: 200,
        wrongHeat: 35,
        forcedTier: null,
        sprite: "icon-heat"
      };
    }
    if (roundNum === 3) {
      return {
        round: 3,
        key: "hacker",
        title: "Hacker Wave",
        subtitle: "2X Points | 4 Waves | 100% Heat Eliminates",
        rules: [
          "4 waves max per cluster turn",
          "2X stakes | Wrong call adds +45% Heat",
          "All alerts are disguised Critical threats"
        ],
        maxWaves: 4,
        points: [400, 500, 650, 850],
        bonus: 300,
        wrongHeat: 45,
        forcedTier: "tier3",
        sprite: "hacker-skull"
      };
    }
    const otIndex = roundNum - 3;
    return {
      round: roundNum,
      key: "overtime",
      title: otIndex === 1 ? "Overtime: Zero-Day Surge" : "Overtime: Zero-Day Surge " + otIndex,
      subtitle: "3X Points | +50% Wrong Heat | High-Stakes Climax",
      rules: [
        "4 waves max per cluster turn",
        "3X stakes | Wrong call adds +50% Heat",
        "Fresh unseen Critical alerts only"
      ],
      maxWaves: 4,
      points: [600, 750, 950, 1200],
      bonus: 400,
      wrongHeat: 50,
      forcedTier: "tier3",
      sprite: "hacker-skull"
    };
  }

  const demoConfig = Object.freeze({
    round: 0,
    key: "demo",
    title: "Practice Run",
    maxWaves: 2,
    points: [250, 250],
    bonus: 0,
    wrongHeat: 30
  });

  const copy = value => JSON.parse(JSON.stringify(value));

  function shuffle(cards, random) {
    for (let index = cards.length - 1; index > 0; index--) {
      const choice = Math.floor(random() * (index + 1));
      [cards[index], cards[choice]] = [cards[choice], cards[index]];
    }
    return cards;
  }

  function heatTier(heat, forcedTier = null) {
    if (forcedTier) return forcedTier;
    if (heat >= 70) return "tier3";
    if (heat >= 40) return "tier2";
    return "tier1";
  }

  function tierLabel(tier) {
    if (tier === "tier3") return "Critical";
    if (tier === "tier2") return "Hot";
    return "Cool";
  }

  function newGame(random = Math.random) {
    const tiers = ["tier1", "tier2", "tier3", "tie"];
    const decks = Object.fromEntries(tiers.map(tier => {
      const ids = SurgeScenarios.filter(card => card.tier === tier).map(card => card.id);
      return [tier, shuffle(ids, random)];
    }));
    return {
      screen: "title",
      teams: Array.from({ length: 4 }, (_, id) => ({
        id,
        name: "Cluster " + (id + 1),
        score: 0,
        heat: 0,
        eliminated: false,
        eliminatedRound: null
      })),
      decks,
      round: 1,
      team: 0,
      turn: null,
      demo: null,
      tie: null,
      curtainsOpen: false,
      reveal: 0,
      lastStanding: false,
      cue: null
    };
  }

  function clock(duration, now) {
    return { left: duration, end: now === null ? null : now + duration };
  }

  function timeLeft(timer, now) {
    return timer ? Math.max(0, timer.end === null ? timer.left : timer.end - now) : 0;
  }

  function pause(timer, now) {
    if (timer && timer.end !== null) {
      timer.left = timeLeft(timer, now);
      timer.end = null;
    }
  }

  function resume(timer, now) {
    if (timer && timer.end === null && timer.left > 0) {
      timer.end = now + timer.left;
    }
  }

  function makeTurn(startHeat = 0) {
    return {
      phase: "ready",
      cards: [],
      tiers: [],
      startHeat,
      prevHeat: startHeat,
      pot: 0,
      hits: 0,
      scales: 0,
      saved: 0,
      bonus: 0,
      cooled: 0,
      autoBanked: false,
      result: null,
      timer: null
    };
  }

  function openDemo(game) {
    game.screen = "demo";
    game.demo = {
      step: 1,
      phase: "solve",
      cardId: "D01",
      heat: 0,
      prevHeat: 0,
      pot: 0,
      saved: 0,
      cooled: 0,
      scales: 0,
      result: null,
      timer: clock(WAVE_TIME, null)
    };
    game.cue = "shutter";
  }

  function openTurn(game, now) {
    const team = game.teams[game.team];
    game.turn = makeTurn(team.heat);
    game.screen = "play";
    deal(game, now);
  }

  function pickDeck(game, targetTier) {
    const order = targetTier === "tier1"
      ? ["tier1", "tier2", "tier3"]
      : targetTier === "tier2"
        ? ["tier2", "tier3", "tier1"]
        : ["tier3", "tier2", "tier1"];
    for (const key of order) {
      if (game.decks[key].length > 0) return key;
    }
    return null;
  }

  function deal(game, now) {
    const cfg = roundConfig(game.round);
    const turn = game.turn;
    const team = game.teams[game.team];
    if (!turn || turn.cards.length >= cfg.maxWaves) return false;

    const target = heatTier(team.heat, cfg.forcedTier);
    const deckKey = pickDeck(game, target);
    if (!deckKey) return false;

    const deck = game.decks[deckKey];
    let index = 0;
    if (turn.cards.length === 1) {
      const firstCorrect = bank.get(turn.cards[0])?.correct;
      const alt = deck.findIndex(id => bank.get(id).correct !== firstCorrect);
      if (alt >= 0) index = alt;
    }
    const cardId = deck.splice(index, 1)[0];
    turn.cards.push(cardId);
    turn.tiers.push(deckKey);
    turn.phase = "solve";
    turn.result = null;
    turn.timer = clock(WAVE_TIME, now);
    return true;
  }

  function cashIn(game, autoBanked = false, perfect = false) {
    const turn = game.turn;
    const team = game.teams[game.team];
    const cfg = roundConfig(game.round);
    const coolAmount = autoBanked ? STREAK_COOL : BACKUP_COOL;
    const before = team.heat;
    team.heat = Math.max(0, before - coolAmount);
    turn.prevHeat = before;
    turn.cooled = before - team.heat;
    turn.autoBanked = autoBanked;
    turn.bonus = perfect ? cfg.bonus : 0;
    turn.saved = turn.pot + turn.bonus;
    turn.pot = 0;
    turn.phase = "banked";
    team.score += turn.saved;
    game.cue = "coolBackup";
  }

  function answerPlay(game, choice) {
    const turn = game.turn;
    const team = game.teams[game.team];
    const cfg = roundConfig(game.round);
    const card = bank.get(turn.cards.at(-1));
    const right = card.correct === choice;
    const points = right ? cfg.points[turn.cards.length - 1] : 0;
    const before = team.heat;
    turn.timer = null;
    turn.prevHeat = before;

    if (right) {
      team.heat = Math.min(95, before + CORRECT_HEAT[choice]);
    } else {
      team.heat = Math.min(100, before + cfg.wrongHeat);
    }

    turn.pot += points;
    turn.hits += Number(right);
    turn.scales += Number(right && choice === "scale");
    turn.result = {
      right,
      choice,
      points,
      heatAdded: team.heat - before
    };

    if (team.heat >= 100) {
      team.heat = 100;
      team.eliminated = true;
      team.eliminatedRound = game.round;
      turn.pot = 0;
      turn.saved = 0;
      turn.phase = "overload";
      game.screen = "overload";
      game.cue = "overload";
    } else if (turn.cards.length === cfg.maxWaves) {
      cashIn(game, true, turn.hits === cfg.maxWaves);
    } else {
      turn.phase = "review";
      game.cue = right ? choice : "wrong";
    }
  }

  function answerDemo(game, choice) {
    const demo = game.demo;
    const card = bank.get(demo.cardId);
    const right = card.correct === choice;
    const before = demo.heat;
    demo.timer = null;
    demo.prevHeat = before;
    if (right) {
      demo.heat = Math.min(95, before + CORRECT_HEAT[choice]);
      demo.pot += 250;
      if (choice === "scale") demo.scales += 1;
    } else {
      demo.heat = Math.min(100, before + demoConfig.wrongHeat);
    }
    demo.result = {
      right,
      choice,
      points: right ? 250 : 0,
      heatAdded: demo.heat - before
    };
    if (demo.heat >= 100) {
      demo.pot = 0;
      demo.phase = "overload";
      game.cue = "overload";
    } else {
      demo.phase = "review";
      game.cue = right ? choice : "wrong";
    }
  }

  function leadingTeams(game) {
    const best = Math.max(...game.teams.map(team => team.score));
    return game.teams.filter(team => team.score === best).map(team => team.id);
  }

  function leaderboard(game, lastStanding = false) {
    const leaders = leadingTeams(game);
    game.tie = leaders.length > 1
      ? { remaining: leaders, winners: [], phase: "pending", card: null, votes: [], timer: null, outcome: null }
      : null;
    game.screen = "leaderboard";
    game.turn = null;
    game.curtainsOpen = false;
    game.reveal = 0;
    game.lastStanding = lastStanding;
    game.cue = "curtainRumble";
  }

  function ranking(game) {
    const winners = game.tie?.winners ?? [];
    const rows = game.teams.slice().sort((a, b) =>
      Number(winners.includes(b.id)) - Number(winners.includes(a.id)) ||
      b.score - a.score ||
      Number(a.eliminated) - Number(b.eliminated) ||
      a.id - b.id
    );
    return rows.map((team, index) => {
      const first = rows.findIndex(other =>
        winners.includes(team.id) === winners.includes(other.id) && other.score === team.score
      );
      return { ...team, slot: index, place: first + 1 };
    });
  }

  function startTieWave(game, now) {
    const tie = game.tie;
    if (!game.decks.tie.length) return false;
    tie.card = game.decks.tie.shift();
    tie.phase = "solve";
    tie.votes = [];
    tie.outcome = null;
    tie.timer = clock(WAVE_TIME, now);
    game.screen = "tiebreak";
    return true;
  }

  function vote(game, choice) {
    const tie = game.tie;
    tie.votes.push({ id: tie.remaining[tie.votes.length], choice });
    if (tie.votes.length < tie.remaining.length) return;
    const correct = bank.get(tie.card).correct;
    const qualified = tie.votes.filter(v => v.choice === correct).map(v => v.id);
    if (qualified.length) tie.remaining = qualified;
    if (tie.remaining.length === 1 || !game.decks.tie.length) {
      tie.winners = tie.remaining.slice();
    }
    tie.outcome = qualified.length;
    tie.phase = "review";
    tie.timer = null;
    game.cue = qualified.length ? correct : "wrong";
  }

  function waveTimer(game) {
    if (game.screen === "tiebreak") return game.tie?.timer ?? null;
    if (game.screen === "demo") return game.demo?.timer ?? null;
    return game.turn?.timer ?? null;
  }

  function aliveTeams(game) {
    return game.teams.filter(team => !team.eliminated);
  }

  function shouldEndEarly(game) {
    const alive = aliveTeams(game);
    if (alive.length === 0) return { end: true, lastStanding: false };
    if (alive.length === 1) {
      const survivor = alive[0];
      const maxEliminated = Math.max(
        -1,
        ...game.teams.filter(t => t.eliminated).map(t => t.score)
      );
      if (survivor.score > maxEliminated) {
        return { end: true, lastStanding: true };
      }
    }
    return { end: false, lastStanding: false };
  }

  function nextTeam(game, now) {
    const nextAlive = game.teams.find(team => team.id > game.team && !team.eliminated);
    if (nextAlive) {
      game.team = nextAlive.id;
      openTurn(game, now);
      return;
    }

    const early = shouldEndEarly(game);
    if (early.end) {
      leaderboard(game, early.lastStanding);
      return;
    }

    const alive = aliveTeams(game);
    if (game.round < 3) {
      game.round += 1;
      game.team = alive[0].id;
      game.turn = null;
      game.screen = "round_intro";
      game.cue = game.round === 3 ? "hackerAlarm" : "surgeStinger";
    } else {
      game.turn = null;
      game.screen = "checkpoint";
      game.cue = "shutter";
    }
  }

  function apply(game, action, now) {
    const { screen, turn, demo, tie } = game;
    game.cue = null;

    switch (action.type) {
      case "start":
        if (screen !== "title") return false;
        game.screen = "rules";
        game.cue = "shutter";
        return true;

      case "demo":
        if (!["title", "rules"].includes(screen)) return false;
        openDemo(game, now);
        return true;

      case "demo-next":
        if (screen !== "demo" || !demo || demo.phase !== "review") return false;
        if (demo.step === 1) {
          demo.step = 2;
          demo.cardId = "D02";
          demo.phase = "solve";
          demo.result = null;
          demo.timer = clock(WAVE_TIME, null);
          return true;
        }
        return false;

      case "demo-bank":
        if (screen !== "demo" || !demo || demo.phase !== "review") return false;
        demo.prevHeat = demo.heat;
        demo.heat = Math.max(0, demo.heat - BACKUP_COOL);
        demo.cooled = demo.prevHeat - demo.heat;
        demo.saved = demo.pot;
        demo.pot = 0;
        demo.phase = "banked";
        demo.step = 3;
        game.cue = "coolBackup";
        return true;

      case "demo-overload":
        if (screen !== "demo" || !demo) return false;
        demo.cardId = "D03";
        demo.prevHeat = 70;
        demo.heat = 100;
        demo.pot = 0;
        demo.saved = 0;
        demo.timer = null;
        demo.phase = "overload";
        demo.result = { right: false, choice: "scale", points: 0, heatAdded: 30 };
        game.cue = "overload";
        return true;

      case "demo-reset":
        if (screen !== "demo") return false;
        openDemo(game, now);
        return true;

      case "clusters":
        if (!["rules", "demo"].includes(screen)) return false;
        game.demo = null;
        game.screen = "clusters";
        game.cue = "shutter";
        return true;

      case "play":
        if (screen !== "clusters") return false;
        game.round = 1;
        game.team = 0;
        game.turn = null;
        game.screen = "round_intro";
        game.cue = "surgeStinger";
        return true;

      case "begin-round":
        if (screen !== "round_intro") return false;
        openTurn(game, now);
        game.cue = "shutter";
        return true;

      case "launch":
      case "next-wave":
        if (screen !== "play" || !turn) return false;
        if (turn.phase !== (action.type === "launch" ? "ready" : "review")) return false;
        return deal(game, now);

      case "scale":
      case "defend":
        if (screen === "tiebreak" && tie?.phase === "solve") {
          vote(game, action.type);
          return true;
        }
        if (screen === "demo" && demo?.phase === "solve") {
          answerDemo(game, action.type);
          return true;
        }
        if (screen === "play" && turn?.phase === "solve") {
          answerPlay(game, action.type);
          return true;
        }
        return false;

      case "bank":
        if (screen !== "play" || !turn || turn.phase !== "review") return false;
        cashIn(game, false, false);
        return true;

      case "next-team":
        if (!["play", "overload"].includes(screen) || !turn) return false;
        if (!["banked", "overload"].includes(turn.phase)) return false;
        nextTeam(game, now);
        return true;

      case "start-overtime": {
        if (screen !== "checkpoint") return false;
        const alive = aliveTeams(game);
        if (!alive.length) {
          leaderboard(game, false);
          return true;
        }
        game.round += 1;
        game.team = alive[0].id;
        game.turn = null;
        game.screen = "round_intro";
        game.cue = "hackerAlarm";
        return true;
      }

      case "timer-toggle": {
        const timer = waveTimer(game);
        if (!timer || !timeLeft(timer, now)) return false;
        if (timer.end === null) resume(timer, now);
        else pause(timer, now);
        return true;
      }

      case "timer-reset": {
        const timer = waveTimer(game);
        if (!timer) return false;
        const resetClock = clock(WAVE_TIME, timer.end === null ? null : now);
        if (screen === "tiebreak") tie.timer = resetClock;
        else if (screen === "demo") demo.timer = resetClock;
        else turn.timer = resetClock;
        return true;
      }

      case "finish":
        if (!["rules", "demo", "clusters", "round_intro", "play", "overload", "checkpoint"].includes(screen)) {
          return false;
        }
        game.demo = null;
        leaderboard(game, false);
        return true;

      case "open-curtains":
        if (screen !== "leaderboard" || game.curtainsOpen) return false;
        game.curtainsOpen = true;
        game.cue = "curtainOpen";
        return true;

      case "reveal":
      case "reveal-all": {
        if (screen !== "leaderboard" || (tie && !tie.winners.length)) return false;
        if (action.type === "reveal" && !game.curtainsOpen) {
          game.curtainsOpen = true;
          game.cue = "curtainOpen";
          return true;
        }
        if (game.reveal >= 4) return false;
        game.curtainsOpen = true;
        const count = action.type === "reveal-all" ? 4 : game.reveal + 1;
        game.reveal = count;
        game.cue = count === 4 ? "victory" : "rank";
        return true;
      }

      case "start-tie":
        if (screen !== "leaderboard" || tie?.phase !== "pending") return false;
        game.curtainsOpen = true;
        return startTieWave(game, now);

      case "tie-next":
        if (screen !== "tiebreak" || tie?.phase !== "review") return false;
        if (tie.winners.length) {
          game.screen = "leaderboard";
          game.curtainsOpen = true;
          tie.phase = "done";
        } else {
          startTieWave(game, now);
        }
        return true;

      case "handoff":
        if (screen !== "leaderboard" || game.reveal !== 4) return false;
        game.screen = "handoff";
        game.cue = "shutter";
        return true;

      case "jump-screen": {
        const target = action.screen;
        if (!["title", "rules", "demo", "clusters", "leaderboard", "handoff"].includes(target)) return false;
        if (target === "demo") {
          openDemo(game, now);
          return true;
        }
        if (target === "leaderboard") {
          game.demo = null;
          leaderboard(game, false);
          return true;
        }
        game.demo = null;
        game.turn = null;
        game.screen = target;
        game.cue = "shutter";
        return true;
      }

      case "edit-team": {
        const { id, name, score, heat, eliminated } = action;
        if (!Number.isInteger(id) || !game.teams[id]) return false;
        if (typeof name !== "string" || !name.trim() || name.trim().length > 18) return false;
        if (!Number.isInteger(score) || score < 0 || score > 99999) return false;
        const nextHeat = Number.isInteger(heat) ? Math.max(0, Math.min(100, heat)) : game.teams[id].heat;
        const nextElim = typeof eliminated === "boolean" ? eliminated : nextHeat >= 100;
        game.teams[id] = {
          ...game.teams[id],
          name: name.trim(),
          score,
          heat: nextElim ? 100 : Math.min(95, nextHeat),
          eliminated: nextElim,
          eliminatedRound: nextElim ? (game.teams[id].eliminatedRound ?? game.round) : null
        };
        return true;
      }

      default:
        return false;
    }
  }

  function dispatch(model, action, now = Date.now()) {
    if (action.type === "undo") {
      const snapshot = model.history.at(-1);
      if (!snapshot) return model;
      const game = copy(snapshot.game);
      const timer = waveTimer(game);
      if (timer?.end != null) timer.end = now + timeLeft(timer, snapshot.at);
      game.cue = null;
      return { game, history: model.history.slice(0, -1) };
    }
    const game = copy(model.game);
    if (!apply(game, action, now)) return model;
    return {
      game,
      history: [...model.history.slice(-119), { game: model.game, at: now }]
    };
  }

  function scenario(game) {
    if (game.screen === "tiebreak") return bank.get(game.tie?.card);
    if (game.screen === "demo") return bank.get(game.demo?.cardId);
    return bank.get(game.turn?.cards.at(-1));
  }

  function stageModel(game) {
    const cfg = roundConfig(game.round);
    const livePlay = game.screen === "play" || game.screen === "overload";
    const isDemo = game.screen === "demo";
    const isTie = game.screen === "tiebreak";
    const card = (livePlay || isDemo || isTie) ? scenario(game) : null;
    const result = livePlay ? game.turn?.result : isDemo ? game.demo?.result : null;
    const tieReview = isTie && game.tie?.phase === "review";
    const teamObj = game.teams[game.team];
    const rows = game.screen === "leaderboard" ? ranking(game).slice(4 - game.reveal).reverse() : [];
    const activeTier = livePlay
      ? (game.turn?.tiers.at(-1) ?? heatTier(teamObj.heat, cfg.forcedTier))
      : null;

    return {
      screen: game.screen,
      teams: game.teams,
      round: game.round,
      roundInfo: cfg,
      team: game.team,
      userCubes: livePlay ? (game.turn?.scales ?? 0) : isDemo ? (game.demo?.scales ?? 0) : 0,
      turn: livePlay && game.turn ? {
        phase: game.turn.phase,
        wave: game.turn.cards.length,
        maxWaves: cfg.maxWaves,
        heat: teamObj.heat,
        prevHeat: game.turn.prevHeat,
        tier: activeTier,
        tierLabel: tierLabel(activeTier),
        pot: game.turn.pot,
        saved: game.turn.saved,
        bonus: game.turn.bonus,
        cooled: game.turn.cooled,
        autoBanked: game.turn.autoBanked,
        hits: game.turn.hits,
        result
      } : null,
      demo: isDemo && game.demo ? {
        step: game.demo.step,
        phase: game.demo.phase,
        heat: game.demo.heat,
        prevHeat: game.demo.prevHeat,
        pot: game.demo.pot,
        saved: game.demo.saved,
        cooled: game.demo.cooled,
        result
      } : null,
      timer: (livePlay || isDemo || isTie) ? waveTimer(game) : null,
      card: !card ? null : {
        id: card.id,
        title: card.title,
        clue: card.clue,
        ...((result || tieReview) ? {
          concept: card.concept,
          feedback: tieReview || result.right ? card.rightFeedback : card.wrongFeedback
        } : {})
      },
      tie: isTie && game.tie ? {
        phase: game.tie.phase,
        remaining: game.tie.remaining,
        voters: game.tie.votes.length,
        winners: game.tie.winners,
        outcome: game.tie.outcome
      } : null,
      curtainsOpen: game.curtainsOpen,
      lastStanding: game.lastStanding,
      pendingTie: game.screen === "leaderboard" && !!game.tie && !game.tie.winners.length,
      sharedWin: game.screen === "leaderboard" && (game.tie?.winners.length ?? 0) > 1,
      reveal: game.reveal,
      rows,
      cue: game.cue
    };
  }

  globalThis.Surge = Object.freeze({
    WAVE_TIME,
    SESSION_TIME,
    CORRECT_HEAT,
    BACKUP_COOL,
    STREAK_COOL,
    OVERTIME_THRESHOLD_MS,
    roundConfig,
    heatTier,
    tierLabel,
    newGame,
    dispatch,
    clock,
    timeLeft,
    pause,
    resume,
    scenario,
    waveTimer,
    stageModel,
    ranking,
    leadingTeams,
    aliveTeams
  });
})();
