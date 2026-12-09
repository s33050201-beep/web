let answer = "";
let attempts = 0;
let guessDigits = ["", "", ""];
let activeIndex = 0;

const tiles = Array.from(document.querySelectorAll(".tile"));
const outsideContainer = document.querySelector(".outside-container");
const submitBtn = document.getElementById("submitBtn");

// 頁面載入後自動初始化遊戲
window.onload = initGame;

function initGame() {
  answer = generateAnswer();
  attempts = 0;
  document.getElementById("historyList").innerHTML = "";
  document.getElementById("message").innerText = "遊戲開始！請猜一個 3 位數字。";
  outsideContainer.classList.remove("win-anim");
  clearTiles(0);
  console.log("答案是（除錯用）：", answer);
  document.getElementById("restartBtn").innerText = "重新開始";

  submitBtn.disabled = false;
}

// 清空三格數字並重設游標位置
function clearTiles(targetIndex = 0) {
  guessDigits = ["", "", ""];
  activeIndex = targetIndex;
      renderTiles();
}

// 渲染格子內容與狀態
function renderTiles() {
  tiles.forEach((tile, idx) => {
    tile.textContent = guessDigits[idx];
    tile.classList.toggle("filled", guessDigits[idx] !== "");
    tile.classList.toggle("active", idx === activeIndex);
  });
}

// 點擊格子可手動切換目前游標位置
tiles.forEach((tile, idx) => {
  tile.addEventListener("click", () => {
    activeIndex = idx;
    renderTiles();
  });
});

// 全域鍵盤監聽（Wordle 風格）
document.addEventListener("keydown", function (event) {
  // 忽略組合鍵（如 Ctrl+R、Cmd+C）
  if (event.ctrlKey || event.metaKey || event.altKey) return;

  if (/^[0-9]$/.test(event.key)) {
    event.preventDefault();
    guessDigits[activeIndex] = event.key;
    if (activeIndex < 2) {
      activeIndex++;
    }
    renderTiles();
  } else if (event.key === "Backspace") {
      event.preventDefault();
    if (guessDigits[activeIndex] !== "") {
    guessDigits[activeIndex] = "";
    } else if (activeIndex > 0) {
      activeIndex--;
      guessDigits[activeIndex] = "";
    }
    renderTiles();
  } else if (event.key === "ArrowLeft") {
    event.preventDefault();
    if (activeIndex > 0) {
      activeIndex--;
      renderTiles();
    }
  } else if (event.key === "ArrowRight") {
    event.preventDefault();
    if (activeIndex < 2) {
      activeIndex++;
      renderTiles();
    }
  } else if (event.key === "Enter") {
    event.preventDefault();
    document.getElementById("submitBtn").click();
  }
});

// 生成 3 個不重複的數字
function generateAnswer() {
  let digits = ["0","1","2","3","4","5","6","7","8","9"];
  let result = "";
  for (let i = 0; i < 3; i++) {
    let randomIndex = Math.floor(Math.random() * digits.length);
    result += digits[randomIndex];
    digits.splice(randomIndex, 1); // 拿掉已選過的數字
  }
  return result;
}

// 點擊「送出」按鈕的事件處理
document.getElementById("submitBtn").onclick = function() {
  let input = guessDigits.join("");

  // 1. 輸入驗證：是否為 3 位數字
  //(!/^\d{3}$.test(input))
  //¥µ/V4: ?
  //4®!: ?
  if (input.length !== 3 || isNaN(input)) {
    alert("請輸入恰好 3 位數字！");
    return;
  }

  // 檢查是否有重複數字
  if (new Set(input).size !== 3) {
    alert("請輸入 3 位「不重複」的數字！");
    return;
  }

  attempts++;

  // 2. 判定 A 和 B
  let a = 0;  //right
  let b = 0;  //exist but wrong space

  for (let i = 0; i < 3; i++) {
    if (input[i] === answer[i]) {
      a++;
    } else if (answer.includes(input[i])) {
      b++;
    }
  }

  // 3. 顯示結果與加入歷史紀錄
  let isWin = false;

  // 4. result
  if (a === 3) {    //right
    document.getElementById("message").innerText = `恭喜答對！你一共猜了 ${attempts} 次！`;
    isWin = true;
    document.querySelector(".outside-container").classList.add("win-anim");

    document.getElementById("restartBtn").innerText = "再來一局！";
    document.getElementById("submitBtn").disabled = true;
  } else {          //wrong
    document.getElementById("message").innerHTML = `<span>最新結果：</span>`;

    /*Visualization a and b*/
    if(b > 0) {
      document.getElementById("message").innerHTML += `<span class="square yellowSQ"> ${b} </span>`;
    }
    if(a > 0) {
      document.getElementById("message").innerHTML += `<span class="square greenSQ"> ${a} </span>`;
    }
    if(a === 0 && b === 0) {
      document.getElementById("message").innerHTML += `<span class="square"> 0 </span>`;
    }

    document.getElementById("message").innerHTML += `<span>（第 ${attempts} 次）</span>`;
    isWin = false;
  }

  addHistory(input, a, b, isWin);

  //clean value
  clearTiles(0);
};

// records in list
function addHistory(guess, A, B, bool) {
  let ul = document.getElementById("historyList");
  let li = document.createElement("li");

  if(bool){li.classList.add("sp-li");}

  let squaresHTML = "";
  if (B > 0) squaresHTML += `<span class="square yellowSQ"> ${B} </span>`;
  if (A > 0) squaresHTML += `<span class="square greenSQ"> ${A} </span>`;
  if (A === 0 && B === 0) squaresHTML += `<span class="square"> 0 </span>`;

  li.innerHTML = `<span>第 ${attempts} 次:<strong> ${guess}</strong></span><span class="box-square">${squaresHTML}</span>`;
  
  ul.prepend(li); // 最新紀錄在最上面
}

// 重新開始
document.getElementById("restartBtn").onclick = initGame;