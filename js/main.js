import { Game } from "./game.js";

const canvas = document.getElementById("gameCanvas");
const ui = {
  hud: document.getElementById("hud"),
  northEl: document.getElementById("north-flow"),
  southEl: document.getElementById("south-flow"),
  targetEl: document.getElementById("target-flow"),
  supplyDown: document.getElementById("supply-down"),
  supplyUp: document.getElementById("supply-up"),
  supplyVal: document.getElementById("supply-val"),
  levelLabel: document.getElementById("level-label"),
  scoreEl: document.getElementById("score"),
  timerEl: document.getElementById("timer"),
  fpsEl: document.getElementById("fps"),
  hudPauseBtn: document.getElementById("hud-pause-btn"),

  stabilityWrap: document.getElementById("stability-wrap"),
  stabilityLabel: document.getElementById("stability-label"),
  stabilityFill: document.getElementById("stability-fill"),
  chordWrap: document.getElementById("chord-wrap"),
  chordLabel: document.getElementById("chord-label"),
  gateStatusPill: document.getElementById("gate-status-pill"),
  chordNotes: document.getElementById("chord-notes"),
  chordFeedback: document.getElementById("chord-feedback"),
  meterNorthCard: document.getElementById("meter-north-card"),
  meterNorthVal: document.getElementById("meter-north-val"),
  meterNorthFill: document.getElementById("meter-north-fill"),
  meterSouthCard: document.getElementById("meter-south-card"),
  meterSouthVal: document.getElementById("meter-south-val"),
  meterSouthFill: document.getElementById("meter-south-fill"),
  safetyAlert: document.getElementById("safety-alert"),
  controlsHint: document.getElementById("controls-hint"),

  screenMenu: document.getElementById("screen-menu"),
  screenControls: document.getElementById("screen-controls"),
  screenPause: document.getElementById("screen-pause"),
  screenWin: document.getElementById("screen-win"),
  screenLose: document.getElementById("screen-lose"),

  btnPlay: document.getElementById("btn-play"),
  btnHard: document.getElementById("btn-hard"),
  btnTutorial: document.getElementById("btn-tutorial"),
  btnControls: document.getElementById("btn-controls"),
  guideBanner: document.getElementById("guide-banner"),
  btnControlsBack: document.getElementById("btn-controls-back"),

  btnResume: document.getElementById("btn-resume"),
  btnPauseRestart: document.getElementById("btn-pause-restart"),
  btnPauseControls: document.getElementById("btn-pause-controls"),
  btnPauseMenu: document.getElementById("btn-pause-menu"),

  winStats: document.getElementById("win-stats"),
  btnWinAgain: document.getElementById("btn-win-again"),
  btnWinMenu: document.getElementById("btn-win-menu"),

  loseStats: document.getElementById("lose-stats"),
  btnLoseAgain: document.getElementById("btn-lose-again"),
  btnLoseMenu: document.getElementById("btn-lose-menu"),
};

const game = new Game(canvas, ui);

window.addEventListener("resize", () => {
  game.resize();
});

game.start();
