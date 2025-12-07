function initSnake(mode, difficulty) {
    const gameArea = document.getElementById('game-area');

    // Game Config
    const canvasSize = 400;
    const gridSize = 20;
    const tileCount = canvasSize / gridSize;

    // Difficulty Speeds (ms per frame)
    const speeds = {
        easy: 150,
        medium: 100,
        hard: 60
    };
    const gameSpeed = speeds[difficulty] || 100;

    // Game State
    let snake1 = [{ x: 10, y: 10 }];
    let dx1 = 0;
    let dy1 = 0;
    let score1 = 0;

    // Player 2 (Friend Mode or AI Mode)
    let snake2 = (mode === 'friend' || mode === 'ai') ? [{ x: 5, y: 5 }] : null;
    let dx2 = 0;
    let dy2 = 0;
    let score2 = 0;

    let food = { x: 15, y: 15 };
    let gameInterval;
    let isGameOver = false;
    let gameStarted = false; // Wait for input to start

    // Create UI
    const container = document.createElement('div');
    container.className = 'snake-container';
    container.style.position = 'relative';

    const scoreBoard = document.createElement('div');
    scoreBoard.className = 'score-board';
    scoreBoard.style.marginBottom = '10px';
    scoreBoard.style.fontFamily = '"Press Start 2P", cursive';
    scoreBoard.style.fontSize = '1.2rem';

    scoreBoard.style.display = 'flex';
    scoreBoard.style.justifyContent = 'space-between';
    scoreBoard.style.width = '100%';

    if (mode === 'friend') {
        scoreBoard.innerHTML = `<span style="color:#0ff">P2: 0</span> <span style="color:#0f0">P1: 0</span>`;
    } else if (mode === 'ai') {
        scoreBoard.innerHTML = `<span style="color:#0ff">AI: 0</span> <span style="color:#0f0">YOU: 0</span>`;
    } else {
        scoreBoard.style.justifyContent = 'center';
        scoreBoard.innerHTML = `<span class="text-yellow">SCORE:</span> <span style="color:#0f0">0</span>`;
    }

    const canvas = document.createElement('canvas');
    canvas.width = canvasSize;
    canvas.height = canvasSize;
    canvas.className = 'snake-canvas';
    const ctx = canvas.getContext('2d');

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
    overlay.innerHTML = 'PRESS SPACE<br>TO START';


    container.appendChild(scoreBoard);
    container.appendChild(canvas);
    container.appendChild(overlay);
    gameArea.appendChild(container);

    // Controls
    function handleKeydown(e) {
        if (e.code === 'Space' && !gameStarted && !isGameOver) {
            gameStarted = true;
            overlay.style.display = 'none';
            return;
        }

        if (isGameOver || !gameStarted) return;

        // Player 1 (Arrows)
        switch (e.key) {
            case 'ArrowUp': if (dy1 !== 1) { dx1 = 0; dy1 = -1; } break;
            case 'ArrowDown': if (dy1 !== -1) { dx1 = 0; dy1 = 1; } break;
            case 'ArrowLeft': if (dx1 !== 1) { dx1 = -1; dy1 = 0; } break;
            case 'ArrowRight': if (dx1 !== -1) { dx1 = 1; dy1 = 0; } break;
        }

        // Player 2 (WASD)
        if (mode === 'friend') {
            switch (e.key.toLowerCase()) {
                case 'w': if (dy2 !== 1) { dx2 = 0; dy2 = -1; } break;
                case 's': if (dy2 !== -1) { dx2 = 0; dy2 = 1; } break;
                case 'a': if (dx2 !== 1) { dx2 = -1; dy2 = 0; } break;
                case 'd': if (dx2 !== -1) { dx2 = 1; dy2 = 0; } break;
            }
        }
    }
    document.addEventListener('keydown', handleKeydown);

    function gameLoop() {
        if (isGameOver || !gameStarted) {
            if (!isGameOver) draw(); // Draw initial state
            return;
        }

        // Move Snake 1
        moveSnake(snake1, dx1, dy1, 1);

        // Move Snake 2
        if (snake2) {
            if (mode === 'ai') {
                updateSnakeAI();
            }
            moveSnake(snake2, dx2, dy2, 2);
        }

        draw();
    }

    function moveSnake(snake, dx, dy, playerNum) {
        if (dx === 0 && dy === 0) return; // Hasn't moved yet

        const head = { x: snake[0].x + dx, y: snake[0].y + dy };

        // Wall Wrapping
        if (head.x < 0) head.x = tileCount - 1;
        if (head.x >= tileCount) head.x = 0;
        if (head.y < 0) head.y = tileCount - 1;
        if (head.y >= tileCount) head.y = 0;

        // Check Self Collision
        for (let i = 0; i < snake.length; i++) {
            if (head.x === snake[i].x && head.y === snake[i].y) {
                gameOver(mode === 'single' ? 'GAME OVER' : `Player ${playerNum} Ate Themselves!`);
                return;
            }
        }

        // Check Collision with Other Snake
        if (snake2) {
            const otherSnake = playerNum === 1 ? snake2 : snake1;
            for (let part of otherSnake) {
                if (head.x === part.x && head.y === part.y) {
                    gameOver(`Player ${playerNum} Hit Player ${playerNum === 1 ? 2 : 1} !`);
                    return;
                }
            }
        }

        snake.unshift(head);

        // Check Food Collision
        if (head.x === food.x && head.y === food.y) {
            if (playerNum === 1) score1 += 10;
            else score2 += 10;

            updateScore();
            placeFood();
        } else {
            snake.pop();
        }
    }

    function updateScore() {
        if (mode === 'friend') {
            scoreBoard.innerHTML = `<span style="color:#0ff">P2: ${score2}</span> <span style="color:#0f0">P1: ${score1}</span>`;
        } else if (mode === 'ai') {
            scoreBoard.innerHTML = `<span style="color:#0ff">AI: ${score2}</span> <span style="color:#0f0">YOU: ${score1}</span>`;
        } else {
            scoreBoard.innerHTML = `<span class="text-yellow">SCORE:</span> <span style="color:#0f0">${score1}</span>`;
        }
    }

    function placeFood() {
        food = {
            x: Math.floor(Math.random() * tileCount),
            y: Math.floor(Math.random() * tileCount)
        };
        // Simple check to avoid spawning on snake (can be improved)
    }

    function draw() {
        // Clear
        ctx.fillStyle = '#000';
        ctx.fillRect(0, 0, canvas.width, canvas.height);

        // Draw Grid
        ctx.strokeStyle = '#111';
        ctx.lineWidth = 1;
        for (let i = 0; i <= tileCount; i++) {
            ctx.beginPath();
            ctx.moveTo(i * gridSize, 0);
            ctx.lineTo(i * gridSize, canvas.height);
            ctx.stroke();
            ctx.beginPath();
            ctx.moveTo(0, i * gridSize);
            ctx.lineTo(canvas.width, i * gridSize);
            ctx.stroke();
        }

        // Draw Snake 1 (Green)
        ctx.fillStyle = '#0f0';
        for (let part of snake1) {
            ctx.fillRect(part.x * gridSize + 1, part.y * gridSize + 1, gridSize - 2, gridSize - 2);
        }

        // Draw Snake 2 (Cyan)
        if (snake2) {
            ctx.fillStyle = '#0ff';
            for (let part of snake2) {
                ctx.fillRect(part.x * gridSize + 1, part.y * gridSize + 1, gridSize - 2, gridSize - 2);
            }
        }

        // Draw Food (Cherry)
        const cx = food.x * gridSize + gridSize / 2;
        const cy = food.y * gridSize + gridSize / 2;
        const r = gridSize / 3;

        // Cherry Body
        ctx.fillStyle = '#f00';
        ctx.beginPath();
        ctx.arc(cx - 3, cy + 2, r, 0, Math.PI * 2);
        ctx.arc(cx + 3, cy + 2, r, 0, Math.PI * 2);
        ctx.fill();

        // Stem
        ctx.strokeStyle = '#0f0';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(cx - 3, cy - r + 2);
        ctx.quadraticCurveTo(cx, cy - r - 5, cx + 5, cy - r - 8);
        ctx.stroke();
    }

    function gameOver(reason) {
        isGameOver = true;
        ctx.fillStyle = 'rgba(0,0,0,0.75)';
        ctx.fillRect(0, 0, canvas.width, canvas.height);

        ctx.fillStyle = '#f00';
        ctx.font = '20px "Press Start 2P"';
        ctx.textAlign = 'center';
        ctx.fillText('GAME OVER', canvas.width / 2, canvas.height / 2 - 20);

        ctx.font = '12px "Press Start 2P"';
        ctx.fillStyle = '#fff';
        ctx.fillText(reason || '', canvas.width / 2, canvas.height / 2 + 20);

        clearInterval(gameInterval);
    }

    function updateSnakeAI() {
        const head = snake2[0];

        // Simple AI: Move towards food
        // Prioritize axis with largest distance
        const diffX = food.x - head.x;
        const diffY = food.y - head.y;

        // Try to move horizontally
        if (Math.abs(diffX) > Math.abs(diffY)) {
            if (diffX > 0 && dx2 !== -1) { dx2 = 1; dy2 = 0; }
            else if (diffX < 0 && dx2 !== 1) { dx2 = -1; dy2 = 0; }
            else if (diffY > 0 && dy2 !== -1) { dx2 = 0; dy2 = 1; }
            else if (diffY < 0 && dy2 !== 1) { dx2 = 0; dy2 = -1; }
        }
        // Try to move vertically
        else {
            if (diffY > 0 && dy2 !== -1) { dx2 = 0; dy2 = 1; }
            else if (diffY < 0 && dy2 !== 1) { dx2 = 0; dy2 = -1; }
            else if (diffX > 0 && dx2 !== -1) { dx2 = 1; dy2 = 0; }
            else if (diffX < 0 && dx2 !== 1) { dx2 = -1; dy2 = 0; }
        }

        // Very basic collision avoidance (look ahead 1 step)
        const nextX = head.x + dx2;
        const nextY = head.y + dy2;

        if (nextX < 0 || nextX >= tileCount || nextY < 0 || nextY >= tileCount || isSelfCollision(nextX, nextY, snake2)) {
            // Try random valid move if blocked
            // This is a simple fallback, not perfect pathfinding
            const moves = [
                { dx: 0, dy: -1 }, { dx: 0, dy: 1 }, { dx: -1, dy: 0 }, { dx: 1, dy: 0 }
            ];

            for (let move of moves) {
                // Don't reverse
                if (move.dx === -dx2 && move.dy === -dy2) continue;

                const nx = head.x + move.dx;
                const ny = head.y + move.dy;
                if (nx >= 0 && nx < tileCount && ny >= 0 && ny < tileCount && !isSelfCollision(nx, ny, snake2)) {
                    dx2 = move.dx;
                    dy2 = move.dy;
                    break;
                }
            }
        }
    }

    function isSelfCollision(x, y, snake) {
        for (let part of snake) {
            if (x === part.x && y === part.y) return true;
        }
        return false;
    }

    // Start Loop
    gameInterval = setInterval(gameLoop, gameSpeed);

    // Cleanup
    return () => {
        clearInterval(gameInterval);
        document.removeEventListener('keydown', handleKeydown);
    };
}

window.initSnake = initSnake;
