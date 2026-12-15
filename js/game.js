// ---------- Game state ----------
const WIN_LINES = [
  [0, 1, 2], [3, 4, 5], [6, 7, 8], // rows
  [0, 3, 6], [1, 4, 7], [2, 5, 8], // columns
  [0, 4, 8], [2, 4, 6]             // diagonals
];

const boardEl = document.getElementById("board");
const statusEl = document.getElementById("status");
const modeEl = document.getElementById("mode");
const newRoundBtn = document.getElementById("new-round");
const resetScoresBtn = document.getElementById("reset-scores");

let board = [];
let currentPlayer = "X";
let gameActive = true;
let locked = false; // true while the computer is "thinking"
let scores = loadScores();

// ---------- Saved scores ----------
function loadScores() {
  try {
    const saved = JSON.parse(localStorage.getItem("tttScores"));
    if (saved) return saved;
  } catch (error) {
    console.warn("Could not load scores", error);
  }
  return { X: 0, O: 0, draw: 0 };
}

function saveScores() {
  try {
    localStorage.setItem("tttScores", JSON.stringify(scores));
  } catch (error) {
    console.warn("Could not save scores", error);
  }
}

function updateScoreboard() {
  document.getElementById("score-x").textContent = scores.X;
  document.getElementById("score-o").textContent = scores.O;
  document.getElementById("score-draw").textContent = scores.draw;
}

// ---------- Board setup ----------
function createBoard() {
  boardEl.innerHTML = "";
  for (let i = 0; i < 9; i++) {
    const cell = document.createElement("button");
    cell.className = "cell";
    cell.dataset.index = i;
    cell.setAttribute("aria-label", "Square " + (i + 1));
    cell.addEventListener("click", () => handleCellClick(i));
    boardEl.appendChild(cell);
  }
}

function startRound() {
  board = Array(9).fill("");
  currentPlayer = "X";
  gameActive = true;
  locked = false;
  createBoard();
  updateStatus();
}

function updateStatus() {
  if (modeEl.value === "computer") {
    statusEl.textContent = currentPlayer === "X" ? "Your turn (X)" : "Computer is thinking...";
  } else {
    statusEl.textContent = "Player " + currentPlayer + "'s turn";
  }
}

// ---------- Playing a move ----------
function handleCellClick(index) {
  if (!gameActive || locked || board[index] !== "") return;

  placeMark(index);

  const computerTurn = modeEl.value === "computer" && currentPlayer === "O" && gameActive;
  if (computerTurn) {
    locked = true;
    setTimeout(() => {
      placeMark(getComputerMove());
      locked = false;
    }, 500);
  }
}

function placeMark(index) {
  board[index] = currentPlayer;

  const cell = boardEl.children[index];
  cell.textContent = currentPlayer;
  cell.classList.add(currentPlayer.toLowerCase(), "pop");
  cell.disabled = true;

  const winLine = findWinningLine();
  if (winLine) {
    endRound(currentPlayer, winLine);
  } else if (board.every((square) => square !== "")) {
    endRound("draw");
  } else {
    currentPlayer = currentPlayer === "X" ? "O" : "X";
    updateStatus();
  }
}

function findWinningLine() {
  return WIN_LINES.find(([a, b, c]) =>
    board[a] !== "" && board[a] === board[b] && board[a] === board[c]
  );
}

function endRound(result, winLine) {
  gameActive = false;

  if (result === "draw") {
    statusEl.textContent = "It's a draw!";
  } else {
    statusEl.textContent = "Player " + result + " wins!";
    winLine.forEach((i) => boardEl.children[i].classList.add("win"));
  }

  scores[result]++;
  saveScores();
  updateScoreboard();

  Array.from(boardEl.children).forEach((cell) => (cell.disabled = true));
}

// ---------- Computer player ----------
function findMoveFor(player) {
  for (const [a, b, c] of WIN_LINES) {
    const line = [board[a], board[b], board[c]];
    if (line.filter((v) => v === player).length === 2 && line.includes("")) {
      return [a, b, c][line.indexOf("")];
    }
  }
  return -1;
}

function getComputerMove() {
  let move = findMoveFor("O");          // 1. win if possible
  if (move === -1) move = findMoveFor("X"); // 2. block the player
  if (move === -1 && board[4] === "") move = 4; // 3. take the center

  if (move === -1) {                    // 4. otherwise pick a random empty square
    const empty = board.map((v, i) => (v === "" ? i : -1)).filter((i) => i !== -1);
    move = empty[Math.floor(Math.random() * empty.length)];
  }
  return move;
}

// ---------- Event listeners ----------
newRoundBtn.addEventListener("click", startRound);
modeEl.addEventListener("change", startRound);

resetScoresBtn.addEventListener("click", () => {
  scores = { X: 0, O: 0, draw: 0 };
  saveScores();
  updateScoreboard();
  startRound();
});

// ---------- Start ----------
updateScoreboard();
startRound();
