/* =====================================================
   main.js - all JavaScript for the site
   Each feature runs only if its elements exist on the page
   ===================================================== */

/* ---------- 1. Mobile menu (all pages) ---------- */
function initMenu() {
  const menuToggle = document.getElementById("menu-toggle");
  const navLinks = document.getElementById("nav-links");
  if (!menuToggle || !navLinks) return;

  menuToggle.addEventListener("click", () => {
    navLinks.classList.toggle("open");
  });
}

/* ---------- 2. Print button (resume page) ---------- */
function initPrintButton() {
  const printBtn = document.getElementById("print-btn");
  if (!printBtn) return;

  printBtn.addEventListener("click", () => window.print());
}

/* ---------- 3. Tic-tac-toe game (hobby page) ---------- */
function initGame() {
  const boardEl = document.getElementById("board");
  if (!boardEl) return;

  const WIN_LINES = [
    [0, 1, 2], [3, 4, 5], [6, 7, 8], // rows
    [0, 3, 6], [1, 4, 7], [2, 5, 8], // columns
    [0, 4, 8], [2, 4, 6]             // diagonals
  ];

  const statusEl = document.getElementById("status");
  const modeEl = document.getElementById("mode");
  const newRoundBtn = document.getElementById("new-round");
  const resetScoresBtn = document.getElementById("reset-scores");

  let board = [];
  let currentPlayer = "X";
  let gameActive = true;
  let locked = false; // true while the computer is "thinking"
  let scores = loadScores();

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
    let move = findMoveFor("O");                  // 1. win if possible
    if (move === -1) move = findMoveFor("X");     // 2. block the player
    if (move === -1 && board[4] === "") move = 4; // 3. take the center

    if (move === -1) {                            // 4. random empty square
      const empty = board.map((v, i) => (v === "" ? i : -1)).filter((i) => i !== -1);
      move = empty[Math.floor(Math.random() * empty.length)];
    }
    return move;
  }

  newRoundBtn.addEventListener("click", startRound);
  modeEl.addEventListener("change", startRound);

  resetScoresBtn.addEventListener("click", () => {
    scores = { X: 0, O: 0, draw: 0 };
    saveScores();
    updateScoreboard();
    startRound();
  });

  updateScoreboard();
  startRound();
}

/* ---------- 4. HTML cheat sheet table (cheat sheet page) ---------- */
function initCheatSheet() {
  const bodyEl = document.getElementById("cheat-body");
  if (!bodyEl) return;

  const searchEl = document.getElementById("search");
  const categoryEl = document.getElementById("category");
  const countEl = document.getElementById("result-count");

  const entries = [
    { tag: "<!DOCTYPE html>", category: "Structure", desc: "Tells the browser this is an HTML5 document.", example: "<!DOCTYPE html>" },
    { tag: "<html>", category: "Structure", desc: "Root element. Set the language with lang.", example: '<html lang="en">...</html>' },
    { tag: "<head>", category: "Structure", desc: "Holds metadata, the title, and links to CSS.", example: "<head>\n  <title>My Page</title>\n</head>" },
    { tag: "<meta>", category: "Structure", desc: "Page settings such as charset and viewport (needed for responsive design).", example: '<meta name="viewport" content="width=device-width, initial-scale=1.0">' },
    { tag: "<link>", category: "Structure", desc: "Connects an external stylesheet.", example: '<link rel="stylesheet" href="css/style.css">' },
    { tag: "<script>", category: "Structure", desc: "Loads JavaScript. Put it at the end of body.", example: '<script src="js/main.js"></script>' },
    { tag: "<h1> to <h6>", category: "Text", desc: "Headings. Use one h1 per page.", example: "<h1>Main title</h1>\n<h2>Section</h2>" },
    { tag: "<p>", category: "Text", desc: "A paragraph of text.", example: "<p>Hello world</p>" },
    { tag: "<a>", category: "Text", desc: "A hyperlink to another page or site.", example: '<a href="resume.html">My Resume</a>' },
    { tag: "<span>", category: "Text", desc: "Inline container used for styling part of a line.", example: '<span class="highlight">important</span>' },
    { tag: "<img>", category: "Media", desc: "Shows an image. Always add alt text.", example: '<img src="photo.jpg" alt="Me at the beach">' },
    { tag: "<ul> and <li>", category: "Lists", desc: "Unordered (bullet) list with list items.", example: "<ul>\n  <li>One</li>\n  <li>Two</li>\n</ul>" },
    { tag: "<ol>", category: "Lists", desc: "Ordered (numbered) list.", example: "<ol>\n  <li>First</li>\n  <li>Second</li>\n</ol>" },
    { tag: "<table>", category: "Lists", desc: "Displays data in rows (tr), headers (th), and cells (td).", example: "<table>\n  <tr><th>Name</th></tr>\n  <tr><td>Sam</td></tr>\n</table>" },
    { tag: "<form>", category: "Forms", desc: "Wraps inputs so they can be submitted.", example: '<form action="/send" method="post">...</form>' },
    { tag: "<input>", category: "Forms", desc: "A form field. The type attribute changes its behavior.", example: '<input type="email" id="email" required>' },
    { tag: "<button>", category: "Forms", desc: "A clickable button.", example: '<button type="button" id="go">Click me</button>' },
    { tag: "<select>", category: "Forms", desc: "A dropdown menu with option items.", example: '<select>\n  <option value="a">A</option>\n</select>' },
    { tag: "<header> <main> <footer>", category: "Semantic", desc: "Semantic tags that describe page regions for readability and accessibility.", example: "<header>...</header>\n<main>...</main>\n<footer>...</footer>" },
    { tag: "<section> and <article>", category: "Semantic", desc: "Group related content into sections or standalone pieces.", example: "<section>\n  <h2>About</h2>\n</section>" },
    { tag: "<div>", category: "Semantic", desc: "Generic block container. Use it when no semantic tag fits.", example: '<div class="card">...</div>' }
  ];

  function fillCategories() {
    const categories = [...new Set(entries.map((entry) => entry.category))];
    categories.forEach((name) => {
      const option = document.createElement("option");
      option.value = name;
      option.textContent = name;
      categoryEl.appendChild(option);
    });
  }

  function makeCell(text) {
    const cell = document.createElement("td");
    cell.textContent = text;
    return cell;
  }

  function createRow(entry) {
    const row = document.createElement("tr");

    const exampleCell = document.createElement("td");
    const pre = document.createElement("pre");
    const code = document.createElement("code");
    code.textContent = entry.example;
    pre.appendChild(code);
    exampleCell.appendChild(pre);

    const copyCell = document.createElement("td");
    const copyBtn = document.createElement("button");
    copyBtn.className = "copy-btn";
    copyBtn.textContent = "Copy";
    copyBtn.addEventListener("click", () => copyExample(entry.example, copyBtn));
    copyCell.appendChild(copyBtn);

    row.append(makeCell(entry.tag), makeCell(entry.category), makeCell(entry.desc), exampleCell, copyCell);
    return row;
  }

  function copyExample(text, button) {
    navigator.clipboard.writeText(text).then(() => {
      button.textContent = "Copied!";
      setTimeout(() => (button.textContent = "Copy"), 1200);
    }).catch(() => {
      button.textContent = "Press Ctrl+C";
    });
  }

  function render() {
    const query = searchEl.value.trim().toLowerCase();
    const category = categoryEl.value;

    const matches = entries.filter((entry) => {
      const text = (entry.tag + " " + entry.desc).toLowerCase();
      return text.includes(query) && (category === "all" || entry.category === category);
    });

    bodyEl.innerHTML = "";
    matches.forEach((entry) => bodyEl.appendChild(createRow(entry)));
    countEl.textContent = "Showing " + matches.length + " of " + entries.length + " elements";
  }

  searchEl.addEventListener("input", render);
  categoryEl.addEventListener("change", render);

  fillCategories();
  render();
}
/* ---------- 5. Contact form (resume page) ---------- */
function initContactForm() {
  const form = document.getElementById("contact-form");
  if (!form) return;

  const statusEl = document.getElementById("form-status");
  const sendBtn = document.getElementById("send-btn");
  const messageEl = document.getElementById("message");
  const countEl = document.getElementById("char-count");
  const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

  function showError(fieldId, text) {
    const field = document.getElementById(fieldId);
    document.getElementById(fieldId + "-error").textContent = text;
    field.classList.toggle("invalid", text !== "");
  }

  function validateForm() {
    const name = form.elements["name"].value.trim();
    const email = form.elements["email"].value.trim();
    const message = form.elements["message"].value.trim();

    const nameOk = name.length >= 2;
    const emailOk = emailPattern.test(email);
    const messageOk = message.length >= 10;

    showError("name", nameOk ? "" : "Please enter your name.");
    showError("email", emailOk ? "" : "Please enter a valid email address.");
    showError("message", messageOk ? "" : "Please write at least 10 characters.");

    return nameOk && emailOk && messageOk;
  }

  function setStatus(text, type) {
    statusEl.textContent = text;
    statusEl.className = type;
  }

  async function sendMessage(event) {
    event.preventDefault();
    setStatus("", "");

    if (!validateForm()) return;

    if (form.action.includes("YOUR_FORM_ID")) {
      setStatus("The form is not connected yet. Please email me directly instead.", "fail");
      return;
    }

    sendBtn.disabled = true;
    sendBtn.textContent = "Sending...";

    try {
      const response = await fetch(form.action, {
        method: "POST",
        body: new FormData(form),
        headers: { Accept: "application/json" }
      });

      if (response.ok) {
        setStatus("Thank you! Your message was sent.", "success");
        form.reset();
        countEl.textContent = "0";
      } else {
        setStatus("Something went wrong. Please try again later.", "fail");
      }
    } catch (error) {
      setStatus("Network error. Please check your connection and try again.", "fail");
    } finally {
      sendBtn.disabled = false;
      sendBtn.textContent = "Send Message";
    }
  }

  messageEl.addEventListener("input", () => {
    countEl.textContent = messageEl.value.length;
  });

  form.addEventListener("submit", sendMessage);
}

/* ---------- 0. Loading screen (home page) ---------- */
function initSplash() {
  const bar = document.getElementById("splash-bar");
  if (!bar) return;

  const percentEl = document.getElementById("splash-percent");
  const textEl = document.getElementById("splash-text");
  const duration = 3000; // 3 seconds
  const startTime = Date.now();

  const timer = setInterval(() => {
    const percent = Math.min(100, Math.round(((Date.now() - startTime) / duration) * 100));
    bar.style.width = percent + "%";
    percentEl.textContent = percent + "%";

    if (percent >= 100) {
      clearInterval(timer);
      textEl.textContent = "Welcome!";
      window.location.replace("about.html");
    }
  }, 50);
}
/* ---------- Start everything ---------- */
initSplash();
initMenu();
initPrintButton();
initGame();
initCheatSheet();
initContactForm();

