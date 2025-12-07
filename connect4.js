function initConnect4(mode, difficulty) {
    const gameArea = document.getElementById('game-area');
    const ROWS = 6;
    const COLS = 7;
    let board = [];
    let currentPlayer = 1; // 1 or 2
    let gameActive = true;
    let p1Wins = 0;
    let p2Wins = 0;

    // Create UI
    // Create UI
    const container = document.createElement('div');
    container.className = 'c4-container';

    const statusEl = document.createElement('div');
    statusEl.className = 'c4-status';
    statusEl.style.marginBottom = '20px';
    statusEl.style.fontSize = '1.2rem';
    statusEl.style.color = '#ff0';

    // Initial Status
    if (mode === 'friend') {
        statusEl.innerHTML = `<span style="color:#f0f">Player 1 Turn</span>`;
    } else {
        statusEl.innerHTML = `<span style="color:#f0f">Your Turn</span>`;
    }

    const scoreBoard = document.createElement('div');
    scoreBoard.className = 'score-board';
    scoreBoard.style.display = 'flex';
    scoreBoard.style.justifyContent = 'space-between';
    scoreBoard.style.width = '350px';
    scoreBoard.style.marginBottom = '10px';
    scoreBoard.style.color = '#0ff';
    scoreBoard.style.fontFamily = '"Press Start 2P", cursive';
    scoreBoard.style.fontSize = '1rem';

    const p1ScoreEl = document.createElement('div');
    p1ScoreEl.textContent = 'P1: 0';
    p1ScoreEl.style.color = '#0f0'; // Player 1 Color (Green)
    const p2ScoreEl = document.createElement('div');
    p2ScoreEl.textContent = mode === 'friend' ? 'P2: 0' : 'AI: 0';
    p2ScoreEl.style.color = '#f0f'; // Player 2 / AI Color (Magenta)

    scoreBoard.appendChild(p2ScoreEl); // AI on Left
    scoreBoard.appendChild(p1ScoreEl); // Player on Right

    const boardEl = document.createElement('div');
    boardEl.className = 'c4-board';
    // Reduce glow and make it more pixel-art like
    boardEl.style.border = '4px solid #00f';
    boardEl.style.boxShadow = 'none';
    boardEl.style.background = '#00f';
    boardEl.style.padding = '5px';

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

    container.appendChild(statusEl); // Status at top
    container.appendChild(scoreBoard);
    container.appendChild(boardEl);
    container.appendChild(overlay);
    container.style.position = 'relative';
    gameArea.appendChild(container);

    let gameStarted = false;

    // Handle Space to Start
    function handleKeydown(e) {
        if (e.code === 'Space' && !gameStarted) {
            gameStarted = true;
            overlay.style.display = 'none';
            e.preventDefault();
        }
    }
    window.addEventListener('keydown', handleKeydown);

    // Initialize Board
    function initBoard() {
        board = Array(ROWS).fill(null).map(() => Array(COLS).fill(0));
        renderBoard();
        gameActive = true;
        currentPlayer = 1;
        updateStatus();
    }

    function renderBoard() {
        boardEl.innerHTML = '';
        // Create columns for hover effect
        for (let c = 0; c < COLS; c++) {
            const colEl = document.createElement('div');
            colEl.className = 'c4-column';
            colEl.style.display = 'flex';
            colEl.style.flexDirection = 'column';
            colEl.style.gap = '5px';
            colEl.style.cursor = 'pointer';

            // Hover effect
            colEl.onmouseenter = () => {
                if (gameActive && gameStarted && (mode === 'friend' || currentPlayer === 1)) {
                    colEl.style.background = 'rgba(255, 255, 255, 0.2)';
                }
            };
            colEl.onmouseleave = () => {
                colEl.style.background = 'transparent';
            };
            colEl.onclick = () => handleMove(c);

            // Ghost Piece Container (Top of column)
            const ghostCell = document.createElement('div');
            ghostCell.style.height = '50px';
            ghostCell.style.width = '50px';
            ghostCell.style.display = 'flex';
            ghostCell.style.justifyContent = 'center';
            ghostCell.style.alignItems = 'center';
            ghostCell.style.marginBottom = '5px'; // Separate from board

            const ghostPiece = document.createElement('div');
            ghostPiece.style.width = '40px';
            ghostPiece.style.height = '40px';
            ghostPiece.style.borderRadius = '50%';
            ghostPiece.style.opacity = '0.5';
            ghostPiece.style.display = 'none'; // Hidden by default

            if (currentPlayer === 1) {
                ghostPiece.style.background = '#0f0'; // Green
            } else {
                ghostPiece.style.background = '#f0f'; // Magenta
            }

            ghostCell.appendChild(ghostPiece);
            // We can't easily append ghostCell to colEl because colEl is the column *inside* the board.
            // Instead, let's just highlight the empty slot where the piece would land.

            colEl.onmouseenter = () => {
                if (gameActive && gameStarted && (mode === 'friend' || currentPlayer === 1)) {
                    colEl.style.background = 'rgba(255, 255, 255, 0.1)';
                    // Find first empty slot
                    const r = getAvailableRow(c);
                    if (r !== -1) {
                        const cell = colEl.children[r]; // Children are cells in order 0..ROWS-1?
                        // Wait, renderBoard creates cells r=0 to ROWS.
                        // board[0] is top? Usually board[0] is top.
                        // Yes, r=0 loop.
                        // So colEl.children[r] corresponds to row r.
                        if (cell) {
                            const piece = cell.querySelector('.c4-piece');
                            if (piece) {
                                piece.style.background = currentPlayer === 1 ? 'rgba(0, 255, 0, 0.5)' : 'rgba(255, 0, 255, 0.5)';
                                piece.style.boxShadow = 'none';
                            }
                        }
                    }
                }
            };
            colEl.onmouseleave = () => {
                colEl.style.background = 'transparent';
                // Reset ghost pieces
                Array.from(colEl.children).forEach((cell, r) => {
                    if (board[r][c] === 0) {
                        const piece = cell.querySelector('.c4-piece');
                        if (piece) piece.style.background = 'transparent';
                    }
                });
            };

            for (let r = 0; r < ROWS; r++) {
                const cell = document.createElement('div');
                cell.className = 'c4-cell';
                cell.style.width = '50px';
                cell.style.height = '50px';
                cell.style.background = '#000'; // Black holes
                cell.style.border = '2px solid #000';
                cell.style.display = 'flex';
                cell.style.justifyContent = 'center';
                cell.style.alignItems = 'center';

                const piece = document.createElement('div');
                piece.className = 'c4-piece';
                piece.style.width = '40px';
                piece.style.height = '40px';
                piece.style.borderRadius = '50%';

                if (board[r][c] === 1) {
                    piece.classList.add('p1');
                    piece.style.background = '#0f0'; // P1 Green
                    piece.style.boxShadow = 'inset -2px -2px 5px rgba(0,0,0,0.5)';
                    piece.style.zIndex = '10';
                } else if (board[r][c] === 2) {
                    piece.classList.add('p2');
                    piece.style.background = '#f0f'; // P2 Magenta
                    piece.style.boxShadow = 'inset -2px -2px 5px rgba(0,0,0,0.5)';
                    piece.style.zIndex = '10';
                }

                cell.appendChild(piece);
                colEl.appendChild(cell);
            }
            boardEl.appendChild(colEl);
        }
        // Fix grid layout for columns
        boardEl.style.display = 'flex';
        boardEl.style.flexDirection = 'row';
        boardEl.style.gap = '5px';
    }

    function handleMove(col) {
        if (!gameActive || !gameStarted) return;
        if (mode === 'ai' && currentPlayer === 2) return; // Wait for AI

        const row = getAvailableRow(col);
        if (row !== -1) {
            animateDrop(col, row, currentPlayer, () => {
                board[row][col] = currentPlayer;
                renderBoard(); // Re-render to show piece in place

                if (checkWin(board, currentPlayer)) {
                    endGame(currentPlayer);
                } else if (checkDraw(board)) {
                    endGame(0);
                } else {
                    currentPlayer = currentPlayer === 1 ? 2 : 1;
                    updateStatus();
                    if (mode === 'ai' && currentPlayer === 2) {
                        setTimeout(makeAIMove, 500);
                    }
                }
            });
        }
    }

    function getAvailableRow(col) {
        for (let r = ROWS - 1; r >= 0; r--) {
            if (board[r][col] === 0) {
                return r;
            }
        }
        return -1;
    }

    function animateDrop(col, targetRow, player, callback) {
        // Simple animation: just wait a bit for now, or implement a falling piece
        // Since we re-render the whole board, a true animation is tricky without more complex DOM manipulation.
        // Let's simulate a fast drop by updating the board state with a delay?
        // Or just execute callback for now as "very fast"
        callback();
    }

    function makeMove(col, player) {
        for (let r = ROWS - 1; r >= 0; r--) {
            if (board[r][col] === 0) {
                board[r][col] = player;
                return true;
            }
        }
        return false;
    }

    function undoMove(col) {
        for (let r = 0; r < ROWS; r++) {
            if (board[r][col] !== 0) {
                board[r][col] = 0;
                return;
            }
        }
    }

    function updateStatus() {
        if (mode === 'friend') {
            statusEl.innerHTML = currentPlayer === 1
                ? `<span style="color:#0f0">Player 1 Turn</span>`
                : `<span style="color:#f0f">Player 2 Turn</span>`;
        } else {
            statusEl.innerHTML = currentPlayer === 1
                ? `<span style="color:#0f0">Your Turn</span>`
                : `<span style="color:#f0f">AI Thinking...</span>`;
        }
    }

    function endGame(winner) {
        gameActive = false;
        if (winner === 1) {
            statusEl.textContent = 'PLAYER 1 WINS!';
            statusEl.style.color = '#f0f';
            p1Wins++;
            p1ScoreEl.textContent = `P1: ${p1Wins}`;
        } else if (winner === 2) {
            statusEl.textContent = mode === 'friend' ? 'PLAYER 2 WINS!' : 'AI WINS!';
            statusEl.style.color = '#f0f';
            p2Wins++;
            p2ScoreEl.textContent = mode === 'friend' ? `P2: ${p2Wins}` : `AI: ${p2Wins}`;
        } else {
            statusEl.textContent = 'DRAW!';
            statusEl.style.color = '#fff';
        }

        // Add restart button
        const restartBtn = document.createElement('button');
        restartBtn.className = 'btn';
        restartBtn.textContent = 'PLAY AGAIN';
        restartBtn.style.marginTop = '10px';
        restartBtn.onclick = () => {
            restartBtn.remove();
            initBoard();
        };
        container.appendChild(restartBtn);
    }

    // --- AI Logic ---

    function makeAIMove() {
        if (!gameActive) return;

        let col = -1;
        if (difficulty === 'easy') {
            col = getRandomMove();
        } else if (difficulty === 'medium') {
            col = getMediumMove();
        } else {
            col = getBestMove();
        }

        if (col !== -1) {
            makeMove(col, 2);
            if (checkWin(board, 2)) {
                endGame(2);
            } else if (checkDraw(board)) {
                endGame(0);
            } else {
                currentPlayer = 1;
                updateStatus();
            }
            renderBoard();
        }
    }

    function getValidMoves(b) {
        const moves = [];
        for (let c = 0; c < COLS; c++) {
            if (b[0][c] === 0) moves.push(c);
        }
        return moves;
    }

    function getRandomMove() {
        const moves = getValidMoves(board);
        return moves[Math.floor(Math.random() * moves.length)];
    }

    function getMediumMove() {
        // 1. Check if AI can win
        const moves = getValidMoves(board);
        for (let col of moves) {
            makeMove(col, 2);
            if (checkWin(board, 2)) {
                undoMove(col);
                return col;
            }
            undoMove(col);
        }

        // 2. Check if Player can win and block
        for (let col of moves) {
            makeMove(col, 1);
            if (checkWin(board, 1)) {
                undoMove(col);
                return col;
            }
            undoMove(col);
        }

        // 3. Random
        return getRandomMove();
    }

    function getBestMove() {
        // Minimax with depth limit
        return minimax(board, 5, -Infinity, Infinity, true).col;
    }

    function minimax(b, depth, alpha, beta, maximizingPlayer) {
        const validMoves = getValidMoves(b);
        if (checkWin(b, 2)) return { score: 100000 + depth }; // Prefer faster wins
        if (checkWin(b, 1)) return { score: -100000 - depth }; // Prefer slower losses
        if (validMoves.length === 0 || depth === 0) return { score: evaluateBoard(b) };

        if (maximizingPlayer) {
            let maxEval = -Infinity;
            let bestCol = validMoves[0];
            for (let col of validMoves) {
                makeMove(col, 2);
                const evaluation = minimax(b, depth - 1, alpha, beta, false).score;
                undoMove(col);
                if (evaluation > maxEval) {
                    maxEval = evaluation;
                    bestCol = col;
                }
                alpha = Math.max(alpha, evaluation);
                if (beta <= alpha) break;
            }
            return { col: bestCol, score: maxEval };
        } else {
            let minEval = Infinity;
            let bestCol = validMoves[0];
            for (let col of validMoves) {
                makeMove(col, 1);
                const evaluation = minimax(b, depth - 1, alpha, beta, true).score;
                undoMove(col);
                if (evaluation < minEval) {
                    minEval = evaluation;
                    bestCol = col;
                }
                beta = Math.min(beta, evaluation);
                if (beta <= alpha) break;
            }
            return { col: bestCol, score: minEval };
        }
    }

    function evaluateBoard(b) {
        let score = 0;
        // Heuristic evaluation
        // Center column preference
        for (let r = 0; r < ROWS; r++) {
            if (b[r][3] === 2) score += 3;
            if (b[r][3] === 1) score -= 3;
        }

        // Check windows of 4
        // Horizontal
        for (let r = 0; r < ROWS; r++) {
            for (let c = 0; c < COLS - 3; c++) {
                score += evaluateWindow([b[r][c], b[r][c + 1], b[r][c + 2], b[r][c + 3]]);
            }
        }
        // Vertical
        for (let r = 0; r < ROWS - 3; r++) {
            for (let c = 0; c < COLS; c++) {
                score += evaluateWindow([b[r][c], b[r + 1][c], b[r + 2][c], b[r + 3][c]]);
            }
        }
        // Diagonal /
        for (let r = 3; r < ROWS; r++) {
            for (let c = 0; c < COLS - 3; c++) {
                score += evaluateWindow([b[r][c], b[r - 1][c + 1], b[r - 2][c + 2], b[r - 3][c + 3]]);
            }
        }
        // Diagonal \
        for (let r = 0; r < ROWS - 3; r++) {
            for (let c = 0; c < COLS - 3; c++) {
                score += evaluateWindow([b[r][c], b[r + 1][c + 1], b[r + 2][c + 2], b[r + 3][c + 3]]);
            }
        }
        return score;
    }

    function evaluateWindow(window) {
        let score = 0;
        const p2Count = window.filter(x => x === 2).length;
        const p1Count = window.filter(x => x === 1).length;
        const emptyCount = window.filter(x => x === 0).length;

        if (p2Count === 4) score += 100;
        else if (p2Count === 3 && emptyCount === 1) score += 5;
        else if (p2Count === 2 && emptyCount === 2) score += 2;

        if (p1Count === 3 && emptyCount === 1) score -= 4;

        return score;
    }

    function checkWin(b, player) {
        // Horizontal
        for (let r = 0; r < ROWS; r++) {
            for (let c = 0; c < COLS - 3; c++) {
                if (b[r][c] === player && b[r][c + 1] === player && b[r][c + 2] === player && b[r][c + 3] === player) return true;
            }
        }
        // Vertical
        for (let r = 0; r < ROWS - 3; r++) {
            for (let c = 0; c < COLS; c++) {
                if (b[r][c] === player && b[r + 1][c] === player && b[r + 2][c] === player && b[r + 3][c] === player) return true;
            }
        }
        // Diagonal /
        for (let r = 3; r < ROWS; r++) {
            for (let c = 0; c < COLS - 3; c++) {
                if (b[r][c] === player && b[r - 1][c + 1] === player && b[r - 2][c + 2] === player && b[r - 3][c + 3] === player) return true;
            }
        }
        // Diagonal \
        for (let r = 0; r < ROWS - 3; r++) {
            for (let c = 0; c < COLS - 3; c++) {
                if (b[r][c] === player && b[r + 1][c + 1] === player && b[r + 2][c + 2] === player && b[r + 3][c + 3] === player) return true;
            }
        }
        return false;
    }

    function checkDraw(b) {
        return b[0].every(cell => cell !== 0);
    }

    initBoard();

    return () => {
        window.removeEventListener('keydown', handleKeydown);
        if (container.parentNode) {
            container.parentNode.removeChild(container);
        }
    };
}

window.initConnect4 = initConnect4;
