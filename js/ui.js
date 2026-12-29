var Baller = Baller || {};

(function () {
  var session = [];
  var index = 0;
  var points = 0;
  var review = [];
  var current = null;
  var phase = "watch";
  var names = { best: "Best", good: "Acceptable, not best", ok: "Tough", bad: "Poor" };
  var award = { best: 2, good: 1, ok: 0, bad: 0 };

  function svg() { return document.getElementById("court"); }
  function q() { return session[index]; }

  function chip(text) {
    var s = document.createElement("span");
    s.className = "chip";
    s.textContent = text;
    return s;
  }

  function contextLabel(ctx) {
    if (ctx === "need3") return "Down 3";
    if (ctx === "protect") return "Protect the lead";
    return "Score neutral";
  }

  function setStatus(text) {
    document.getElementById("status").textContent = text;
  }

  function showFeedback(row, best) {
    var fb = document.getElementById("feedback");
    fb.className = "feedback";
    fb.innerHTML = "<strong>" + names[row.grade] + "</strong> · EV " + row.ev.toFixed(2)
      + "<br>" + row.why
      + "<br>Best: " + best.label + " (" + best.ev.toFixed(2) + ")"
      + "<br><span class='lesson'>" + q().lesson + "</span>";
    var better = document.getElementById("better");
    better.className = row.grade === "best" ? "hidden" : "";
    var next = document.getElementById("next");
    next.className = "";
    next.textContent = index === 9 ? "See results" : "Next play";
  }

  function showQuestion() {
    var scene = q();
    current = Baller.gradeChoices(scene.state, scene.options);
    phase = "watch";
    document.getElementById("scoreline").textContent = "Play " + (index + 1) + " / 10 · " + points + " pts";
    document.getElementById("title").textContent = scene.title;
    document.getElementById("caption").textContent = scene.caption || scene.prompt;
    var chips = document.getElementById("chips");
    chips.innerHTML = "";
    chips.appendChild(chip(scene.defenseLabel));
    chips.appendChild(chip(scene.state.clock + "s left"));
    chips.appendChild(chip(contextLabel(scene.state.scoreContext)));
    document.getElementById("feedback").className = "feedback hidden";
    document.getElementById("next").className = "hidden";
    document.getElementById("better").className = "hidden";
    setStatus("Watch the play");
    var box = document.getElementById("choices");
    box.innerHTML = "";
    var rows = current.rows.slice();
    for (var i = rows.length - 1; i > 0; i--) {
      var j = Math.floor(Math.random() * (i + 1));
      var tmp = rows[i];
      rows[i] = rows[j];
      rows[j] = tmp;
    }
    rows.forEach(function (row) {
      var b = document.createElement("button");
      b.className = "choice";
      b.textContent = row.label;
      b.disabled = true;
      b.onmouseenter = function () {
        if (phase !== "choose") return;
        Baller.playClip(svg(), Baller.outcomeClip(scene, row.id, "preview"));
      };
      b.onmouseleave = function () {
        if (phase !== "choose") return;
        Baller.showStill(svg(), scene);
      };
      b.onclick = function () { pick(row.id); };
      box.appendChild(b);
    });
    Baller.playClip(svg(), Baller.setupClip(scene), function () {
      phase = "choose";
      setStatus("Your turn. Tap a choice.");
      var buttons = box.querySelectorAll("button");
      for (var n = 0; n < buttons.length; n++) buttons[n].disabled = false;
      Baller.showStill(svg(), scene);
    });
  }

  function pick(id) {
    if (phase !== "choose") return;
    phase = "result";
    var row = current.rows.filter(function (r) { return r.id === id; })[0];
    var best = current.rows.filter(function (r) { return r.id === current.bestId; })[0];
    points += award[row.grade];
    var buttons = document.querySelectorAll("#choices button");
    for (var i = 0; i < buttons.length; i++) {
      buttons[i].disabled = true;
      var match = current.rows.filter(function (r) { return r.label === buttons[i].textContent; })[0];
      if (match) buttons[i].className = "choice " + match.grade;
    }
    document.getElementById("scoreline").textContent = "Play " + (index + 1) + " / 10 · " + points + " pts";
    setStatus("Watch your decision");
    if (row.grade !== "best") {
      review.push({ prompt: q().title, picked: row.label, best: best.label, lesson: q().lesson });
    }
    Baller.playClip(svg(), Baller.outcomeClip(q(), id, row.grade), function () {
      showFeedback(row, best);
      setStatus(names[row.grade]);
    });
  }

  function showSummary() {
    document.getElementById("board").className = "panel hidden";
    var box = document.getElementById("summary");
    box.className = "";
    var html = "<p>" + points + " / 20. Best is 2, acceptable is 1.</p>";
    if (!review.length) html += "<p>Every play was the best choice.</p>";
    review.forEach(function (item) {
      html += "<p><strong>" + item.prompt + "</strong><br>You: " + item.picked + " · Best: " + item.best
        + "<br><span class='lesson'>" + item.lesson + "</span></p>";
    });
    document.getElementById("summary-body").innerHTML = html;
  }

  function start() {
    session = Baller.makeSession(10);
    index = 0;
    points = 0;
    review = [];
    document.getElementById("summary").className = "hidden";
    document.getElementById("board").className = "panel";
    showQuestion();
  }

  document.getElementById("next").onclick = function () {
    if (index === 9) showSummary();
    else { index += 1; showQuestion(); }
  };
  document.getElementById("again").onclick = start;
  document.getElementById("replay").onclick = function () {
    setStatus("Watch the play");
    Baller.playClip(svg(), Baller.setupClip(q()), function () {
      if (phase === "result") return;
      phase = "choose";
      setStatus("Your turn. Tap a choice.");
      var buttons = document.querySelectorAll("#choices button");
      for (var n = 0; n < buttons.length; n++) buttons[n].disabled = false;
      Baller.showStill(svg(), q());
    });
  };
  document.getElementById("better").onclick = function () {
    if (!current) return;
    setStatus("Better play");
    Baller.playClip(svg(), Baller.outcomeClip(q(), current.bestId, "best"));
  };
  start();
})();
