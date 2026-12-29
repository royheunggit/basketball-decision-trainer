var Baller = Baller || {};

(function () {
  function base(over) {
    var state = {
      youHaveBall: true,
      spot: "wing_l",
      defense: "man",
      clock: 16,
      scoreContext: "neutral",
      closeout: "open",
      laneBaseline: "two",
      laneMiddle: "two",
      paintDefenders: 2,
      cornerOpen: false,
      cutterOpen: false,
      wingOpen: false,
      skipOpen: false,
      skipWindow: "clean",
      mismatch: "none",
      numbers: "even",
      shootOverZone: false,
      zoneHole: "none",
      youAreInHole: false,
      shouldSpace: false,
      backdoor: false,
      shouldLift: false,
      canScreen: false,
      popOpen: false,
      slipOpen: false
    };
    Object.keys(over).forEach(function (k) { state[k] = over[k]; });
    return state;
  }

  function man(list) {
    return [
      { team: "off", x: 88, y: 318, you: true, ball: true, label: "你" },
      { team: "def", x: 130, y: 300, label: "X" },
      { team: "off", x: 52, y: 448, label: "2" },
      { team: "def", x: 78, y: 430, label: "" },
      { team: "off", x: 250, y: 150, label: "1" },
      { team: "def", x: 250, y: 188, label: "" },
      { team: "off", x: 430, y: 330, label: "4" },
      { team: "def", x: 400, y: 360, label: "" },
      { team: "off", x: 300, y: 400, label: "5" },
      { team: "def", x: 230, y: 430, label: "" }
    ].concat(list || []);
  }

  var TEMPLATES = [
    function () {
      return {
        id: "open-wing",
        title: "45 度空位",
        prompt: "人盯人。波傳到你 45 度，對位未撲出，油漆區有兩個人。",
        defenseLabel: "Man",
        lesson: "你三分可靠。空位就即射，唔好見到條路就拍入人堆。",
        options: ["shoot", "drive_baseline", "drive_middle", "hold"],
        state: base({ closeout: "open", laneBaseline: "two", laneMiddle: "two", paintDefenders: 2 }),
        players: [
          { team: "off", x: 88, y: 318, you: true, ball: true, label: "你" },
          { team: "def", x: 160, y: 360, label: "X" },
          { team: "off", x: 52, y: 448, label: "2" },
          { team: "def", x: 200, y: 430, label: "" },
          { team: "off", x: 250, y: 150, label: "1" },
          { team: "def", x: 250, y: 190, label: "" },
          { team: "off", x: 430, y: 318, label: "4" },
          { team: "def", x: 390, y: 350, label: "" },
          { team: "off", x: 300, y: 400, label: "5" },
          { team: "def", x: 250, y: 430, label: "" }
        ]
      };
    },
    function () {
      return {
        id: "two-in-lane",
        title: "有路但有兩個人",
        prompt: "人盯人。45 度，對位撲過你，但底線同中路都有人，角球隊友係空的。",
        defenseLabel: "Man",
        lesson: "扑出嚟先要睇幫助防守。路被兩個人封住就傳，唔好運到入面先想射。",
        options: ["shoot", "drive_baseline", "kick_corner", "hold"],
        state: base({ closeout: "flying", laneBaseline: "two", laneMiddle: "two", paintDefenders: 2, cornerOpen: true }),
        players: [
          { team: "off", x: 88, y: 318, you: true, ball: true, label: "你" },
          { team: "def", x: 70, y: 270, label: "X" },
          { team: "off", x: 448, y: 448, label: "2" },
          { team: "def", x: 300, y: 420, label: "" },
          { team: "off", x: 250, y: 150, label: "1" },
          { team: "def", x: 230, y: 250, label: "" },
          { team: "off", x: 410, y: 300, label: "4" },
          { team: "def", x: 250, y: 400, label: "" },
          { team: "off", x: 190, y: 390, label: "5" },
          { team: "def", x: 210, y: 450, label: "" }
        ]
      };
    },
    function () {
      return {
        id: "fly-by-clear",
        title: "Closeout 撲過",
        prompt: "人盯人。對位高速撲過你，底線係空的，油漆區未有幫助防守。",
        defenseLabel: "Man",
        lesson: "呢個先係攻擊 closeout。一步殺底線。你第一步一般，所以只殺真係空的路。",
        options: ["shoot", "drive_baseline", "drive_middle", "reset"],
        state: base({ closeout: "flying", laneBaseline: "clear", laneMiddle: "one", paintDefenders: 0 }),
        players: [
          { team: "off", x: 88, y: 318, you: true, ball: true, label: "你" },
          { team: "def", x: 40, y: 250, label: "X" },
          { team: "off", x: 52, y: 448, label: "2" },
          { team: "def", x: 120, y: 400, label: "" },
          { team: "off", x: 250, y: 150, label: "1" },
          { team: "def", x: 280, y: 190, label: "" },
          { team: "off", x: 430, y: 318, label: "4" },
          { team: "def", x: 400, y: 300, label: "" },
          { team: "off", x: 360, y: 390, label: "5" },
          { team: "def", x: 340, y: 360, label: "" }
        ]
      };
    },
    function () {
      return {
        id: "hands-up",
        title: "雙手高舉",
        prompt: "對位已經 hands up 封你的三分，底線有路，暫時未有人空。",
        defenseLabel: "Man",
        lesson: "三分被封就唔好硬射。有路可以 shot fake 再一步入。假完就走，唔好停低諗。",
        options: ["shoot", "shot_fake_drive", "drive_middle", "hold"],
        state: base({ closeout: "hands_up", laneBaseline: "clear", laneMiddle: "one", paintDefenders: 0 }),
        players: [
          { team: "off", x: 88, y: 318, you: true, ball: true, label: "你" },
          { team: "def", x: 112, y: 318, label: "X" },
          { team: "off", x: 52, y: 448, label: "2" },
          { team: "def", x: 160, y: 430, label: "" },
          { team: "off", x: 250, y: 150, label: "1" },
          { team: "def", x: 250, y: 190, label: "" },
          { team: "off", x: 430, y: 318, label: "4" },
          { team: "def", x: 400, y: 340, label: "" },
          { team: "off", x: 330, y: 390, label: "5" },
          { team: "def", x: 300, y: 360, label: "" }
        ]
      };
    },
    function () {
      return {
        id: "extra-pass",
        title: "你有人，角球更空",
        prompt: "對位 controlled closeout，你的三分唔舒服。角球隊友完全空。",
        defenseLabel: "Man",
        lesson: "你係 connector。自己只係普通機會、隊友係更好的空位三分，就 extra pass。",
        options: ["shoot", "kick_corner", "drive_baseline", "hold"],
        state: base({ closeout: "controlled", laneBaseline: "two", laneMiddle: "one", paintDefenders: 1, cornerOpen: true }),
        players: [
          { team: "off", x: 88, y: 318, you: true, ball: true, label: "你" },
          { team: "def", x: 118, y: 330, label: "X" },
          { team: "off", x: 448, y: 448, label: "2" },
          { team: "def", x: 250, y: 430, label: "" },
          { team: "off", x: 250, y: 150, label: "1" },
          { team: "def", x: 250, y: 190, label: "" },
          { team: "off", x: 410, y: 250, label: "4" },
          { team: "def", x: 370, y: 280, label: "" },
          { team: "off", x: 300, y: 400, label: "5" },
          { team: "def", x: 220, y: 400, label: "" }
        ]
      };
    },
    function () {
      return {
        id: "cutter",
        title: "幫助防守已經入嚟",
        prompt: "你在肘區接到波。對位被擋，籃下有隊友切入，幫助防守未跟上。",
        defenseLabel: "Man",
        lesson: "優勢已經係籃下空位。傳走，唔好自己在中距離收波。",
        options: ["shoot", "kick_cutter", "hold", "reset"],
        state: base({ spot: "elbow_l", closeout: "flying", cutterOpen: true, laneBaseline: "one", laneMiddle: "one", paintDefenders: 1 }),
        players: [
          { team: "off", x: 188, y: 268, you: true, ball: true, label: "你" },
          { team: "def", x: 150, y: 230, label: "X" },
          { team: "off", x: 210, y: 450, label: "5" },
          { team: "def", x: 300, y: 360, label: "" },
          { team: "off", x: 52, y: 448, label: "2" },
          { team: "def", x: 90, y: 410, label: "" },
          { team: "off", x: 250, y: 150, label: "1" },
          { team: "def", x: 250, y: 190, label: "" },
          { team: "off", x: 430, y: 318, label: "4" },
          { team: "def", x: 400, y: 340, label: "" }
        ]
      };
    },
    function () {
      return {
        id: "zone23-wing",
        title: "2-3 翼位",
        prompt: "對方由 man 轉做 2-3。你在翼位，前面有聯防守衛，角球同肘區空隙是開的。",
        defenseLabel: "2-3 zone",
        lesson: "聯防唔好吊高射。打空隙，或者把波傳到空隙入面的人。",
        options: ["shoot", "attack_gap", "hold", "drive_baseline"],
        state: base({ defense: "zone23", shootOverZone: true, zoneHole: "elbow", cornerOpen: true, closeout: "controlled", laneBaseline: "one", paintDefenders: 2 }),
        players: [
          { team: "off", x: 88, y: 318, you: true, ball: true, label: "你" },
          { team: "def", x: 130, y: 300, label: "X" },
          { team: "def", x: 250, y: 220, label: "" },
          { team: "def", x: 180, y: 400, label: "" },
          { team: "def", x: 320, y: 400, label: "" },
          { team: "def", x: 390, y: 300, label: "" },
          { team: "off", x: 448, y: 448, label: "2" },
          { team: "off", x: 188, y: 250, label: "4" },
          { team: "off", x: 250, y: 140, label: "1" },
          { team: "off", x: 360, y: 390, label: "5" }
        ]
      };
    },
    function () {
      return {
        id: "zone23-corner",
        title: "2-3 角球空隙",
        prompt: "2-3 zone。波 skip 到你角球，你就在空隙，對位未補到。",
        defenseLabel: "2-3 zone",
        lesson: "2-3 的角球係常見空隙。你在洞裡面又空，就射。",
        options: ["shoot", "drive_middle", "reset", "hold"],
        state: base({ spot: "corner_l", defense: "zone23", youAreInHole: true, closeout: "open", zoneHole: "none", laneMiddle: "two", laneBaseline: "two", paintDefenders: 2 }),
        players: [
          { team: "off", x: 52, y: 448, you: true, ball: true, label: "你" },
          { team: "def", x: 160, y: 390, label: "X" },
          { team: "def", x: 230, y: 250, label: "" },
          { team: "def", x: 330, y: 250, label: "" },
          { team: "def", x: 200, y: 420, label: "" },
          { team: "def", x: 310, y: 420, label: "" },
          { team: "off", x: 88, y: 300, label: "2" },
          { team: "off", x: 250, y: 140, label: "1" },
          { team: "off", x: 430, y: 318, label: "4" },
          { team: "off", x: 360, y: 360, label: "5" }
        ]
      };
    },
    function () {
      return {
        id: "zone32-skip",
        title: "3-2 高位",
        prompt: "3-2 zone。你在弧頂被前排守住，對面角球空，傳線乾淨。",
        defenseLabel: "3-2 zone",
        lesson: "3-2 的弱點在底線同角。高位被封就 skip，唔好對面射。",
        options: ["shoot", "skip", "drive_middle", "hold"],
        state: base({ spot: "top", defense: "zone32", shootOverZone: true, closeout: "hands_up", skipOpen: true, skipWindow: "clean", laneMiddle: "two", paintDefenders: 2 }),
        players: [
          { team: "off", x: 250, y: 160, you: true, ball: true, label: "你" },
          { team: "def", x: 250, y: 210, label: "X" },
          { team: "def", x: 160, y: 230, label: "" },
          { team: "def", x: 340, y: 230, label: "" },
          { team: "def", x: 190, y: 400, label: "" },
          { team: "def", x: 320, y: 400, label: "" },
          { team: "off", x: 70, y: 300, label: "2" },
          { team: "off", x: 448, y: 448, label: "4" },
          { team: "off", x: 120, y: 400, label: "1" },
          { team: "off", x: 400, y: 320, label: "5" }
        ]
      };
    },
    function () {
      return {
        id: "switch-shoot",
        title: "換防，大個的人跟你",
        prompt: "Switch 之後，較高的內線換到你面前，但未貼到。你在 45 度。",
        defenseLabel: "Switch",
        lesson: "175cm 唔好同大個的人背打。他未封到你的三分，就射。",
        options: ["shoot", "drive_middle", "reset", "hold"],
        state: base({ defense: "switch", mismatch: "bigger", closeout: "open", laneMiddle: "one", laneBaseline: "one", paintDefenders: 1 }),
        players: [
          { team: "off", x: 88, y: 318, you: true, ball: true, label: "你" },
          { team: "def", x: 140, y: 340, label: "大" },
          { team: "off", x: 52, y: 448, label: "2" },
          { team: "def", x: 90, y: 410, label: "" },
          { team: "off", x: 250, y: 150, label: "1" },
          { team: "def", x: 250, y: 190, label: "" },
          { team: "off", x: 430, y: 318, label: "4" },
          { team: "def", x: 400, y: 340, label: "" },
          { team: "off", x: 320, y: 400, label: "5" },
          { team: "def", x: 280, y: 370, label: "" }
        ]
      };
    },
    function () {
      return {
        id: "small-post",
        title: "換防，細個的人在你身後",
        prompt: "你已經在中距離低位，身後是換防過來的後衛。角球沒有空位。",
        defenseLabel: "Switch",
        lesson: "細個的人可以打一拍，但你決策慢，唔好持住再諗。一拍就攻，否則波會被拍走。",
        options: ["shoot", "post_hold", "drive_middle", "hold"],
        state: base({ spot: "midpost_l", defense: "switch", mismatch: "smaller", closeout: "controlled", cornerOpen: false, laneBaseline: "one", laneMiddle: "two", paintDefenders: 1 }),
        players: [
          { team: "off", x: 168, y: 390, you: true, ball: true, label: "你" },
          { team: "def", x: 198, y: 400, label: "細" },
          { team: "off", x: 52, y: 448, label: "2" },
          { team: "def", x: 90, y: 420, label: "" },
          { team: "off", x: 250, y: 150, label: "1" },
          { team: "def", x: 250, y: 190, label: "" },
          { team: "off", x: 430, y: 318, label: "4" },
          { team: "def", x: 400, y: 340, label: "" },
          { team: "off", x: 360, y: 430, label: "5" },
          { team: "def", x: 300, y: 400, label: "" }
        ]
      };
    },
    function () {
      return {
        id: "transition-adv",
        title: "轉換，人數優勢",
        prompt: "攻防轉換。你帶波到側翼，前面 3 打 2，底線有路。",
        defenseLabel: "Transition",
        lesson: "有人數優勢就攻擊籃框。唔好在優勢消失之前拉出三分。",
        options: ["shoot", "drive_baseline", "reset", "hold"],
        state: base({ spot: "transition_wing", numbers: "advantage", closeout: "flying", laneBaseline: "clear", laneMiddle: "one", paintDefenders: 0, clock: 18 }),
        players: [
          { team: "off", x: 110, y: 210, you: true, ball: true, label: "你" },
          { team: "def", x: 180, y: 280, label: "X" },
          { team: "def", x: 320, y: 300, label: "" },
          { team: "off", x: 250, y: 120, label: "1" },
          { team: "off", x: 400, y: 180, label: "2" },
          { team: "off", x: 70, y: 360, label: "4" },
          { team: "off", x: 300, y: 200, label: "5" }
        ]
      };
    },
    function () {
      return {
        id: "transition-even",
        title: "轉換，人數齊",
        prompt: "人數已經齊。你在 45 度接到早期進攻的空位三分，對位未到。",
        defenseLabel: "Early offense",
        lesson: "沒有人數優勢就唔好硬殺。空位接波三分是你的球，快射。",
        options: ["shoot", "drive_baseline", "hold", "reset"],
        state: base({ numbers: "even", closeout: "late", laneBaseline: "two", laneMiddle: "two", paintDefenders: 2, clock: 16 }),
        players: [
          { team: "off", x: 88, y: 318, you: true, ball: true, label: "你" },
          { team: "def", x: 180, y: 250, label: "X" },
          { team: "off", x: 250, y: 140, label: "1" },
          { team: "def", x: 250, y: 190, label: "" },
          { team: "off", x: 448, y: 448, label: "2" },
          { team: "def", x: 400, y: 410, label: "" },
          { team: "off", x: 400, y: 250, label: "4" },
          { team: "def", x: 360, y: 280, label: "" },
          { team: "off", x: 300, y: 400, label: "5" },
          { team: "def", x: 250, y: 430, label: "" }
        ]
      };
    },
    function () {
      return {
        id: "late-clock",
        title: "進攻剩 4 秒",
        prompt: "進攻時間剩 4 秒。你在 45 度，對位在，但未貼死。沒有乾淨的多一次傳球。",
        defenseLabel: "Man",
        lesson: "時間少，門檻會下降。呢一下三分仍是最好的選擇，唔好再交出去。",
        options: ["shoot", "reset", "drive_middle", "hold"],
        state: base({ clock: 4, closeout: "controlled", laneMiddle: "two", laneBaseline: "two", paintDefenders: 2 }),
        players: [
          { team: "off", x: 88, y: 318, you: true, ball: true, label: "你" },
          { team: "def", x: 118, y: 330, label: "X" },
          { team: "off", x: 52, y: 448, label: "2" },
          { team: "def", x: 90, y: 420, label: "" },
          { team: "off", x: 250, y: 150, label: "1" },
          { team: "def", x: 250, y: 200, label: "" },
          { team: "off", x: 430, y: 318, label: "4" },
          { team: "def", x: 400, y: 340, label: "" },
          { team: "off", x: 300, y: 410, label: "5" },
          { team: "def", x: 240, y: 430, label: "" }
        ]
      };
    },
    function () {
      return {
        id: "need-three",
        title: "落後 3 分",
        prompt: "最後 20 秒，落後 3 分。你在籃下空位，但角球有空位三分，時間夠傳一次。",
        defenseLabel: "Man",
        lesson: "要追 3 分，時間又夠，空位三分的期望高過穩健上籃。",
        options: ["shoot", "kick_corner", "hold", "reset"],
        state: base({ spot: "dunker_l", clock: 10, scoreContext: "need3", closeout: "open", cornerOpen: true, paintDefenders: 0, laneBaseline: "clear" }),
        players: [
          { team: "off", x: 190, y: 440, you: true, ball: true, label: "你" },
          { team: "def", x: 250, y: 360, label: "X" },
          { team: "off", x: 448, y: 448, label: "2" },
          { team: "def", x: 360, y: 380, label: "" },
          { team: "off", x: 250, y: 150, label: "1" },
          { team: "def", x: 250, y: 190, label: "" },
          { team: "off", x: 80, y: 300, label: "4" },
          { team: "def", x: 120, y: 280, label: "" },
          { team: "off", x: 400, y: 250, label: "5" },
          { team: "def", x: 370, y: 230, label: "" }
        ]
      };
    },
    function () {
      return {
        id: "protect",
        title: "領先，時間不多",
        prompt: "領先 4 分，進攻剩 12 秒。你被貼住，兩條路都有人。",
        defenseLabel: "Man",
        lesson: "領先時，高失波風險的強殺比交回去差。唔好自己收波。",
        options: ["shoot", "drive_baseline", "reset", "hold"],
        state: base({ clock: 12, scoreContext: "protect", closeout: "tight", laneBaseline: "two", laneMiddle: "two", paintDefenders: 2 }),
        players: [
          { team: "off", x: 88, y: 318, you: true, ball: true, label: "你" },
          { team: "def", x: 108, y: 322, label: "X" },
          { team: "off", x: 52, y: 448, label: "2" },
          { team: "def", x: 80, y: 420, label: "" },
          { team: "off", x: 250, y: 150, label: "1" },
          { team: "def", x: 250, y: 188, label: "" },
          { team: "off", x: 430, y: 318, label: "4" },
          { team: "def", x: 400, y: 340, label: "" },
          { team: "off", x: 280, y: 410, label: "5" },
          { team: "def", x: 230, y: 430, label: "" }
        ]
      };
    },
    function () {
      return {
        id: "backdoor",
        title: "無波，被人過頂",
        prompt: "波在另一側。你的對位只看波，完全過頂你。籃下有路。",
        defenseLabel: "Man",
        lesson: "你多數時間無波。被人 overplay 就 backdoor，唔好企定。",
        options: ["cut", "space", "lift", "crash"],
        state: base({ youHaveBall: false, backdoor: true, shouldSpace: false, shouldLift: false, paintDefenders: 1 }),
        players: [
          { team: "off", x: 88, y: 318, you: true, ball: false, label: "你" },
          { team: "def", x: 130, y: 280, label: "X" },
          { team: "off", x: 430, y: 318, ball: true, label: "1" },
          { team: "def", x: 400, y: 340, label: "" },
          { team: "off", x: 52, y: 448, label: "2" },
          { team: "def", x: 90, y: 420, label: "" },
          { team: "off", x: 360, y: 400, label: "5" },
          { team: "def", x: 300, y: 390, label: "" },
          { team: "off", x: 250, y: 160, label: "4" },
          { team: "def", x: 250, y: 200, label: "" }
        ]
      };
    },
    function () {
      return {
        id: "space-drive",
        title: "隊友殺入",
        prompt: "隊友從另一翼殺入，幫助防守會過來。你在弱側角球。",
        defenseLabel: "Man",
        lesson: "人殺入時，你的工作係留在空位等傳球。衝入已經有人的油漆區會殺掉優勢。",
        options: ["space", "crash", "lift", "cut"],
        state: base({ youHaveBall: false, shouldSpace: true, backdoor: false, paintDefenders: 2, spot: "corner_l" }),
        players: [
          { team: "off", x: 52, y: 448, you: true, ball: false, label: "你" },
          { team: "def", x: 200, y: 400, label: "X" },
          { team: "off", x: 160, y: 340, ball: true, label: "1" },
          { team: "def", x: 190, y: 360, label: "" },
          { team: "off", x: 430, y: 318, label: "2" },
          { team: "def", x: 390, y: 300, label: "" },
          { team: "off", x: 300, y: 250, label: "4" },
          { team: "def", x: 250, y: 420, label: "" },
          { team: "off", x: 400, y: 430, label: "5" },
          { team: "def", x: 330, y: 400, label: "" }
        ]
      };
    },
    function () {
      return {
        id: "pop",
        title: "你掩護之後",
        prompt: "你給後衛做側掩護，對位繞過掩護走底下。三分線是空的。",
        defenseLabel: "Man",
        lesson: "175cm 的翼鋒，掩護後 pop 出三分，好過 roll 進大個的人的範圍。",
        options: ["pop", "slip", "crash", "space"],
        state: base({ youHaveBall: false, canScreen: true, popOpen: true, slipOpen: false, shouldSpace: false, paintDefenders: 2 }),
        players: [
          { team: "off", x: 150, y: 250, you: true, ball: false, label: "你" },
          { team: "def", x: 120, y: 300, label: "X" },
          { team: "off", x: 200, y: 180, ball: true, label: "1" },
          { team: "def", x: 230, y: 200, label: "" },
          { team: "off", x: 52, y: 448, label: "2" },
          { team: "def", x: 90, y: 420, label: "" },
          { team: "off", x: 430, y: 318, label: "4" },
          { team: "def", x: 400, y: 340, label: "" },
          { team: "off", x: 320, y: 420, label: "5" },
          { team: "def", x: 280, y: 400, label: "" }
        ]
      };
    }
  ];

  function mirror(scene) {
    var spotMap = { wing_l: "wing_r", wing_r: "wing_l", corner_l: "corner_r", corner_r: "corner_l", elbow_l: "elbow_r", elbow_r: "elbow_l", midpost_l: "midpost_r", midpost_r: "midpost_l", dunker_l: "dunker_r", dunker_r: "dunker_l" };
    var state = Object.assign({}, scene.state);
    if (spotMap[state.spot]) state.spot = spotMap[state.spot];
    return {
      id: scene.id,
      title: scene.title,
      prompt: scene.prompt,
      defenseLabel: scene.defenseLabel,
      lesson: scene.lesson,
      options: scene.options.slice(),
      state: state,
      players: scene.players.map(function (p) {
        return { team: p.team, x: 500 - p.x, y: p.y, you: p.you, ball: p.ball, label: p.label };
      })
    };
  }

  function shuffle(list) {
    var copy = list.slice();
    for (var i = copy.length - 1; i > 0; i--) {
      var j = Math.floor(Math.random() * (i + 1));
      var tmp = copy[i];
      copy[i] = copy[j];
      copy[j] = tmp;
    }
    return copy;
  }

  Baller.audit = function () {
    return TEMPLATES.map(function (fn) {
      var scene = fn();
      var graded = Baller.gradeChoices(scene.state, scene.options);
      return scene.id + " n=" + graded.rows.length + " best=" + graded.bestId + " :: " + graded.rows.map(function (r) {
        return r.grade + " " + r.ev.toFixed(2) + " " + r.id;
      }).join(" | ");
    });
  };

  Baller.makeSession = function (n) {
    var bag = shuffle(TEMPLATES);
    var out = [];
    for (var i = 0; i < n; i++) {
      var scene = bag[i % bag.length]();
      if (Math.random() < 0.5) scene = mirror(scene);
      if (Baller.EN && Baller.EN[scene.id]) {
        var en = Baller.EN[scene.id];
        scene.title = en.title;
        scene.prompt = en.prompt;
        scene.lesson = en.lesson;
        scene.caption = en.caption;
      }
      scene.clock = scene.state.clock;
      out.push(scene);
    }
    return out;
  };
})();
