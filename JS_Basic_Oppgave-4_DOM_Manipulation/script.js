const board = document.querySelector("#board");
const difficultySelect = document.querySelector("#difficulty");
const triesDisplay = document.querySelector("#tries");
const statusDisplay = document.querySelector("#status");
const restartButton = document.querySelector("#restart")

const difficulties = {
  easy: { pairs: 6, tries: 10, columns: 3 },
  medium: { pairs: 8, tries: 12, columns: 4 },
  hard: { pairs: 12, tries: 15, columns: 4 },
};

const emojis = [
  "🐸",
  "🦊",
  "🐼",
  "🐙",
  "🦉",
  "🐝",
  "🍄",
  "🌵",
  "🚀",
  "🎈",
  "🎸",
  "⚽",
];

let cards = [];
let flipped = [];
let locked = false;
let tries = 0;
let gameOver = false;
let mismatchTimeout = null

function startGame() {
  const level = difficultySelect.value;
  const config = difficulties[level];
  const chosen = emojis.slice(0, config.pairs);
  const deck = shuffle([...chosen, ...chosen]);

if (mismatchTimeout !== null) {
  clearTimeout(mismatchTimeout)
  mismatchTimeout = null
}

  cards = deck.map((value) => ({ value, flipped: false, matched: false }));

  board.style.gridTemplateColumns = "repeat(" + config.columns + ", 1fr)";

  tries = config.tries;
  triesDisplay.textContent = tries;
  flipped = [];
  locked = false;
  statusDisplay.textContent = "";
  gameOver = false;

  render();
}

function render() {
  board.innerHTML = "";
  cards.forEach(function (card, index) {
    const button = document.createElement("button");
    button.type = "button";
    button.classList.add("card");
    button.dataset.index = index;
    button.textContent = card.flipped || card.matched ? card.value : "";
    board.append(button);
    button.addEventListener("click", () => flipCard(index));
  });
}

function flipCard(index) {
  if (gameOver) {
    return;
  }
  const card = cards[index];
  if (card.flipped || card.matched) {
    return;
  }
  if (flipped.length >= 2) {
    return;
  }
  if (locked) {
    return;
  }
  card.flipped = true;
  flipped.push(index);
  render();

  if (flipped.length === 2) {
    compareCards();
  }
}

function compareCards() {
  const first = cards[flipped[0]];
  const second = cards[flipped[1]];

  if (first.value === second.value) {
    first.matched = true;
    second.matched = true;
    flipped = [];
    render();
    statusDisplay.textContent = "Matched!";

    if (cards.every((card) => card.matched)) {
      gameOver = true;
      statusDisplay.textContent = "You Won!";
    }
  } else {
    tries--;
    triesDisplay.textContent = tries;
    locked = true;
    statusDisplay.textContent = "Not Matched";

    if (tries === 0) {
      gameOver = true;
    }

    mismatchTimeout = setTimeout(() => {
      mismatchTimeout = null
      
      first.flipped = false;
      second.flipped = false;
      flipped = [];
      locked = false;
      render();

      if (tries === 0) {
        statusDisplay.textContent = "Game Over!";
      }
    }, 800);
  }
}

function shuffle(array) {
  const copy = [...array];
  for (let i = copy.length - 1; i > 0; i--) {
    const random = Math.floor(Math.random() * (i + 1));
    const current = copy[i];
    copy[i] = copy[random];
    copy[random] = current;
  }
  return copy;
}

restartButton.addEventListener("click", startGame)
difficultySelect.addEventListener("change", startGame);

startGame();
