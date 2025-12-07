let msGrid = [];
let msRows = 0;
let msCols = 0;
let msMines = 0;
let msMinesCount = 0;
let msFlags = 0;
let msGameOver = false;
let msFirstClick = true;

function initMinesweeper(mode, difficulty) {
    const gameArea = document.getElementById('game-area');
    gameArea.innerHTML = '';

    // Difficulty Settings
    switch (difficulty) {
        case 'easy':
            msRows = 9;
            msCols = 9;
            msMines = 10;
            break;
        case 'medium':
            msRows = 16;
            msCols = 16;
            msMines = 40;
            break;
        case 'hard':
            msRows = 16;
            msCols = 30;
            msMines = 99;
            break;
        default: // Default to Medium
            msRows = 16;
            msCols = 16;
            msMines = 40;
    }

    msMinesCount = msMines;
    msFlags = 0;
    msGameOver = false;
    msFirstClick = true;

    // Create UI
    const container = document.createElement('div');
    container.className = 'ms-container';

    // Header (Score/Mines Left)
    const header = document.createElement('div');
    header.className = 'ms-header';
    header.innerHTML = `
        <div class="ms-counter text-yellow" id="ms-mines-left">MINES: ${msMines}</div>
        <div class="ms-counter text-yellow" id="ms-timer">TIME: 000</div>
    `;
    container.appendChild(header);

    // Grid
    const grid = document.createElement('div');
    grid.className = 'ms-grid';
    grid.style.gridTemplateColumns = `repeat(${msCols}, 24px)`;
    grid.id = 'ms-grid';

    // Initialize Grid Data
    msGrid = [];
    for (let r = 0; r < msRows; r++) {
        let row = [];
        for (let c = 0; c < msCols; c++) {
            const cell = document.createElement('div');
            cell.className = 'ms-cell';
            cell.dataset.row = r;
            cell.dataset.col = c;
            cell.addEventListener('click', (e) => handleMsClick(r, c));
            cell.addEventListener('contextmenu', (e) => handleMsRightClick(e, r, c));
            grid.appendChild(cell);
            row.push({
                isMine: false,
                isRevealed: false,
                isFlagged: false,
                neighborMines: 0,
                element: cell
            });
        }
        msGrid.push(row);
    }
    container.appendChild(grid);

    // Start Overlay
    const overlay = document.createElement('div');
    overlay.id = 'ms-overlay';
    overlay.style.position = 'absolute';
    overlay.style.top = '50%';
    overlay.style.left = '50%';
    overlay.style.transform = 'translate(-50%, -50%)';
    overlay.style.color = '#ff0';
    overlay.style.fontFamily = '"Press Start 2P", cursive';
    overlay.style.textAlign = 'center';
    overlay.style.textShadow = '2px 2px #000';
    overlay.style.zIndex = '10';
    overlay.innerHTML = 'PRESS SPACE<br>TO START';
    container.appendChild(overlay);

    gameArea.appendChild(container);

    let gameStarted = false;

    const startHandler = (e) => {
        if (e.code === 'Space' && !gameStarted) {
            gameStarted = true;
            overlay.remove();
            startMsTimer();
        }
    };
    document.addEventListener('keydown', startHandler);

    return () => {
        stopMsTimer();
        document.removeEventListener('keydown', startHandler);
    };
}

function placeMines(firstRow, firstCol) {
    let minesPlaced = 0;
    while (minesPlaced < msMines) {
        const r = Math.floor(Math.random() * msRows);
        const c = Math.floor(Math.random() * msCols);

        // Don't place mine on first click or neighbors
        if (Math.abs(r - firstRow) <= 1 && Math.abs(c - firstCol) <= 1) continue;

        if (!msGrid[r][c].isMine) {
            msGrid[r][c].isMine = true;
            minesPlaced++;
        }
    }

    // Calculate neighbors
    for (let r = 0; r < msRows; r++) {
        for (let c = 0; c < msCols; c++) {
            if (!msGrid[r][c].isMine) {
                let count = 0;
                for (let i = -1; i <= 1; i++) {
                    for (let j = -1; j <= 1; j++) {
                        const nr = r + i;
                        const nc = c + j;
                        if (nr >= 0 && nr < msRows && nc >= 0 && nc < msCols && msGrid[nr][nc].isMine) {
                            count++;
                        }
                    }
                }
                msGrid[r][c].neighborMines = count;
            }
        }
    }
}

function handleMsClick(r, c) {
    if (!gameStarted) return;
    if (msGameOver || msGrid[r][c].isFlagged || msGrid[r][c].isRevealed) return;

    if (msFirstClick) {
        placeMines(r, c);
        msFirstClick = false;
    }

    const cell = msGrid[r][c];

    if (cell.isMine) {
        gameOver(false);
    } else {
        revealCell(r, c);
        checkWin();
    }
}

function handleMsRightClick(e, r, c) {
    e.preventDefault();
    if (!gameStarted) return;
    if (msGameOver || msGrid[r][c].isRevealed) return;

    const cell = msGrid[r][c];
    if (cell.isFlagged) {
        cell.isFlagged = false;
        cell.element.classList.remove('flagged');
        cell.element.textContent = '';
        msFlags--;
    } else {
        cell.isFlagged = true;
        cell.element.classList.add('flagged');
        cell.element.textContent = 'P';
        msFlags++;
    }
    updateMinesCounter();
}

function revealCell(r, c) {
    if (r < 0 || r >= msRows || c < 0 || c >= msCols || msGrid[r][c].isRevealed || msGrid[r][c].isFlagged) return;

    const cell = msGrid[r][c];
    cell.isRevealed = true;
    cell.element.classList.add('revealed');

    if (cell.neighborMines > 0) {
        cell.element.textContent = cell.neighborMines;
        cell.element.dataset.num = cell.neighborMines;
    } else {
        // Flood fill
        for (let i = -1; i <= 1; i++) {
            for (let j = -1; j <= 1; j++) {
                revealCell(r + i, c + j);
            }
        }
    }
}

function checkWin() {
    let revealedCount = 0;
    for (let r = 0; r < msRows; r++) {
        for (let c = 0; c < msCols; c++) {
            if (msGrid[r][c].isRevealed) revealedCount++;
        }
    }

    if (revealedCount === (msRows * msCols) - msMines) {
        gameOver(true);
    }
}

function gameOver(win) {
    msGameOver = true;
    stopMsTimer();
    const face = document.getElementById('ms-face');

    if (win) {
        // Flag all mines
        for (let r = 0; r < msRows; r++) {
            for (let c = 0; c < msCols; c++) {
                if (msGrid[r][c].isMine) {
                    msGrid[r][c].element.textContent = 'P';
                    msGrid[r][c].element.classList.add('flagged');
                }
            }
        }
    } else {
        // Reveal all mines
        for (let r = 0; r < msRows; r++) {
            for (let c = 0; c < msCols; c++) {
                if (msGrid[r][c].isMine) {
                    msGrid[r][c].element.classList.add('mine');
                    msGrid[r][c].element.textContent = '*';
                }
            }
        }
    }
}

function updateMinesCounter() {
    document.getElementById('ms-mines-left').textContent = `MINES: ${msMines - msFlags}`;
}

let msTimerInterval;
let msTime = 0;

function startMsTimer() {
    msTime = 0;
    clearInterval(msTimerInterval);
    msTimerInterval = setInterval(() => {
        msTime++;
        document.getElementById('ms-timer').textContent = `TIME: ${msTime.toString().padStart(3, '0')}`;
    }, 1000);
}

function stopMsTimer() {
    clearInterval(msTimerInterval);
}
