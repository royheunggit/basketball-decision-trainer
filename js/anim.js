var Baller = Baller || {};

(function () {
  Baller.frames = { token: 0 };

  function clone(players) {
    return players.map(function (p, i) {
      return { i: i, team: p.team, x: p.x, y: p.y, you: !!p.you, ball: !!p.ball, label: p.label || "" };
    });
  }
  function hypot(dx, dy) { return Math.sqrt(dx * dx + dy * dy); }
  function ease(t) { return t < 0.5 ? 2 * t * t : -1 + (4 - 2 * t) * t; }
  function mix(a, b, t) { return a + (b - a) * t; }
  function youOf(players) {
    for (var i = 0; i < players.length; i++) if (players[i].you) return players[i];
    return players[0];
  }
  function closestDef(players, target) {
    var best = null, bestD = 1e9;
    players.forEach(function (p) {
      if (p.team !== "def") return;
      var d = hypot(p.x - target.x, p.y - target.y);
      if (d < bestD) { bestD = d; best = p; }
    });
    return best;
  }
  function passerOf(players, you) {
    var best = null, score = -1e9;
    players.forEach(function (p) {
      if (p.team !== "off" || p.you) return;
      var s = (p.label === "1" ? 220 : 0) - p.y;
      if (s > score) { score = s; best = p; }
    });
    return best || you;
  }
  function holderOf(players, you) {
    for (var i = 0; i < players.length; i++) if (players[i].ball && !players[i].you) return players[i];
    return passerOf(players, you);
  }
  function cornerOf(players, you) {
    var best = null, bestD = -1;
    players.forEach(function (p) {
      if (p.team !== "off" || p.you) return;
      var corner = (p.x < 100 || p.x > 400) && p.y > 390;
      var d = hypot(p.x - you.x, p.y - you.y);
      if (corner && d > bestD) { bestD = d; best = p; }
    });
    return best || farOf(players, you);
  }
  function farOf(players, you) {
    var best = null, bestD = -1;
    players.forEach(function (p) {
      if (p.team !== "off" || p.you) return;
      var d = Math.abs(p.x - you.x) + Math.abs(p.y - you.y);
      if (d > bestD) { bestD = d; best = p; }
    });
    return best || you;
  }
  function cutterOf(players, you) {
    var best = null, bestD = 1e9;
    players.forEach(function (p) {
      if (p.team !== "off" || p.you) return;
      var d = hypot(p.x - 250, p.y - 450);
      if (d < bestD) { bestD = d; best = p; }
    });
    return best || you;
  }

  Baller.readFx = function (scene, players) {
    var you = youOf(players);
    var def = closestDef(players, you);
    var st = scene.state;
    var tags = [];
    if (st.youHaveBall && (st.closeout === "open" || st.closeout === "late")) tags.push({ x: you.x, y: you.y - 26, text: "OPEN", fill: "#d9ffe4" });
    if (st.closeout === "flying" && def) tags.push({ x: def.x, y: def.y - 24, text: "FLY-BY", fill: "#ffe08a" });
    if (st.closeout === "hands_up" && def) tags.push({ x: def.x, y: def.y - 24, text: "HANDS UP", fill: "#ffd0c8" });
    if ((st.closeout === "tight" || st.closeout === "controlled") && def) tags.push({ x: def.x, y: def.y - 24, text: "CONTEST", fill: "#ffd0c8" });
    if (st.paintDefenders >= 2) tags.push({ x: 250, y: 392, text: "2 IN THE LANE", fill: "#ffd0c8" });
    if (st.cornerOpen) {
      var corner = cornerOf(players, you);
      tags.push({ x: corner.x, y: corner.y - 24, text: "OPEN", fill: "#d9ffe4" });
    }
    if (st.cutterOpen) {
      var cutter = cutterOf(players, you);
      tags.push({ x: cutter.x, y: cutter.y - 24, text: "OPEN", fill: "#d9ffe4" });
    }
    if (st.skipOpen) {
      var skip = farOf(players, you);
      tags.push({ x: skip.x, y: skip.y - 24, text: "OPEN", fill: "#d9ffe4" });
    }
    if (st.backdoor) tags.push({ x: you.x, y: you.y - 26, text: "BACKDOOR", fill: "#d9ffe4" });
    return { tags: tags, lane: st.paintDefenders >= 2 || st.laneBaseline === "two" ? you : null };
  };

  function at(t0, t1, t) {
    var e = ease(Math.max(0, Math.min(1, t)));
    return t0.map(function (p, i) {
      var q = t1[i];
      var row = { team: p.team, you: p.you, label: p.label, ball: p.ball };
      row.x = mix(p.x, q.x, e);
      row.y = mix(p.y, q.y, e);
      return row;
    });
  }

  Baller.setupClip = function (scene) {
    var end = clone(scene.players);
    var start = clone(scene.players);
    var you = youOf(end);
    var def = closestDef(end, you);
    var def0 = def ? start[def.i] : null;
    var passer = passerOf(end, you);
    var have = scene.state.youHaveBall;
    var closeout = scene.state.closeout;
    if (def0 && have) {
      if (closeout === "open") {
        def0.x = mix(you.x, def.x, 0.2);
        def0.y = mix(you.y, def.y, 0.2);
      } else if (closeout === "flying") {
        def0.x = (you.x + 250) / 2;
        def0.y = (you.y + 390) / 2;
      } else if (closeout === "late") {
        def0.x = mix(def.x, 250, 0.55);
        def0.y = mix(def.y, 210, 0.55);
      } else {
        var dx = def.x - you.x, dy = def.y - you.y, len = hypot(dx, dy) || 1;
        def0.x = you.x + dx / len * 84;
        def0.y = you.y + dy / len * 84;
      }
    }
    if (!have && scene.state.backdoor && def0) {
      def0.x = you.x + (you.x < 250 ? 16 : -16);
      def0.y = you.y - 6;
    }
    var holder = holderOf(end, you);
    if (!have && scene.state.shouldSpace) {
      start[holder.i].x = holder.x + (holder.x < 250 ? -36 : 36);
      start[holder.i].y = holder.y - 28;
    }
    var ballFrom = have ? { x: passer.x + 12, y: passer.y + 10 } : { x: holder.x + 12, y: holder.y + 10 };
    var ballTo = have ? { x: you.x + 14, y: you.y + 12 } : { x: holder.x + 12, y: holder.y + 10 };
    return {
      ms: 1700,
      sample: function (t) {
        var players = at(start, end, t);
        var ballT = have ? Math.min(1, t / 0.48) : t;
        var ball = { x: mix(ballFrom.x, ballTo.x, ease(ballT)), y: mix(ballFrom.y, ballTo.y, ease(ballT)) - Math.sin(ballT * Math.PI) * 36 };
        var frame = Baller.readFx(scene, players);
        frame.players = players;
        frame.ball = ball;
        frame.line = have && t < 0.5 ? { x1: ballFrom.x, y1: ballFrom.y, x2: you.x, y2: you.y } : null;
        return frame;
      }
    };
  };

  function actionEnd(scene, action, you) {
    var st = scene.state;
    var rim = { x: 250, y: 448 };
    var baseline = { x: you.x < 250 ? 78 : 422, y: 424 };
    var middle = { x: 230, y: Math.min(you.y + 78, 400) };
    if (action === "drive_baseline") return { dest: baseline, crowded: st.laneBaseline === "two" || st.laneBaseline === "wall", finish: rim };
    if (action === "drive_middle") return { dest: middle, crowded: st.laneMiddle === "two" || st.laneMiddle === "wall", finish: rim };
    if (action === "shot_fake_drive") return { dest: st.laneBaseline === "clear" ? baseline : middle, crowded: false, finish: rim };
    if (action === "attack_gap") return { dest: { x: mix(you.x, 250, 0.45), y: you.y + 40 }, crowded: false, finish: rim };
    if (action === "cut" || action === "slip" || action === "crash") return { dest: { x: mix(you.x, 250, 0.7), y: mix(you.y, 446, 0.7) }, crowded: action === "crash" && st.paintDefenders >= 2, finish: rim };
    if (action === "lift") return { dest: { x: you.x < 250 ? 90 : 410, y: 300 }, crowded: false };
    if (action === "pop") {
      var dx = you.x - 250, dy = you.y - 456, len = hypot(dx, dy) || 1;
      return { dest: { x: you.x + dx / len * 56, y: you.y + dy / len * 56 }, crowded: false };
    }
    if (action === "space") return { dest: { x: you.x + (you.x < 250 ? -20 : 20), y: you.y + 8 }, crowded: false };
    return { dest: { x: you.x, y: you.y - (action === "shoot" ? 16 : 0) }, crowded: false, finish: rim };
  }

  function passTarget(scene, action, players, you) {
    if (action === "kick_corner" || action === "attack_gap") return cornerOf(players, you);
    if (action === "kick_cutter") return cutterOf(players, you);
    if (action === "skip") return farOf(players, you);
    if (action === "swing" || action === "reset") return passerOf(players, you);
    if (action === "cut" || action === "slip") return you;
    return null;
  }

  Baller.outcomeClip = function (scene, action, mode) {
    var start = clone(scene.players);
    var you = youOf(start);
    var plan = actionEnd(scene, action, you);
    var target = passTarget(scene, action, start, you);
    var reveal = mode === "best" || mode === "good" || mode === "ok" || mode === "bad";
    var success = mode === "best" || mode === "good";
    var fail = mode === "bad";
    var pass = action === "kick_corner" || action === "kick_cutter" || action === "swing" || action === "skip" || action === "reset" || (action === "attack_gap" && scene.state.cornerOpen);
    var drive = action.indexOf("drive") === 0 || action === "shot_fake_drive" || action === "attack_gap";
    return {
      ms: mode === "preview" ? 700 : 1300,
      preview: mode === "preview",
      sample: function (t) {
        var shown = mode === "preview" ? t * 0.68 : t;
        var players = start.map(function (p) {
          return { team: p.team, you: p.you, label: p.label, x: p.x, y: p.y };
        });
        var mover = null;
        players.forEach(function (p) { if (p.you) mover = p; });
        var moveT = Math.min(1, shown / 0.62);
        mover.x = mix(you.x, plan.dest.x, ease(moveT));
        mover.y = mix(you.y, plan.dest.y, ease(moveT));
        if (shown > 0.62 && plan.finish && success && (action === "shoot" || drive) && !pass) {
          var fin = (shown - 0.62) / 0.38;
          mover.x = mix(plan.dest.x, plan.finish.x, fin);
          mover.y = mix(plan.dest.y, plan.finish.y, fin);
        }
        var hand = { x: mover.x + 14, y: mover.y + 10 };
        var ball = { x: hand.x, y: hand.y + (drive ? Math.sin(shown * 18) * 7 : 0) };
        var stamp = "";
        var line = null;
        if (pass && target && shown > 0.34) {
          var pt = (shown - 0.34) / 0.5;
          ball.x = mix(hand.x, target.x, Math.min(1, pt));
          ball.y = mix(hand.y, target.y, Math.min(1, pt)) - Math.sin(Math.min(1, pt) * Math.PI) * 30;
          line = { x1: hand.x, y1: hand.y, x2: target.x, y2: target.y };
          if (shown > 0.84) stamp = fail ? "LATE" : "PASS";
        } else if (action === "shoot" && shown > 0.32) {
          var shotT = Math.min(1, (shown - 0.32) / 0.5);
          var shotX = fail ? 266 : 250;
          var shotY = fail ? 470 : 448;
          ball.x = mix(hand.x, shotX, shotT);
          ball.y = mix(hand.y, shotY, shotT) - Math.sin(shotT * Math.PI) * 64;
          if (shown > 0.86) stamp = fail ? "MISS" : "MAKE";
        } else if ((fail && (action === "hold" || action === "post_hold" || plan.crowded)) || (drive && plan.crowded && shown > 0.72)) {
          var thief = closestDef(players, mover) || mover;
          if (shown > 0.72) {
            thief.x = mix(thief.x, mover.x, 0.45);
            thief.y = mix(thief.y, mover.y, 0.45);
            ball.x = mix(hand.x, thief.x, (shown - 0.72) / 0.28);
            ball.y = mix(hand.y, thief.y, (shown - 0.72) / 0.28);
            if (fail || plan.crowded) stamp = "STEAL";
          }
        } else if (drive && !pass && !plan.crowded && shown > 0.55 && (success || mode === "preview")) {
          var finT = Math.min(1, (shown - 0.55) / 0.4);
          ball.x = mix(hand.x, 250, finT);
          ball.y = mix(hand.y, 448, finT) - Math.sin(finT * Math.PI) * 48;
          if (shown > 0.86 && success) stamp = "SCORE";
        } else if (shown > 0.84 && !scene.state.youHaveBall) {
          stamp = fail ? (action === "crash" ? "CLOG" : "LATE") : action === "space" ? "SPACE" : action === "pop" ? "POP" : action === "cut" ? "CUT" : "GOOD";
        }
        var frame = Baller.readFx(scene, players);
        frame.players = players;
        frame.ball = ball;
        frame.line = line;
        frame.stamp = stamp;
        return frame;
      }
    };
  };

  Baller.showStill = function (svg, scene) {
    Baller.frames.token += 1;
    var players = clone(scene.players);
    var you = youOf(players);
    var holder = scene.state.youHaveBall ? you : holderOf(players, you);
    var frame = Baller.readFx(scene, players);
    frame.players = players;
    frame.ball = { x: holder.x + 14, y: holder.y + 12 };
    Baller.render(svg, frame);
  };

  Baller.playClip = function (svg, clip, done) {
    var token = ++Baller.frames.token;
    var last = null;
    var acc = 0;
    var finished = false;
    function finish() {
      if (finished || token !== Baller.frames.token) return;
      finished = true;
      if (done) done();
    }
    function frame(now) {
      if (token !== Baller.frames.token || finished) return;
      if (last == null) last = now;
      var delta = now - last;
      last = now;
      if (!(delta > 0)) delta = 16;
      acc += delta;
      var t = Math.min(1, acc / clip.ms);
      try {
        Baller.render(svg, clip.sample(t));
      } catch (err) {
        finish();
        return;
      }
      if (t < 1) requestAnimationFrame(frame);
      else finish();
    }
    requestAnimationFrame(frame);
    setTimeout(finish, clip.ms + 700);
  };
})();
