var Baller = Baller || {};

// Competitive SF, off-ball. Rates are decision inputs, not a promise about game stats.
Baller.PLAYER = {
  role: "SF",
  hand: "right",
  heightCm: 175,
  weightKg: 74,
  level: "competitive",
  usage: "offball",
  make: {
    corner3: 0.40,
    wing3: 0.37,
    top3: 0.34,
    threeLight: 0.30,
    threeHeavy: 0.16,
    threeOffDribble: 0.27,
    layupOpen: 0.62,
    layupOne: 0.40,
    layupTwo: 0.20,
    floaterOpen: 0.38,
    floaterContest: 0.26,
    midOpen: 0.40,
    midContest: 0.28,
    postSmaller: 0.42,
    postBigger: 0.28,
    ft: 0.70
  },
  teammate: {
    corner3: 0.36,
    wing3: 0.34,
    layup: 0.64
  },
  tov: {
    now: 0.04,
    hold: 0.34,
    dribbleClean: 0.08,
    dribbleTraffic: 0.26,
    swing: 0.05,
    kick: 0.07,
    skipClean: 0.08,
    skipTraffic: 0.16,
    postHold: 0.30,
    fake: 0.12
  }
};
