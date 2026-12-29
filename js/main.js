import { Game } from "./game.js";

const canvas = document.getElementById("gameCanvas");
const ui = {
  scoreEl: document.getElementById("score"),
  fpsEl: document.getElementById("fps"),
  overlay: document.getElementById("overlay"),
  restartBtn: document.getElementById("restart-btn"),
};

const game = new Game(canvas, ui);

window.addEventListener("resize", () => {
  game.resize();
});

game.start();
