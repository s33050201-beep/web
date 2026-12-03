let answer = "";
let attempts = 0;

// 頁面載入後自動初始化遊戲
window.onload = initGame;

function initGame() {
  answer = generateAnswer();
  attempts = 0;
  document.getElementById("historyList").innerHTML = "";
  document.getElementById("message").innerText = "遊戲開始！請猜一個 3 位數字。";
  document.getElementById("userGuess").value = "";
  console.log("答案是（除錯用）：", answer);

  document.querySelector(".outside-container").classList.remove("win-anim");
}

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
  let input = document.getElementById("userGuess").value;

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
  let resultText = `${a}A${b}B`;
  let isWin = false;

  // 4. result
  if (a === 3) {    //right
    document.getElementById("message").innerText = `恭喜答對！你一共猜了 ${attempts} 次！`;
    isWin = true;
    document.querySelector(".outside-container").classList.add("win-anim");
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
  document.getElementById("userGuess").value = "";
};

// records in list
function addHistory(guess, A, B, bool) {
  let ul = document.getElementById("historyList");
  let li = document.createElement("li");

  if(bool){li.classList.add("sp-li");}

  li.innerHTML = `<span>第 ${attempts} 次:<strong> ${guess}</strong></span>`;
  if(B > 0) {
    li.innerHTML += `<span class="square yellowSQ"> ${B} </span>`;
    }
  if(A > 0) {
    li.innerHTML += `<span class="square greenSQ"> ${A} </span>`;
  }
  if(A === 0 && B === 0) {
    li.innerHTML += `<span class="square"> 0 </span>`;
  }
  
  ul.prepend(li); // 最新紀錄在最上面
}

// 重新開始
document.getElementById("restartBtn").onclick = initGame;

//enter = press guess button
document.getElementById("userGuess").addEventListener("keydown", function (event) {
  if (event.key === "Enter") {
    event.preventDefault();
    document.getElementById("submitBtn").click();
  }
});