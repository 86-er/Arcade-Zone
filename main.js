// Navigation Logic
const catalogScreen = document.getElementById('catalog-screen');
const gameScreen = document.getElementById('game-screen');
const gameTitle = document.getElementById('current-game-title');
const gameInstructions = document.getElementById('game-instructions');
const gameArea = document.getElementById('game-area');
const difficultyModal = document.getElementById('difficulty-modal');

// Game Metadata
const games = {
    tictactoe: {
        title: 'TIC-TAC-TOE',
        instructions: 'Get 3 in a row to win! <br>Player X starts first.',
        init: (mode, difficulty) => initTicTacToe(mode, difficulty)
    },
    hangman: {
        title: 'HANGMAN',
        instructions: 'Guess the hidden word letter by letter.<br>6 wrong guesses and it\'s GAME OVER.',
        init: (mode, difficulty) => initHangman(mode, difficulty)
    },
    snake: {
        title: 'SNAKE',
        instructions: 'Use Arrow Keys to move.<br>Eat food to grow.<br>Avoid walls and yourself!',
        init: (mode, difficulty) => initSnake(mode, difficulty)
    },
    pong: {
        title: 'PONG',
        instructions: 'P1: W/S Keys | P2: Up/Down Keys<br>First to 10 wins!',
        init: (mode, difficulty) => initPong(mode, difficulty)
    },
    connect4: {
        title: 'CONNECT-4',
        instructions: 'Click a column to drop your piece.<br>Connect 4 in a row to win!',
        init: (mode, difficulty) => initConnect4(mode, difficulty)
    },
    2048: {
        title: '2048',
        instructions: 'Join the numbers and get to the 2048 tile!<br>Use WASD or Arrow Keys to move.',
        init: (mode, difficulty) => init2048()
    },
    minesweeper: {
        title: 'MINESWEEPER',
        instructions: 'Click to reveal cells. Right-click to flag mines.<br>Numbers show adjacent mines.',
        init: (mode, difficulty) => initMinesweeper(mode, difficulty)
    },
    tetris: {
        title: 'TETRIS',
        instructions: 'Use Arrow Keys to move and rotate.<br>Complete lines to score points!',
        init: (mode, difficulty) => initTetris(mode, difficulty)
    },
    rps: {
        title: 'ROCK PAPER SCISSORS',
        instructions: 'Rock beats Scissors, Scissors beats Paper, Paper beats Rock.<br>Rock = A or &larr; | Paper = S or &darr; | Scissors = D or &rarr;',
        init: (mode) => initRPS(mode)
    }
};

let currentGameCleanup = null;
let pendingGameId = null;
let pendingMode = null;
let currentGameId = null;
let currentMode = null;
let currentDifficulty = null;

function selectGameMode(gameId, mode) {
    console.log('selectGameMode called with:', gameId, mode);
    // Exclude RPS from difficulty selection as it has no difficulty levels
    if ((mode === 'ai' && gameId !== 'rps') || gameId === 'minesweeper' || gameId === 'tetris' || (gameId === 'snake' && mode === 'single')) {
        pendingGameId = gameId;
        pendingMode = mode;
        console.log('Opening difficulty modal for:', gameId);
        difficultyModal.classList.remove('hidden');
    } else {
        startGame(gameId, mode);
    }
}

function confirmDifficulty(difficulty) {
    console.log('confirmDifficulty called with:', difficulty);
    difficultyModal.classList.add('hidden');
    if (pendingGameId) {
        console.log('Starting game:', pendingGameId, pendingMode, difficulty);
        startGame(pendingGameId, pendingMode, difficulty);
        pendingGameId = null;
        pendingMode = null;
    }
}

function closeDifficultyModal() {
    difficultyModal.classList.add('hidden');
    pendingGameId = null;
}

function setGameMode(mode) {
    if (currentGameId && currentMode !== mode) {
        currentMode = mode;
        // If switching to Friend, clear difficulty
        if (mode === 'single' || mode === 'friend') {
            currentDifficulty = null;
        } else if (!currentDifficulty) {
            // Default to medium if switching to AI and no difficulty set
            currentDifficulty = 'medium';
        }
        updateSettingsUI();
        restartGame();
    }
}

function setDifficulty(difficulty) {
    if (currentGameId && (currentMode === 'ai' || currentGameId === 'minesweeper' || currentGameId === 'tetris') && currentDifficulty !== difficulty) {
        currentDifficulty = difficulty;
        updateSettingsUI();
        restartGame();
    }
}

function updateSettingsUI() {
    // Update Mode Buttons
    document.getElementById('btn-mode-single').classList.toggle('active', currentMode === 'single');
    document.getElementById('btn-mode-friend').classList.toggle('active', currentMode === 'friend');
    document.getElementById('btn-mode-ai').classList.toggle('active', currentMode === 'ai');

    // Update Difficulty Visibility and Buttons
    const diffGroup = document.getElementById('difficulty-group');
    const gameSettings = document.getElementById('game-settings');

    if (currentGameId === '2048') {
        gameSettings.style.display = 'none';
    } else {
        gameSettings.style.display = 'flex';

        // Mode Selector Visibility Logic
        const modeGroup = document.querySelector('.setting-group:first-child');
        const btnSingle = document.getElementById('btn-mode-single');
        const btnFriend = document.getElementById('btn-mode-friend');
        const btnAI = document.getElementById('btn-mode-ai');

        if (currentGameId === 'snake') {
            modeGroup.style.display = 'flex';
            btnSingle.style.display = 'inline-block';
            btnFriend.style.display = 'inline-block';
            btnAI.style.display = 'inline-block';
        } else if (['connect4', 'pong', 'tictactoe', 'hangman', 'rps'].includes(currentGameId)) {
            modeGroup.style.display = 'flex';
            btnSingle.style.display = 'none';
            btnFriend.style.display = 'inline-block';
            btnAI.style.display = 'inline-block';
        } else if (['minesweeper', 'tetris', '2048'].includes(currentGameId)) {
            // Single player only games (usually handle this by hiding the whole group or just showing single if we want to be consistent)
            // But spec says "Single Only... Hide All (or keep current behavior)"
            // Current behavior for minesweeper/tetris was hiding group.
            modeGroup.style.display = 'none';
        } else {
            modeGroup.style.display = 'flex';
        }
        if ((currentMode === 'ai' || currentGameId === 'minesweeper' || currentGameId === 'tetris') && currentGameId !== 'rps') {
            diffGroup.style.display = 'flex';
            document.getElementById('btn-diff-easy').classList.toggle('active', currentDifficulty === 'easy');
            document.getElementById('btn-diff-medium').classList.toggle('active', currentDifficulty === 'medium');
            document.getElementById('btn-diff-hard').classList.toggle('active', currentDifficulty === 'hard');
        } else {
            diffGroup.style.display = 'none';
        }
    }
}

function startGame(gameId, mode, difficulty = null) {
    const game = games[gameId];
    if (!game) return;

    currentGameId = gameId;
    currentMode = mode;
    currentDifficulty = difficulty;

    // Update UI
    gameTitle.textContent = game.title;
    gameInstructions.innerHTML = game.instructions;

    updateSettingsUI();

    // Switch Screens
    catalogScreen.classList.remove('active');
    gameScreen.classList.add('active');

    // Initialize Game
    if (currentGameCleanup) currentGameCleanup();
    gameArea.innerHTML = ''; // Clear previous game
    currentGameCleanup = game.init(mode, difficulty);
}

function restartGame() {
    if (currentGameId && currentMode) {
        if (currentGameCleanup) currentGameCleanup();
        gameArea.innerHTML = '';
        currentGameCleanup = games[currentGameId].init(currentMode, currentDifficulty);
    }
}

function returnToCatalog() {
    // Cleanup current game
    if (currentGameCleanup) {
        currentGameCleanup();
        currentGameCleanup = null;
    }

    currentGameId = null;
    currentMode = null;
    currentDifficulty = null;

    gameArea.innerHTML = '';

    // Switch Screens
    gameScreen.classList.remove('active');
    catalogScreen.classList.add('active');
}

window.returnToCatalog = returnToCatalog;

// Prevent scrolling with Arrow keys and Space
window.addEventListener('keydown', function (e) {
    if (["Space", "ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight"].indexOf(e.code) > -1) {
        e.preventDefault();
    }
}, false);
