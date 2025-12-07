function initTicTacToe(mode, difficulty) {
    const gameArea = document.getElementById('game-area');
    let board = Array(9).fill(null);
    let currentPlayer = 'X';
    let gameActive = true;
    let isAiMode = mode === 'ai';

    // Create UI
    // Create UI
    const container = document.createElement('div');
    container.className = 'ttt-container';
    container.style.display = 'flex';
    container.style.flexDirection = 'column';
    container.style.alignItems = 'center';
    container.style.gap = '20px'; // Increased spacing

    const statusEl = document.createElement('div');
    statusEl.className = 'ttt-status';
    statusEl.style.marginBottom = '20px'; // Extra spacing
    statusEl.style.fontSize = '1.5rem';
    statusEl.style.color = '#ff0'; // Yellow for status

    if (mode === 'friend') {
        statusEl.innerHTML = `<span style="color:#0f0">Player X Turn</span>`;
    } else {
        statusEl.innerHTML = `<span style="color:#0f0">Your Turn</span>`;
    }

    const boardEl = document.createElement('div');
    boardEl.className = 'ttt-board';
    boardEl.style.border = '4px solid #0ff'; // Thicker border
    boardEl.style.padding = '10px';
    boardEl.style.background = '#000';
    boardEl.style.boxShadow = '0 0 10px #0ff';

    for (let i = 0; i < 9; i++) {
        const cell = document.createElement('div');
        cell.className = 'ttt-cell';
        cell.dataset.index = i;
        cell.style.border = '2px solid #333'; // Cleaner cell borders
        cell.addEventListener('click', () => handleCellClick(i));
        boardEl.appendChild(cell);
    }

    // Start Overlay
    const overlay = document.createElement('div');
    overlay.style.position = 'absolute';
    overlay.style.top = '50%';
    overlay.style.left = '50%';
    overlay.style.transform = 'translate(-50%, -50%)';
    overlay.style.color = '#ff0';
    overlay.style.fontFamily = '"Press Start 2P", cursive';
    overlay.style.textAlign = 'center';
    overlay.style.textShadow = '2px 2px #000';
    overlay.style.zIndex = '100';
    overlay.innerHTML = 'PRESS SPACE<br>TO START';

    container.appendChild(statusEl);
    container.appendChild(boardEl);
    container.appendChild(overlay);
    container.style.position = 'relative';
    gameArea.appendChild(container);

    let gameStarted = false;

    function handleKeydown(e) {
        if (e.code === 'Space' && !gameStarted) {
            gameStarted = true;
            overlay.style.display = 'none';
            e.preventDefault();
        }
    }
    window.addEventListener('keydown', handleKeydown);

    function handleCellClick(index) {
        if (!gameActive || !gameStarted || board[index]) return;
        if (isAiMode && currentPlayer === 'O') return; // Wait for AI

        makeMove(index);

        if (gameActive && isAiMode && currentPlayer === 'O') {
            setTimeout(makeAiMove, 500);
        }
    }

    function makeMove(index) {
        board[index] = currentPlayer;
        const cell = boardEl.children[index];
        cell.textContent = currentPlayer;
        cell.classList.add('taken');
        cell.style.color = currentPlayer === 'X' ? '#0f0' : '#0ff'; // X Green, O Cyan

        if (checkWin(board, currentPlayer)) {
            statusEl.textContent = isAiMode
                ? (currentPlayer === 'X' ? 'YOU WIN!' : 'AI WINS!')
                : `Player ${currentPlayer} Wins!`;
            statusEl.style.color = currentPlayer === 'X' ? '#0f0' : '#0ff';
            gameActive = false;
            return;
        }

        if (board.every(cell => cell)) {
            statusEl.textContent = "It's a Draw!";
            statusEl.style.color = '#fff';
            gameActive = false;
            return;
        }

        currentPlayer = currentPlayer === 'X' ? 'O' : 'X';
        updateStatus();
    }

    function updateStatus() {
        if (mode === 'friend') {
            statusEl.innerHTML = currentPlayer === 'X'
                ? `<span style="color:#0f0">Player X Turn</span>`
                : `<span style="color:#0ff">Player O Turn</span>`;
        } else {
            statusEl.innerHTML = currentPlayer === 'X'
                ? `<span style="color:#0f0">Your Turn</span>`
                : `<span style="color:#0ff">AI's Turn</span>`;
        }
    }

    function makeAiMove() {
        if (!gameActive) return;

        let moveIndex;

        if (difficulty === 'easy') {
            // Random move
            moveIndex = getRandomMove();
        } else if (difficulty === 'medium') {
            // Block win or random
            moveIndex = getBestMove(false); // false = not recursive/perfect
        } else {
            // Hard: Minimax
            moveIndex = getBestMove(true);
        }

        if (moveIndex !== null) {
            makeMove(moveIndex);
        }
    }

    function getRandomMove() {
        const availableMoves = board.map((val, idx) => val === null ? idx : null).filter(val => val !== null);
        return availableMoves.length > 0 ? availableMoves[Math.floor(Math.random() * availableMoves.length)] : null;
    }

    function getBestMove(isHard) {
        // Check for winning move
        for (let i = 0; i < 9; i++) {
            if (!board[i]) {
                board[i] = 'O';
                if (checkWin(board, 'O')) {
                    board[i] = null;
                    return i;
                }
                board[i] = null;
            }
        }

        // Check for blocking move
        for (let i = 0; i < 9; i++) {
            if (!board[i]) {
                board[i] = 'X';
                if (checkWin(board, 'X')) {
                    board[i] = null;
                    return i;
                }
                board[i] = null;
            }
        }

        if (!isHard) return getRandomMove();

        // Minimax for Hard
        let bestScore = -Infinity;
        let move = null;

        for (let i = 0; i < 9; i++) {
            if (!board[i]) {
                board[i] = 'O';
                let score = minimax(board, 0, false);
                board[i] = null;
                if (score > bestScore) {
                    bestScore = score;
                    move = i;
                }
            }
        }
        return move !== null ? move : getRandomMove();
    }

    const scores = {
        O: 10,
        X: -10,
        tie: 0
    };

    function minimax(board, depth, isMaximizing) {
        if (checkWin(board, 'O')) return scores.O;
        if (checkWin(board, 'X')) return scores.X;
        if (board.every(cell => cell)) return scores.tie;

        if (isMaximizing) {
            let bestScore = -Infinity;
            for (let i = 0; i < 9; i++) {
                if (!board[i]) {
                    board[i] = 'O';
                    let score = minimax(board, depth + 1, false);
                    board[i] = null;
                    bestScore = Math.max(score, bestScore);
                }
            }
            return bestScore;
        } else {
            let bestScore = Infinity;
            for (let i = 0; i < 9; i++) {
                if (!board[i]) {
                    board[i] = 'X';
                    let score = minimax(board, depth + 1, true);
                    board[i] = null;
                    bestScore = Math.min(score, bestScore);
                }
            }
            return bestScore;
        }
    }

    function checkWin(currentBoard, player) {
        const winPatterns = [
            [0, 1, 2], [3, 4, 5], [6, 7, 8], // Rows
            [0, 3, 6], [1, 4, 7], [2, 5, 8], // Cols
            [0, 4, 8], [2, 4, 6]             // Diagonals
        ];

        return winPatterns.some(pattern => {
            const [a, b, c] = pattern;
            return currentBoard[a] === player && currentBoard[b] === player && currentBoard[c] === player;
        });
    }

    return () => {
        window.removeEventListener('keydown', handleKeydown);
        if (container.parentNode) {
            container.parentNode.removeChild(container);
        }
    };
}

// Expose to global scope
window.initTicTacToe = initTicTacToe;

