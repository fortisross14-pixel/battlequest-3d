/**
 * Real-time rule constants (BattleQuest 3D). The turn-based numbers in core/config.ts still
 * set every combat modifier; these say how a "turn" maps onto seconds of real time.
 */
export const RT = {
  /** Simulation step, in seconds (the sim always runs at this fixed step). */
  dt: 0.1,
  /** Seconds of real-time fighting worth one turn of the turn-based rules. */
  turnSeconds: 12,
  /** Seconds of clock per turn of a battle's turn limit (and for "win by turn N"). */
  clockTurnSeconds: 30,
  /** Seconds per turn of a general skill's cooldown or duration. */
  skillTurnSeconds: 20,
  movement: {
    /** Movement points per cell (orthogonal cost in the turn-based rules). */
    mpPerCell: 2,
    /** Real-time units move this much faster than one turn's worth of MP per turnSeconds. */
    speedScale: 1.0,
    runMultiplier: 1.55,
    /** Backwards steps keep the facing and go at this fraction of the walk. */
    backwardsMultiplier: 0.5,
    /** Short moves into the rear arc are walked backwards, up to this distance in cells. */
    backwardsMaxCells: 1.6,
    uphillMultiplier: 0.75,
    routMultiplier: 1.25,
    fragmentedMultiplier: 0.85,
    /** Degrees per second. */
    turnRate: { light: 220, infantry: 110, cavalry: 140, chariot: 120, elephant: 70, artillery: 40, frontOnly: 55 },
    /** A move starts going forward once the heading is within this many degrees of the path. */
    walkWhileTurningDeg: 55,
    arriveCells: 0.12,
    /** Speed on each terrain by body type (1 = open ground; 0 = cannot enter). Rivers: never. */
    terrainSpeed: {
      infantry: { open: 1, rough: 0.7, forest: 0.55, ford: 0.45, bridge: 0.9, river: 0, marsh: 0.45, village: 0.75, fieldworks: 0.6 },
      cavalry: { open: 1, rough: 0.6, forest: 0.35, ford: 0.5, bridge: 0.8, river: 0, marsh: 0.3, village: 0.55, fieldworks: 0.35 },
      chariot: { open: 1, rough: 0.45, forest: 0.3, ford: 0.35, bridge: 0.8, river: 0, marsh: 0.2, village: 0.4, fieldworks: 0.25 },
      elephant: { open: 1, rough: 0.75, forest: 0.5, ford: 0.55, bridge: 0.7, river: 0, marsh: 0.35, village: 0.5, fieldworks: 0.4 },
      artillery: { open: 1, rough: 0.5, forest: 0.25, ford: 0.3, bridge: 0.8, river: 0, marsh: 0.2, village: 0.6, fieldworks: 0.4 },
    },
    /** On a road (outside fords and bridges), whatever the ground beside it. */
    roadSpeed: { infantry: 1.15, cavalry: 1.25, chariot: 1.5, elephant: 1.1, artillery: 1.4 },
    /** Light foot and RoughTerrainOK troops move through rough ground and woods at least this fast. */
    lightRoughSpeed: 0.9,
    /** RoughTerrainBad troops (heavy horse) lose this much more in rough ground and woods. */
    roughTerrainBadSpeed: 0.8,
  },
  contact: {
    /** Centre distance (cells) at which enemy units meet in melee. */
    meleeCells: 0.82,
    /** Friendly units are pushed apart below this distance. */
    spacingCells: 0.78,
    /** Enemy units are never closer than this. */
    minEnemyCells: 0.72,
    /** A unit that ran at least this far in a straight line before contact charges. */
    chargeRunUpCells: 1.2,
    /** Run-up (cells) that counts as the turn-based "2 squares" for the Charge tag. */
    fullGallopCells: 2.2,
    /** Seconds before the same pair can charge each other again after breaking off. */
    rechargeSeconds: 4,
    pushBackCells: 0.45,
    hitAndRunBackCells: 1.3,
    evadeCells: 2.2,
    evadeCooldown: 5,
    /** A general with enemy troops this close (cells) when its army breaks is captured. */
    captureCells: 2.5,
  },
  combat: {
    /** Melee damage per second = expected damage per melee phase × this (two phases a turn). */
    meleePerSecond: 1 / 34,
    /** Charge impacts deal this share of a turn-based impact (the melee that follows does the rest). */
    impactScale: 0.4,
    /** Seconds between volleys (a turn-based shot is two volleys). */
    volleySeconds: 7,
    volleyDamage: 0.14,
    /** A NoMoveAndShoot unit must stand still this long before it can shoot. */
    settleSeconds: 1.2,
    /** Degrees either side of the facing a shooter can hit. */
    shootArcDeg: 70,
    /** Pila (OneShot) are thrown when a charge is this close (cells). */
    pilaCells: 1.6,
    /** Arc limits (degrees from the facing) for front / flank; beyond is rear. */
    frontArcDeg: 60,
    flankArcDeg: 125,
    /** Engaged units turn towards an opponent on their flank this slowly (deg/s). */
    engagedTurnRate: 25,
    /** Bonus multiplier on damage to routed units in contact. */
    vsRouted: 1.6,
    projectileSpeed: { arrow: 9, javelin: 7, bullet: 30, ball: 14 },
    /** Bounce (round shot): reaches a unit this far behind the target, for this share. */
    bounceCells: 1.8,
    bounceDamage: 0.4,
  },
  morale: {
    /** Seconds of melee between cohesion tests (one per turn-based melee phase). */
    testSeconds: 14,
    rallySeconds: 15,
    /** No enemy closer than this (cells) for a rally. */
    rallyClearCells: 2,
    /** Friends within this distance test when a unit routs. */
    neighbourCells: 1.6,
    /** Seconds a Pursue unit chases a router. */
    pursueSeconds: 4,
  },
  ai: {
    thinkSeconds: 1,
  },
  /** Seconds a holdFast skill lasts. */
  holdFastSeconds: 20,
  chargeAgainSpeed: 1.4,
} as const;

export const DEG = Math.PI / 180;
