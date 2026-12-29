var Baller = Baller || {};
var SVGNS = "http://www.w3.org/2000/svg";

function svgEl(name) {
  return document.createElementNS(SVGNS, name);
}

Baller.drawCourt = function (svg, players) {
  Baller.render(svg, { players: players, ball: null });
};

Baller.render = function (svg, frame) {
  var players = frame.players || [];
  var layer = svg.querySelector("#players");
  var fx = svg.querySelector("#fx");
  var ballLayer = svg.querySelector("#ball");
  while (layer.firstChild) layer.removeChild(layer.firstChild);
  if (fx) while (fx.firstChild) fx.removeChild(fx.firstChild);
  if (ballLayer) while (ballLayer.firstChild) ballLayer.removeChild(ballLayer.firstChild);

  if (fx && frame.lane) {
    var lane = svgEl("polygon");
    lane.setAttribute("points", frame.lane.x + "," + frame.lane.y + " 190,470 310,470");
    lane.setAttribute("fill", "#c4493a");
    lane.setAttribute("opacity", "0.28");
    fx.appendChild(lane);
  }
  if (fx && frame.line) {
    var line = svgEl("line");
    line.setAttribute("x1", frame.line.x1);
    line.setAttribute("y1", frame.line.y1);
    line.setAttribute("x2", frame.line.x2);
    line.setAttribute("y2", frame.line.y2);
    line.setAttribute("stroke", "#f5c451");
    line.setAttribute("stroke-width", "3");
    line.setAttribute("stroke-dasharray", "7 6");
    fx.appendChild(line);
  }
  (frame.tags || []).forEach(function (tag) {
    if (!fx) return;
    var t = svgEl("text");
    t.setAttribute("x", tag.x);
    t.setAttribute("y", tag.y);
    t.setAttribute("text-anchor", "middle");
    t.setAttribute("fill", tag.fill || "#fff");
    t.setAttribute("font-size", "13");
    t.setAttribute("font-weight", "700");
    t.setAttribute("font-family", "Segoe UI, sans-serif");
    t.setAttribute("stroke", "#111");
    t.setAttribute("stroke-width", "3");
    t.setAttribute("paint-order", "stroke");
    t.textContent = tag.text;
    fx.appendChild(t);
  });

  players.forEach(function (p) {
    var g = svgEl("g");
    var body = svgEl("circle");
    body.setAttribute("cx", p.x);
    body.setAttribute("cy", p.y);
    body.setAttribute("r", p.you ? 16 : 13);
    body.setAttribute("fill", p.you ? "#f5c451" : p.team === "def" ? "#c4493a" : "#2f6fed");
    body.setAttribute("stroke", "#1b1b1b");
    body.setAttribute("stroke-width", "2");
    g.appendChild(body);
    if (p.label || p.you) {
      var text = svgEl("text");
      text.setAttribute("x", p.x);
      text.setAttribute("y", p.y + 4);
      text.setAttribute("text-anchor", "middle");
      text.setAttribute("font-size", "11");
      text.setAttribute("font-family", "Segoe UI, sans-serif");
      text.setAttribute("fill", "#111");
      text.textContent = p.you ? "YOU" : p.label;
      g.appendChild(text);
    }
    layer.appendChild(g);
  });

  if (ballLayer && frame.ball) {
    var b = svgEl("circle");
    b.setAttribute("cx", frame.ball.x);
    b.setAttribute("cy", frame.ball.y);
    b.setAttribute("r", "7");
    b.setAttribute("fill", "#e07a2f");
    b.setAttribute("stroke", "#1b1b1b");
    b.setAttribute("stroke-width", "2");
    ballLayer.appendChild(b);
  }
  var stamp = svg.querySelector("#stamp");
  if (stamp) {
    stamp.textContent = frame.stamp || "";
    stamp.setAttribute("fill", frame.stamp === "STEAL" || frame.stamp === "MISS" || frame.stamp === "CLOG" ? "#ffd0c8" : "#e9ffe8");
  }
};
