const MAX_ROWS = 6;
let answer = "";
let currentRow = 0;
let activeCol = 0;
let guessDigits = ["", "", "", ""];
let isGameOver = false;

const rows = Array.from(document.querySelectorAll(".wordle-row"));
const outsideContainer = document.getElementById("outsideContainer");
const submitBtn = document.getElementById("submitBtn");
const restartBtn = document.getElementById("restartBtn");
const messageEl = document.getElementById("message");

window.onload = initGame;

function initGame() {
  answer = generateAnswer();
  currentRow = 0;
  activeCol = 0;
  guessDigits = ["", "", "", ""];
  isGameOver = false;

  outsideContainer.classList.remove("win-anim");
  submitBtn.disabled = false;
  restartBtn.innerText = "重新開始";
  messageEl.classList.remove("lose");
  messageEl.innerText = "遊戲開始！共有 6 次機會。";

  // 重設所有靜態六行方格
  rows.forEach((row, rIdx) => {
    row.classList.remove("submitted", "ans-box");
    row.classList.toggle("current", rIdx === 0);

    const resultBox = row.querySelector(".row-result");
    if (resultBox) {
      resultBox.innerHTML = "";
    }

    const tiles = row.querySelectorAll(".tile");
    tiles.forEach((tile, cIdx) => {
      tile.textContent = "";
      tile.className = "tile";
      if (rIdx === 0 && cIdx === 0) {
        tile.classList.add("active");
      }
    });
  });

  console.log("答案是（除錯用）：", answer);
}

function generateAnswer() {
  const digits = ["0", "1", "2", "3", "4", "5", "6", "7", "8", "9"];
  let result = "";
  for (let i = 0; i < 4; i++) {
    const randomIndex = Math.floor(Math.random() * digits.length);
    result += digits[randomIndex];
    digits.splice(randomIndex, 1);
  }
  return result;
}

function renderCurrentRow() {
  if (isGameOver || currentRow >= MAX_ROWS) return;
  const tiles = rows[currentRow].querySelectorAll(".tile");
  tiles.forEach((tile, idx) => {
    tile.textContent = guessDigits[idx];
    tile.classList.toggle("filled", guessDigits[idx] !== "");
    tile.classList.toggle("active", idx === activeCol);
  });
}

// 點擊當前行的格子可切換焦點
rows.forEach((row, rIdx) => {
  const tiles = row.querySelectorAll(".tile");
  tiles.forEach((tile, cIdx) => {
  tile.addEventListener("click", () => {
    if (isGameOver || rIdx !== currentRow) return;
    activeCol = cIdx;
    renderCurrentRow();
    });
  });
});

// 全域鍵盤監聽
document.addEventListener("keydown", function (event) {
  if (event.ctrlKey || event.metaKey || event.altKey) return;
  if (isGameOver) return;

  if (/^[0-9]$/.test(event.key)) {
    event.preventDefault();
    guessDigits[activeCol] = event.key;
    if (activeCol < 3) {
      activeCol++;
    }
    renderCurrentRow();
  } else if (event.key === "Backspace") {
    event.preventDefault();
    if (guessDigits[activeCol] !== "") {
      guessDigits[activeCol] = "";
    } else if (activeCol > 0) {
        activeCol--;
        guessDigits[activeCol] = "";
    }
    renderCurrentRow();
  } else if (event.key === "ArrowLeft") {
    event.preventDefault();
    if (activeCol > 0) {
      activeCol--;
      renderCurrentRow();
    }
  } else if (event.key === "ArrowRight") {
    event.preventDefault();
    if (activeCol < 3) {
      activeCol++;
      renderCurrentRow();
    }
  } else if (event.key === "Enter") {
    event.preventDefault();
    submitBtn.click();
  }
});

function buildResultHTML(a, b) {
  let html = "";
  if (b > 0) html += `<span class="square yellowSQ">${b}</span>`;
  if (a > 0) html += `<span class="square greenSQ">${a}</span>`;
  if (a === 0 && b === 0) html += `<span class="square">0</span>`;
  return html;
}

submitBtn.onclick = function () {
  if (isGameOver) return;

  const input = guessDigits.join("");

  if (input.length !== 4 || !/^\d{4}$/.test(input)) {
    alert("請輸入恰好 4 位數字！");
    return;
  }

  if (new Set(input).size !== 4) {
    alert("請輸入 4 位「不重複」的數字！");
    return;
  }

  // 判定每格狀態並上色
  const currentRowEl = rows[currentRow];
  const tiles = currentRowEl.querySelectorAll(".tile");

  for (let i = 0; i < 4; i++) {
    tiles[i].classList.remove("active", "filled");
  }

  let a = 0, b = 0;
  for (let i = 0; i < 4; i++) {
    if (input[i] === answer[i]) a++;
    else if (answer.includes(input[i])) b++;
  }

  currentRowEl.classList.remove("current");
  currentRowEl.classList.add("submitted");
  currentRowEl.querySelector(".row-result").innerHTML = buildResultHTML(a, b);

  const usedAttempts = currentRow + 1;

  if (a === 4) {
    isGameOver = true;
    const winTiles = currentRowEl.querySelectorAll(".tile");
    winTiles.forEach((tile, idx) => {
      setTimeout(() => {
        tile.classList.add("win-bounce");
      }, idx * 110);
    });

    messageEl.innerText = `恭喜答對！你在第 ${usedAttempts} 次成功破關！`;
    outsideContainer.classList.add("win-anim");
    submitBtn.disabled = true;
    restartBtn.innerText = "再來一局！";
    return;
  }

  currentRow++;

  if (currentRow >= MAX_ROWS) {
    isGameOver = true;
    messageEl.classList.add("lose");
    messageEl.innerText = `挑戰失敗！正確答案是 ${answer}`;
    submitBtn.disabled = true;
    restartBtn.innerText = "再試一次";
    return;
  }

  // 推進到下一行並清空輸入狀態
  guessDigits = ["", "", "", ""];
  activeCol = 0;
  rows[currentRow].classList.add("current");
  renderCurrentRow();
  messageEl.innerText = `剩餘 ${MAX_ROWS - currentRow} 次機會`;
};
restartBtn.onclick = initGame;