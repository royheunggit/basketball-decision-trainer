var Baller = Baller || {};

(function () {
  var P = Baller.PLAYER;

  function clamp01(n) {
    return Math.max(0, Math.min(0.92, n));
  }

  function shotEV(make, points, tov) {
    return (1 - tov) * make * points;
  }

  function threeMake(state) {
    var spot = state.spot;
    var open = state.spot === "corner_l" || state.spot === "corner_r" ? P.make.corner3
      : state.spot === "top" ? P.make.top3
      : P.make.wing3;
    if (state.shootOverZone) return P.make.threeHeavy;
    if (state.closeout === "open" || state.closeout === "late") return open;
    if (state.closeout === "tight" || state.closeout === "hands_up") return P.make.threeHeavy;
    return P.make.threeLight;
  }

  function isThreeSpot(spot) {
    return spot === "corner_l" || spot === "corner_r" || spot === "wing_l" || spot === "wing_r" || spot === "top" || spot === "transition_wing";
  }

  function leftHandDrive(state, side) {
    if (P.hand !== "right") return false;
    if (side === "baseline" && (state.spot === "wing_r" || state.spot === "corner_r")) return true;
    if (side === "middle" && (state.spot === "wing_l" || state.spot === "corner_l")) return true;
    return false;
  }

  function driveFinish(state, side) {
    var lane = side === "baseline" ? state.laneBaseline : state.laneMiddle;
    var beaten = state.closeout === "flying" || state.closeout === "open" || state.mismatch === "bigger" || state.numbers === "advantage";
    var make = P.make.layupTwo;
    var tov = P.tov.dribbleTraffic;
    if (lane === "clear" && state.paintDefenders === 0 && beaten) {
      make = P.make.layupOpen;
      tov = P.tov.dribbleClean;
    } else if (lane === "clear" && state.paintDefenders <= 1 && beaten) {
      make = P.make.layupOne;
      tov = P.tov.dribbleClean;
    } else if (lane === "one" && beaten) {
      make = P.make.floaterContest;
      tov = P.tov.dribbleClean;
    } else if (lane === "clear" && !beaten) {
      make = P.make.floaterContest;
      tov = P.tov.dribbleClean;
    }
    if (leftHandDrive(state, side)) make -= 0.06;
    if (state.numbers === "advantage" && lane === "clear") make = Math.max(make, 0.68);
    return { make: clamp01(make), tov: tov, lane: lane };
  }

  function passEV(kind, state) {
    var clock = state.clock;
    function need3(ev, isThree) {
      if (isThree && state.scoreContext === "need3" && state.clock > 4) return ev + 0.16;
      return ev;
    }
    if (kind === "kick_corner" && state.cornerOpen) {
      return { ev: need3(shotEV(P.teammate.corner3, 3, P.tov.kick), true), tov: P.tov.kick };
    }
    if (kind === "kick_cutter" && state.cutterOpen) {
      return { ev: shotEV(P.teammate.layup, 2, P.tov.kick), tov: P.tov.kick };
    }
    if (kind === "swing" && state.wingOpen) {
      return { ev: need3(shotEV(P.teammate.wing3, 3, P.tov.swing), true), tov: P.tov.swing };
    }
    if (kind === "skip" && state.skipOpen) {
      var tov = state.skipWindow === "traffic" ? P.tov.skipTraffic : P.tov.skipClean;
      var ev = need3(shotEV(P.teammate.corner3, 3, tov), true);
      if (clock <= 3) ev *= 0.45;
      return { ev: ev, tov: tov };
    }
    if (kind === "reset") {
      var evReset = clock > 14 ? 0.78 : clock > 7 ? 0.62 : 0.28;
      if (state.scoreContext === "protect") evReset += 0.08;
      return { ev: evReset, tov: P.tov.swing };
    }
    return null;
  }

  function applyContext(ev, points, tov, state) {
    var next = ev;
    if (state.scoreContext === "need3" && points === 3 && state.clock > 4) next += 0.16;
    if (state.scoreContext === "need3" && points === 2 && state.clock > 6) next -= 0.18;
    if (state.scoreContext === "protect" && tov >= 0.16) next -= 0.12;
    if (state.clock > 16 && points === 2 && ev < 1.0) next -= 0.08;
    return next;
  }

  function scoreOne(state, id) {
    var clock = state.clock;
    if (id === "shoot") {
      if (!state.youHaveBall) return null;
      if (isThreeSpot(state.spot)) {
        var make3 = threeMake(state);
        var tov3 = state.closeout === "tight" ? 0.08 : P.tov.now;
        return { ev: applyContext(shotEV(make3, 3, tov3), 3, tov3, state), points: 3, tov: tov3, make: make3 };
      }
      if (state.spot.indexOf("midpost") === 0) {
        var postMake = state.mismatch === "smaller" ? P.make.postSmaller : P.make.postBigger;
        var postTov = 0.14;
        return { ev: applyContext(shotEV(postMake, 2, postTov), 2, postTov, state), points: 2, tov: postTov, make: postMake };
      }
      if (state.spot === "dunker_l" || state.spot === "dunker_r" || state.spot === "rim" || state.spot === "transition_middle") {
        var rimMake = state.numbers === "advantage" ? 0.70 : (state.paintDefenders > 0 ? P.make.layupOne : P.make.layupOpen);
        var rimTov = state.paintDefenders > 1 ? P.tov.dribbleTraffic : P.tov.now;
        return { ev: applyContext(shotEV(rimMake, 2, rimTov), 2, rimTov, state), points: 2, tov: rimTov, make: rimMake };
      }
      var midMake = state.closeout === "open" || state.closeout === "late" ? P.make.midOpen : P.make.midContest;
      return { ev: applyContext(shotEV(midMake, 2, P.tov.now), 2, P.tov.now, state), points: 2, tov: P.tov.now, make: midMake };
    }

    if (id === "drive_baseline" || id === "drive_middle") {
      if (!state.youHaveBall) return null;
      var side = id === "drive_baseline" ? "baseline" : "middle";
      var fin = driveFinish(state, side);
      return { ev: applyContext(shotEV(fin.make, 2, fin.tov), 2, fin.tov, state), points: 2, tov: fin.tov, make: fin.make, lane: fin.lane };
    }

    if (id === "shot_fake_drive") {
      if (!state.youHaveBall) return null;
      if (state.closeout !== "hands_up" && state.closeout !== "controlled") return null;
      var side = state.laneBaseline === "clear" ? "baseline" : "middle";
      var lane = side === "baseline" ? state.laneBaseline : state.laneMiddle;
      var make = lane === "clear" ? 0.56 : lane === "one" ? 0.36 : P.make.layupTwo;
      var tov = P.tov.fake;
      return { ev: applyContext(shotEV(make, 2, tov), 2, tov, state), points: 2, tov: tov, make: make };
    }

    if (id === "attack_gap") {
      if (!state.youHaveBall || !state.zoneHole || state.zoneHole === "none") return null;
      var gapMake = state.paintDefenders >= 2 ? P.make.floaterContest : P.make.floaterOpen;
      var gapTov = state.paintDefenders >= 2 ? P.tov.dribbleTraffic : P.tov.dribbleClean;
      var gapEv = shotEV(gapMake, 2, gapTov);
      if (state.cornerOpen) gapEv = Math.max(gapEv, shotEV(P.teammate.corner3, 3, P.tov.kick));
      return { ev: applyContext(gapEv, 2, gapTov, state), points: 2, tov: gapTov, make: gapMake };
    }

    if (id === "hold") {
      if (!state.youHaveBall) return null;
      var left = state.youAreInHole || state.closeout === "open" ? 0.70 : 0.48;
      return { ev: (1 - P.tov.hold) * left, points: 0, tov: P.tov.hold, make: 0 };
    }

    if (id === "post_hold") {
      if (!state.youHaveBall || state.spot.indexOf("midpost") !== 0) return null;
      return { ev: (1 - P.tov.postHold) * 0.42, points: 0, tov: P.tov.postHold, make: 0 };
    }

    var passed = passEV(id, state);
    if (passed) return { ev: passed.ev, points: 0, tov: passed.tov, make: 0 };

    if (!state.youHaveBall) {
      var off = {
        space: state.shouldSpace ? 1.02 : 0.62,
        cut: state.backdoor ? 1.16 : 0.50,
        lift: state.shouldLift ? 1.05 : 0.58,
        crash: state.paintDefenders >= 2 ? 0.42 : 0.78,
        pop: state.popOpen ? 1.12 : 0.55,
        slip: state.slipOpen ? 1.10 : 0.48
      };
      if (off[id] == null) return null;
      if (id === "pop" && !state.canScreen) return null;
      if (id === "slip" && !state.canScreen) return null;
      return { ev: off[id], points: 0, tov: 0.04, make: 0 };
    }
    return null;
  }

  var LABELS = {
    shoot: "Shoot",
    drive_baseline: "Drive baseline",
    drive_middle: "Drive middle",
    shot_fake_drive: "Shot fake, then drive",
    attack_gap: "Attack the gap",
    kick_corner: "Pass to the corner",
    kick_cutter: "Pass to the cutter",
    swing: "Swing the ball",
    skip: "Skip pass",
    reset: "Reset to the point guard",
    hold: "Hold and think",
    post_hold: "Hold the post",
    space: "Stay spaced",
    cut: "Backdoor cut",
    lift: "Lift to the wing",
    crash: "Crash the paint",
    pop: "Pop to the three",
    slip: "Slip to the rim"
  };

  function legalIds(state) {
    var ids = state.youHaveBall
      ? ["shoot", "drive_baseline", "drive_middle", "shot_fake_drive", "attack_gap", "kick_corner", "kick_cutter", "swing", "skip", "reset", "hold", "post_hold"]
      : ["space", "cut", "lift", "crash", "pop", "slip"];
    return ids.filter(function (id) { return scoreOne(state, id); });
  }

  function grade(ev, best, clock) {
    var gap = best - ev;
    if (gap <= 0.08) return "best";
    if (gap <= 0.12) return "good";
    if (gap <= 0.35 || (clock <= 5 && gap <= 0.45)) return "ok";
    return "bad";
  }

  function explain(state, id, row, bestId) {
    var ev = row.ev.toFixed(2);
    if (id === "hold" || id === "post_hold") {
      return "Holding it is about a " + Math.round(row.tov * 100) + "% steal for you. The advantage dies. EV " + ev + ".";
    }
    if (id === "shoot" && isThreeSpot(state.spot)) {
      var where = state.shootOverZone ? "A shot over the zone" : "This three";
      return where + " is about " + Math.round(row.make * 100) + "% x 3. EV " + ev + "." + (id === bestId ? " You are open. Shoot it. Do not put it on the floor." : "");
    }
    if (id === "drive_baseline" || id === "drive_middle") {
      if (row.lane === "two" || row.lane === "wall") {
        return "That lane has help. Driving in to shoot is a poor layup, about " + Math.round(row.make * 100) + "%, plus a live-dribble steal. EV " + ev + ".";
      }
      return "The finish is about " + Math.round(row.make * 100) + "% x 2. EV " + ev + ". Your first step is average, so drive only when the closeout flies by or you have numbers.";
    }
    if (id === "kick_corner" || id === "kick_cutter" || id === "swing" || id === "skip") {
      return "The pass is worth " + ev + ". You are a connector. Pass when a teammate is clearly more open. Do not pass up a better shot of your own.";
    }
    if (id === "attack_gap") return "Against a zone, attack the gap or pass into it. Do not shoot over the top before a paint touch. EV " + ev + ".";
    if (id === "shot_fake_drive") return "Fake only when the hands are up and a lane is open. If you pause, the ball gets poked. EV " + ev + ".";
    if (!state.youHaveBall) return "Off-ball EV " + ev + ". Most of your minutes are without the ball. Your cut is the next good shot.";
    return "EV " + ev + ".";
  }

  function pack(state, ids) {
  var rows = ids.map(function (id) {
    var row = scoreOne(state, id);
    return row ? { id: id, label: LABELS[id] || id, ev: row.ev, tov: row.tov, make: row.make, lane: row.lane, points: row.points } : null;
  }).filter(Boolean);
  if (!rows.length) return { bestId: null, rows: [] };
  var best = rows.reduce(function (a, b) { return a.ev >= b.ev ? a : b; });
  rows.forEach(function (row) {
    row.grade = grade(row.ev, best.ev, state.clock);
    row.why = explain(state, row.id, row, best.id);
  });
  rows.sort(function (a, b) { return b.ev - a.ev; });
  return { bestId: best.id, rows: rows };
  }

  Baller.gradeState = function (state) {
  return pack(state, legalIds(state));
  };

  Baller.gradeChoices = function (state, optionIds) {
  return pack(state, optionIds);
  };
})();
