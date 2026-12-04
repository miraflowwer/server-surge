(function () {
  "use strict";

  const effects = {
    scale: [[440, 0, .08, "square"], [587, .08, .08, "square"], [784, .16, .14, "square"]],
    defend: [[240, 0, .12, "sawtooth", 760], [880, .11, .14, "triangle", 480]],
    coolBackup: [
      [523, 0, .08, "triangle"],
      [659, .08, .08, "triangle"],
      [784, .16, .09, "triangle"],
      [1047, .25, .18, "sine"],
      [1319, .33, .22, "sine"]
    ],
    wrong: [[190, 0, .18, "triangle", 108], [120, .16, .16, "square", 78]],
    overload: [
      [160, 0, .48, "sawtooth", 36],
      [320, .04, .12, "square", 82],
      [92, .22, .38, "triangle", 34]
    ],
    shutter: [[310, 0, .06, "triangle", 520]],
    surgeStinger: [
      [330, 0, .11, "square"],
      [440, .11, .11, "square"],
      [659, .22, .24, "square"]
    ],
    hackerAlarm: [
      [587, 0, .14, "sawtooth", 392],
      [587, .18, .14, "sawtooth", 392],
      [294, .36, .32, "square", 147]
    ],
    curtainRumble: [
      [82, 0, .28, "triangle", 64],
      [98, .22, .34, "triangle", 72]
    ],
    curtainOpen: [
      [392, 0, .12, "triangle"],
      [494, .1, .12, "triangle"],
      [587, .2, .16, "triangle"],
      [784, .32, .34, "triangle"]
    ],
    tick: [[1040, 0, .055, "triangle"]],
    expired: [[260, 0, .12, "square"], [260, .16, .18, "square"]],
    rank: [[392, 0, .09, "square"], [523, .1, .14, "square"]],
    victory: [
      ...[0, .15, .28, .39, .48, .56, .63].map(at => [118, at, .11, "triangle", 48]),
      [523, .74, .12, "square"],
      [659, .86, .12, "square"],
      [784, .98, .14, "square"],
      [1047, 1.14, .4, "square"],
      [523, 1.14, .4, "triangle"],
      [784, 1.14, .4, "triangle"]
    ]
  };

  let audio;
  let master;
  let muted = false;

  function unlock() {
    const Audio = window.AudioContext || window.webkitAudioContext;
    if (!Audio) return;
    if (!audio) {
      audio = new Audio();
      master = audio.createGain();
      master.gain.value = muted ? 0 : .38;
      master.connect(audio.destination);
    }
    if (audio.state === "suspended") audio.resume().catch(() => {});
  }

  function mute(value) {
    muted = value;
    if (audio) master.gain.setTargetAtTime(value ? 0 : .38, audio.currentTime, .012);
  }

  function play(effect, delay = 0) {
    if (muted || !audio || audio.state !== "running" || !effects[effect]) return;
    const origin = audio.currentTime + delay + .005;
    for (const [pitch, offset, duration, shape = "square", finish = pitch] of effects[effect]) {
      const at = origin + offset;
      const osc = audio.createOscillator();
      const envelope = audio.createGain();
      osc.type = shape;
      osc.frequency.setValueAtTime(pitch, at);
      osc.frequency.exponentialRampToValueAtTime(finish, at + duration);
      envelope.gain.setValueAtTime(.001, at);
      envelope.gain.exponentialRampToValueAtTime(effect === "tick" ? .07 : .13, at + .009);
      envelope.gain.exponentialRampToValueAtTime(.001, at + duration);
      osc.connect(envelope);
      envelope.connect(master);
      osc.start(at);
      osc.stop(at + duration + .012);
    }
  }

  globalThis.SurgeAudio = { unlock, mute, play };
})();
