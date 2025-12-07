
const TETRIS_COLS = 10;
const TETRIS_ROWS = 20;
const BLOCK_SIZE = 25;

const TETROMINOS = {
    'I': [
        [0, 0, 0, 0],
        [1, 1, 1, 1],
        [0, 0, 0, 0],
        [0, 0, 0, 0]
    ],
    'J': [
        [1, 0, 0],
        [1, 1, 1],
        [0, 0, 0]
    ],
    'L': [
        [0, 0, 1],
        [1, 1, 1],
        [0, 0, 0]
    ],
    'O': [
        [1, 1],
        [1, 1]
    ],
    'S': [
        [0, 1, 1],
        [1, 1, 0],
        [0, 0, 0]
    ],
    'T': [
        [0, 1, 0],
        [1, 1, 1],
        [0, 0, 0]
    ],
    'Z': [
        [1, 1, 0],
        [0, 1, 1],
        [0, 0, 0]
    ]
};

const COLORS = {
    1: 'cyan',
    2: 'orange',
    3: 'blue',
    4: 'yellow',
    5: 'red',
    6: 'green',
    7: 'purple'
};

let tetrisGrid = [];
let currentPiece = null;
let currentPiecePos = { x: 0, y: 0 };
let dropCounter = 0;
let dropInterval = 1000;
let lastTime = 0;
let tetrisScore = 0;
let tetrisGameOver = false;
let tetrisRequestId = null;

function initTetris(mode, difficulty) {
    const gameArea = document.getElementById('game-area');
    gameArea.innerHTML = '';

    // Difficulty Settings
    switch (difficulty) {
        case 'easy':
            dropInterval = 1000;
            break;
        case 'medium':
            dropInterval = 500;
            break;
        case 'hard':
            dropInterval = 200;
            break;
        default:
            dropInterval = 500;
    }

    tetrisScore = 0;
    tetrisGameOver = false;
    tetrisGrid = createGrid(TETRIS_COLS, TETRIS_ROWS);

    // Create UI
    const container = document.createElement('div');
    container.className = 'tetris-container';
    container.style.position = 'relative';

    const scoreBoard = document.createElement('div');
    scoreBoard.className = 'tetris-score';
    scoreBoard.innerHTML = `<span class="text-yellow">SCORE:</span> <span id="tetris-score-val" style="color: #0f0">${tetrisScore}</span>`;
    container.appendChild(scoreBoard);

    const canvas = document.createElement('canvas');
    canvas.id = 'tetris-canvas';
    canvas.width = TETRIS_COLS * BLOCK_SIZE;
    canvas.height = TETRIS_ROWS * BLOCK_SIZE;
    container.appendChild(canvas);

    // Start Overlay
    const overlay = document.createElement('div');
    overlay.id = 'tetris-overlay';
    overlay.style.position = 'absolute';
    overlay.style.top = '50%';
    overlay.style.left = '50%';
    overlay.style.transform = 'translate(-50%, -50%)';
    overlay.style.color = '#ff0';
    overlay.style.fontFamily = '"Press Start 2P", cursive';
    overlay.style.textAlign = 'center';
    overlay.style.textShadow = '2px 2px #000';
    overlay.innerHTML = 'PRESS SPACE<br>TO START';
    container.appendChild(overlay);

    gameArea.appendChild(container);

    const context = canvas.getContext('2d');
    context.scale(1, 1);

    resetPiece();
    updateScore(); // Initial draw of score

    // Game State for Controls
    let gameRunning = false;
    const keys = {
        ArrowLeft: false,
        ArrowRight: false,
        ArrowDown: false
    };

    // Control Loop
    let lastMoveTime = 0;
    const moveInterval = 100; // ms between lateral moves
    let lastDropTime = 0;
    const fastDropInterval = 50; // ms for fast drop (slower than instant)

    function gameLoop(time = 0) {
        if (!gameRunning) {
            if (!tetrisGameOver) draw(); // Draw initial state
            tetrisRequestId = requestAnimationFrame(gameLoop);
            return;
        }

        const deltaTime = time - lastTime;
        lastTime = time;

        // Handle Continuous Input
        if (keys.ArrowLeft && time - lastMoveTime > moveInterval) {
            playerMove(-1);
            lastMoveTime = time;
        }
        if (keys.ArrowRight && time - lastMoveTime > moveInterval) {
            playerMove(1);
            lastMoveTime = time;
        }

        // Handle Drop
        let currentDropInterval = dropInterval;
        if (keys.ArrowDown) {
            currentDropInterval = fastDropInterval; // Faster drop, but not instant
        }

        dropCounter += deltaTime;
        if (dropCounter > currentDropInterval) {
            playerDrop(keys.ArrowDown);
        }

        draw();
        tetrisRequestId = requestAnimationFrame(gameLoop);
    }

    tetrisRequestId = requestAnimationFrame(gameLoop);

    // Event Listeners
    const keyHandler = (event) => {
        if (event.code === 'Space' && !gameRunning && !tetrisGameOver) {
            gameRunning = true;
            overlay.style.display = 'none';
            lastTime = performance.now();
            return;
        }

        if (!gameRunning || tetrisGameOver) return;

        if (event.type === 'keydown') {
            if (event.code === 'ArrowUp') {
                playerRotate(1);
            } else if (keys.hasOwnProperty(event.code)) {
                keys[event.code] = true;
            }
        } else if (event.type === 'keyup') {
            if (keys.hasOwnProperty(event.code)) {
                keys[event.code] = false;
            }
        }
    };

    document.addEventListener('keydown', keyHandler);
    document.addEventListener('keyup', keyHandler);

    return () => {
        cancelAnimationFrame(tetrisRequestId);
        document.removeEventListener('keydown', keyHandler);
        document.removeEventListener('keyup', keyHandler);
    };
}

function createGrid(w, h) {
    const matrix = [];
    while (h--) {
        matrix.push(new Array(w).fill(0));
    }
    return matrix;
}

function drawMatrix(matrix, offset, context) {
    matrix.forEach((row, y) => {
        row.forEach((value, x) => {
            if (value !== 0) {
                context.fillStyle = COLORS[value];
                context.fillRect(x + offset.x, y + offset.y, 1, 1);

                // Add a border for the retro look
                context.lineWidth = 0.05;
                context.strokeStyle = 'black';
                context.strokeRect(x + offset.x, y + offset.y, 1, 1);
            }
        });
    });
}

function draw() {
    const canvas = document.getElementById('tetris-canvas');
    if (!canvas) return;
    const context = canvas.getContext('2d');

    context.fillStyle = '#000';
    context.fillRect(0, 0, canvas.width, canvas.height);

    // Scale context for drawing blocks
    context.save();
    context.scale(BLOCK_SIZE, BLOCK_SIZE);

    drawMatrix(tetrisGrid, { x: 0, y: 0 }, context);
    drawMatrix(currentPiece, currentPiecePos, context);

    context.restore();
}

// Removed update() function as it's merged into gameLoop inside initTetris

function playerDrop(softDrop = false) {
    currentPiecePos.y++;
    if (collide(tetrisGrid, currentPiece, currentPiecePos)) {
        currentPiecePos.y--;
        merge(tetrisGrid, currentPiece, currentPiecePos);
        resetPiece();
        arenaSweep();
        updateScore();
    } else {
        if (softDrop) {
            tetrisScore += 1;
            updateScore();
        }
    }
    dropCounter = 0;
}

function playerMove(dir) {
    currentPiecePos.x += dir;
    if (collide(tetrisGrid, currentPiece, currentPiecePos)) {
        currentPiecePos.x -= dir;
    }
}

function playerRotate(dir) {
    const pos = currentPiecePos.x;
    let offset = 1;
    rotate(currentPiece, dir);
    while (collide(tetrisGrid, currentPiece, currentPiecePos)) {
        currentPiecePos.x += offset;
        offset = -(offset + (offset > 0 ? 1 : -1));
        if (offset > currentPiece[0].length) {
            rotate(currentPiece, -dir);
            currentPiecePos.x = pos;
            return;
        }
    }
}

function rotate(matrix, dir) {
    for (let y = 0; y < matrix.length; ++y) {
        for (let x = 0; x < y; ++x) {
            [matrix[x][y], matrix[y][x]] = [matrix[y][x], matrix[x][y]];
        }
    }
    if (dir > 0) {
        matrix.forEach(row => row.reverse());
    } else {
        matrix.reverse();
    }
}

function collide(arena, player, pos) {
    const [m, o] = [player, pos];
    for (let y = 0; y < m.length; ++y) {
        for (let x = 0; x < m[y].length; ++x) {
            if (m[y][x] !== 0 &&
                (arena[y + o.y] && arena[y + o.y][x + o.x]) !== 0) {
                return true;
            }
        }
    }
    return false;
}

function merge(arena, player, pos) {
    player.forEach((row, y) => {
        row.forEach((value, x) => {
            if (value !== 0) {
                arena[y + pos.y][x + pos.x] = value;
            }
        });
    });
}

function resetPiece() {
    const pieces = 'ILJOTSZ';
    const type = pieces[pieces.length * Math.random() | 0];
    currentPiece = createPiece(type);
    currentPiecePos.y = 0;
    currentPiecePos.x = (tetrisGrid[0].length / 2 | 0) - (currentPiece[0].length / 2 | 0);

    if (collide(tetrisGrid, currentPiece, currentPiecePos)) {
        tetrisGameOver = true;
        cancelAnimationFrame(tetrisRequestId);
        // Game Over logic here (maybe show a message)
        const canvas = document.getElementById('tetris-canvas');
        const context = canvas.getContext('2d');
        context.fillStyle = 'rgba(0,0,0,0.75)';
        context.fillRect(0, 0, canvas.width, canvas.height);
        context.fillStyle = 'red';
        context.font = '30px "Press Start 2P"';
        context.textAlign = 'center';
        context.fillText('GAME OVER', canvas.width / 2, canvas.height / 2);
    }
}

function createPiece(type) {
    if (type === 'I') {
        return [
            [0, 1, 0, 0],
            [0, 1, 0, 0],
            [0, 1, 0, 0],
            [0, 1, 0, 0],
        ];
    } else if (type === 'L') {
        return [
            [0, 2, 0],
            [0, 2, 0],
            [0, 2, 2],
        ];
    } else if (type === 'J') {
        return [
            [0, 3, 0],
            [0, 3, 0],
            [3, 3, 0],
        ];
    } else if (type === 'O') {
        return [
            [4, 4],
            [4, 4],
        ];
    } else if (type === 'Z') {
        return [
            [5, 5, 0],
            [0, 5, 5],
            [0, 0, 0],
        ];
    } else if (type === 'S') {
        return [
            [0, 6, 6],
            [6, 6, 0],
            [0, 0, 0],
        ];
    } else if (type === 'T') {
        return [
            [0, 7, 0],
            [7, 7, 7],
            [0, 0, 0],
        ];
    }
}

function arenaSweep() {
    let rowCount = 1;
    outer: for (let y = tetrisGrid.length - 1; y > 0; --y) {
        for (let x = 0; x < tetrisGrid[y].length; ++x) {
            if (tetrisGrid[y][x] === 0) {
                continue outer;
            }
        }
        const row = tetrisGrid.splice(y, 1)[0].fill(0);
        tetrisGrid.unshift(row);
        ++y;
        tetrisScore += rowCount * 10;
        rowCount *= 2;
    }
}

function updateScore() {
    const scoreElement = document.getElementById('tetris-score-val');
    if (scoreElement) {
        scoreElement.innerText = tetrisScore;
    }
}
