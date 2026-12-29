import { Game } from "./game.js";

const canvas = document.getElementById("gameCanvas");
const ui = {
  northEl: document.getElementById("north-flow"),
  southEl: document.getElementById("south-flow"),
  fpsEl: document.getElementById("fps"),
  overlay: document.getElementById("overlay"),
  restartBtn: document.getElementById("restart-btn"),
};

const game = new Game(canvas, ui);

window.addEventListener("resize", () => {
  game.resize();
});

game.start();
