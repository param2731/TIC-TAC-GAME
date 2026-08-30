/* =====================================================
   ULTIMATE TIC TAC TOE
   Part 1 - Initialization
===================================================== */

// =====================
// DOM ELEMENTS
// =====================

const board = document.getElementById("board");
const cells = document.querySelectorAll(".cell");

const statusText = document.getElementById("status");

const restartBtn = document.getElementById("restartBtn");
const newGameBtn = document.getElementById("newGameBtn");

const themeBtn = document.getElementById("themeBtn");
const soundBtn = document.getElementById("soundBtn");

const modeSelect = document.getElementById("mode");
const difficultySelect = document.getElementById("difficulty");

const scoreX = document.getElementById("scoreX");
const scoreO = document.getElementById("scoreO");
const drawScore = document.getElementById("drawScore");

const winLine = document.getElementById("winLine");
const confettiCanvas = document.getElementById("confetti");

// =====================
// GAME VARIABLES
// =====================

let gameBoard = [
    "", "", "",
    "", "", "",
    "", "", ""
];

let currentPlayer = "X";

let gameRunning = true;

let soundEnabled = true;

let againstAI = false;

let difficulty = "easy";

// =====================
// SCOREBOARD
// =====================

let scores = JSON.parse(localStorage.getItem("tttScores")) || {

    X:0,

    O:0,

    draw:0

};

// =====================
// WINNING COMBINATIONS
// =====================

const winningCombinations = [

    [0,1,2],
    [3,4,5],
    [6,7,8],

    [0,3,6],
    [1,4,7],
    [2,5,8],

    [0,4,8],
    [2,4,6]

];

// =====================
// AUDIO
// =====================

const AudioContextClass =
window.AudioContext ||
window.webkitAudioContext;

const audioCtx = new AudioContextClass();

function playTone(freq,time){

    if(!soundEnabled) return;

    if(audioCtx.state==="suspended"){
        audioCtx.resume();
    }

    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();

    osc.type = "sine";
    osc.frequency.value = freq;

    gain.gain.value = 0.18;

    osc.connect(gain);
    gain.connect(audioCtx.destination);

    osc.start();

    osc.stop(audioCtx.currentTime + time);

}

// Click Sound

function clickSound(){

    playTone(600,0.08);

}

// Win Sound

function winSound(){

    playTone(650,0.10);

    setTimeout(()=>playTone(850,0.10),120);

    setTimeout(()=>playTone(1050,0.20),240);

}

// Draw Sound

function drawSound(){

    playTone(260,0.15);

    setTimeout(()=>playTone(220,0.15),170);

}

// =====================
// SCORE FUNCTIONS
// =====================

function updateScoreboard(){

    scoreX.textContent = scores.X;

    scoreO.textContent = scores.O;

    drawScore.textContent = scores.draw;

}

function saveScores(){

    localStorage.setItem(

        "tttScores",

        JSON.stringify(scores)

    );

}

// =====================
// INITIALIZE GAME
// =====================

function init(){

    updateScoreboard();

    cells.forEach(cell=>{

        cell.addEventListener(

            "click",

            handleCellClick

        );

    });

    restartBtn.addEventListener(

        "click",

        restartGame

    );

    newGameBtn.addEventListener(

        "click",

        newGame

    );

    themeBtn.addEventListener(

        "click",

        toggleTheme

    );

    soundBtn.addEventListener(

        "click",

        toggleSound

    );

    modeSelect.addEventListener(

        "change",

        changeMode

    );

    difficultySelect.addEventListener(

        "change",

        changeDifficulty

    );

}

// Start

init();
/* =====================================================
   Part 2 - Theme, Settings & Game Controls
===================================================== */

// =====================
// THEME
// =====================

// Load saved theme
const savedTheme = localStorage.getItem("tttTheme");

if(savedTheme){

    document.body.className = savedTheme;

    if(savedTheme === "light"){

        themeBtn.innerHTML = "☀️ Light";

    }else{

        themeBtn.innerHTML = "🌙 Dark";

    }

}

function toggleTheme(){

    if(document.body.classList.contains("dark")){

        document.body.classList.remove("dark");

        document.body.classList.add("light");

        themeBtn.innerHTML = "☀️ Light";

        localStorage.setItem("tttTheme","light");

    }

    else{

        document.body.classList.remove("light");

        document.body.classList.add("dark");

        themeBtn.innerHTML = "🌙 Dark";

        localStorage.setItem("tttTheme","dark");

    }

}

// =====================
// SOUND
// =====================

function toggleSound(){

    soundEnabled = !soundEnabled;

    if(soundEnabled){

        soundBtn.innerHTML = "🔊 Sound";

        clickSound();

    }

    else{

        soundBtn.innerHTML = "🔇 Muted";

    }

}

// =====================
// GAME MODE
// =====================

function changeMode(){

    againstAI = modeSelect.value === "ai";

    restartGame();

}

// =====================
// DIFFICULTY
// =====================

function changeDifficulty(){

    difficulty = difficultySelect.value;

    restartGame();

}

// =====================
// RESET BOARD
// =====================

function clearBoard(){

    gameBoard = [

        "", "", "",
        "", "", "",
        "", "", ""

    ];

    cells.forEach(cell=>{

        cell.textContent = "";

        cell.classList.remove("x");
        cell.classList.remove("o");
        cell.classList.remove("win");
        cell.classList.remove("fade-in");

    });

    // Hide winning line
    winLine.classList.remove("animate-line");

    winLine.setAttribute("x1",0);
    winLine.setAttribute("y1",0);
    winLine.setAttribute("x2",0);
    winLine.setAttribute("y2",0);

    board.classList.remove("game-over");

}

// =====================
// RESTART GAME
// =====================

function restartGame(){

    clearBoard();

    currentPlayer = "X";

    gameRunning = true;

    statusText.innerHTML = "Player X's Turn";

}

// =====================
// NEW GAME
// =====================

function newGame(){

    restartGame();

    scores = {

        X:0,
        O:0,
        draw:0

    };

    saveScores();

    updateScoreboard();

}

// =====================
// PLAYER SWITCH
// =====================

function switchPlayer(){

    currentPlayer = currentPlayer === "X"
        ? "O"
        : "X";

    if(gameRunning){

        statusText.innerHTML =
            "Player " + currentPlayer + "'s Turn";

    }

}

// =====================
// PLACE SYMBOL
// =====================

function placeSymbol(index){

    gameBoard[index] = currentPlayer;

    cells[index].textContent = currentPlayer;

    cells[index].classList.add(

        currentPlayer.toLowerCase()

    );

    cells[index].classList.add("fade-in");

    clickSound();

}
/* =====================================================
   Part 3 - Game Logic & Winner Detection
===================================================== */

// =====================
// WINNING LINE POSITIONS
// =====================

const linePositions = {

    0:{x1:20,y1:55,x2:346,y2:55},
    1:{x1:20,y1:183,x2:346,y2:183},
    2:{x1:20,y1:311,x2:346,y2:311},

    3:{x1:55,y1:20,x2:55,y2:346},
    4:{x1:183,y1:20,x2:183,y2:346},
    5:{x1:311,y1:20,x2:311,y2:346},

    6:{x1:20,y1:20,x2:346,y2:346},
    7:{x1:346,y1:20,x2:20,y2:346}

};

// =====================
// HANDLE CELL CLICK
// =====================

function handleCellClick(e){

    if(!gameRunning) return;

    const index = Number(e.target.dataset.index);

    if(gameBoard[index] !== "") return;

    placeSymbol(index);

    if(checkWinner()) return;

    switchPlayer();

    // AI will be added in Part 5
    if(againstAI && currentPlayer==="O"){

        setTimeout(()=>{

            aiMove();

        },450);

    }

}

// =====================
// CHECK WINNER
// =====================

function checkWinner(){

    for(let i=0;i<winningCombinations.length;i++){

        const combo = winningCombinations[i];

        const a = combo[0];
        const b = combo[1];
        const c = combo[2];

        if(

            gameBoard[a]!=="" &&

            gameBoard[a]===gameBoard[b] &&

            gameBoard[b]===gameBoard[c]

        ){

            finishGame(combo,i);

            return true;

        }

    }

    if(!gameBoard.includes("")){

        finishDraw();

        return true;

    }

    return false;

}

// =====================
// PLAYER WINS
// =====================

function finishGame(combo,lineIndex){

    gameRunning = false;

    board.classList.add("game-over");

    combo.forEach(index=>{

        cells[index].classList.add("win");

    });

    drawWinningLine(lineIndex);

    winSound();

    statusText.innerHTML =
    "🎉 Player " + currentPlayer + " Wins!";

    scores[currentPlayer]++;

    saveScores();

    updateScoreboard();

    // Confetti will be added later
    if(typeof startConfetti==="function"){

        startConfetti();

    }

}

// =====================
// DRAW
// =====================

function finishDraw(){

    gameRunning = false;

    board.classList.add("game-over");

    drawSound();

    statusText.innerHTML =
    "🤝 It's a Draw!";

    scores.draw++;

    saveScores();

    updateScoreboard();

}

// =====================
// WINNING LINE
// =====================

function drawWinningLine(index){

    const line = linePositions[index];

    winLine.setAttribute("x1",line.x1);
    winLine.setAttribute("y1",line.y1);

    winLine.setAttribute("x2",line.x2);
    winLine.setAttribute("y2",line.y2);

    winLine.classList.remove("animate-line");

    void winLine.offsetWidth;

    winLine.classList.add("animate-line");

}

// =====================
// PLACEHOLDER AI
// (Real AI in Part 5)
// =====================

function aiMove(){

    // Temporary random move
    const empty = [];

    gameBoard.forEach((value,index)=>{

        if(value===""){

            empty.push(index);

        }

    });

    if(empty.length===0) return;

    const move = empty[
        Math.floor(Math.random()*empty.length)
    ];

    placeSymbol(move);

    if(checkWinner()) return;

    switchPlayer();

}