function initPong(mode, difficulty) {
    const gameArea = document.getElementById('game-area');

    // Create UI
    const container = document.createElement('div');
    container.className = 'pong-container';
    container.style.width = '100%';
    container.style.display = 'flex';
    container.style.flexDirection = 'column';
    container.style.alignItems = 'center';

    const scoreBoard = document.createElement('div');
    scoreBoard.className = 'score-board';
    scoreBoard.style.display = 'flex';
    scoreBoard.style.justifyContent = 'space-between';
    scoreBoard.style.width = '600px';
    scoreBoard.style.marginBottom = '10px';
    scoreBoard.style.color = '#0ff';
    scoreBoard.style.fontFamily = '"Press Start 2P", cursive';
    scoreBoard.style.fontSize = '1.5rem';

    const p1ScoreEl = document.createElement('div');
    p1ScoreEl.textContent = 'P1: 0';
    p1ScoreEl.style.color = '#0f0'; // Player 1 Color (Green)
    const p2ScoreEl = document.createElement('div');
    p2ScoreEl.textContent = mode === 'friend' ? 'P2: 0' : 'AI: 0';
    p2ScoreEl.style.color = '#0ff'; // Player 2 / AI Color (Cyan)

    scoreBoard.appendChild(p2ScoreEl); // AI on Left
    scoreBoard.appendChild(p1ScoreEl); // Player on Right

    const canvas = document.createElement('canvas');
    canvas.width = 600;
    canvas.height = 400;
    canvas.className = 'pong-canvas';
    canvas.style.border = '4px solid #0f0';
    canvas.style.background = '#000';
    canvas.style.boxShadow = '0 0 10px #0f0';

    const statusEl = document.createElement('div');
    statusEl.className = 'pong-status';
    statusEl.style.position = 'absolute';
    statusEl.style.top = '50%';
    statusEl.style.left = '50%';
    statusEl.style.transform = 'translate(-50%, -50%)';
    statusEl.style.marginTop = '0';
    statusEl.style.zIndex = '100';
    statusEl.style.textShadow = '2px 2px #000';
    statusEl.style.color = '#ff0';
    statusEl.innerHTML = 'PRESS SPACE<br>TO START';

    container.appendChild(scoreBoard);
    container.appendChild(canvas);
    container.appendChild(statusEl);
    container.style.position = 'relative'; // For absolute positioning of overlay
    gameArea.appendChild(container);

    const ctx = canvas.getContext('2d');

    // Game State
    let gameRunning = false;
    let p1Score = 0;
    let p2Score = 0;
    const paddleWidth = 10;
    const paddleHeight = 80;
    const ballSize = 10;

    let p1Y = canvas.height / 2 - paddleHeight / 2;
    let p2Y = canvas.height / 2 - paddleHeight / 2;
    let ballX = canvas.width / 2;
    let ballY = canvas.height / 2;
    let ballSpeedX = 4; // Reduced speed
    let ballSpeedY = 4; // Reduced speed
    let waitingForServe = false;

    // AI Settings
    let aiSpeed = 4;
    let aiReaction = 0.1; // 0 to 1 (1 is instant)

    if (mode === 'ai') {
        switch (difficulty) {
            case 'easy':
                aiSpeed = 3;
                aiReaction = 0.05;
                break;
            case 'medium':
                aiSpeed = 5;
                aiReaction = 0.1;
                break;
            case 'hard':
                aiSpeed = 7;
                aiReaction = 0.2;
                break;
        }
    }

    // Controls
    const keys = {};

    function handleKeyDown(e) {
        keys[e.code] = true;
        if (e.code === 'Space') {
            if (!gameRunning && !statusEl.textContent.includes('WINS')) {
                gameRunning = true;
                statusEl.textContent = '';
                gameLoop();
            } else if (waitingForServe) {
                waitingForServe = false;
                statusEl.textContent = '';
            } else if (!gameRunning && statusEl.textContent.includes('WINS')) {
                gameRunning = true;
                statusEl.textContent = '';
                p1Score = 0;
                p2Score = 0;
                p1ScoreEl.textContent = `P1: 0`;
                p2ScoreEl.textContent = mode === 'friend' ? `P2: 0` : `AI: 0`;
                resetBall();
            }
        }
        // Prevent scrolling
        if (['ArrowUp', 'ArrowDown', 'Space'].includes(e.code)) {
            e.preventDefault();
        }
    }

    function handleKeyUp(e) {
        keys[e.code] = false;
    }

    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('keyup', handleKeyUp);

    function resetBall() {
        ballX = canvas.width / 2;
        ballY = canvas.height / 2;

        // Reset Paddles
        p1Y = canvas.height / 2 - paddleHeight / 2;
        p2Y = canvas.height / 2 - paddleHeight / 2;

        ballSpeedX = -ballSpeedX; // Switch serve
        // Reset speed magnitude
        const dirX = ballSpeedX > 0 ? 1 : -1;
        ballSpeedX = dirX * 4;

        ballSpeedY = (Math.random() * 8 - 4);
        if (Math.abs(ballSpeedY) < 2) ballSpeedY = 2;

        waitingForServe = true;
        waitingForServe = true;
        statusEl.innerHTML = 'POINT OVER<br>PRESS SPACE TO SERVE';
    }

    function update() {
        if (!gameRunning || waitingForServe) return;

        // Player 1 Controls (Right Paddle) - Arrow Keys
        if (keys['ArrowUp'] && p1Y > 0) {
            p1Y -= 6;
        }
        if (keys['ArrowDown'] && p1Y < canvas.height - paddleHeight) {
            p1Y += 6;
        }

        // Player 2 Controls (Left Paddle) - W/S Keys
        if (mode === 'friend') {
            if (keys['KeyW'] && p2Y > 0) {
                p2Y -= 6;
            }
            if (keys['KeyS'] && p2Y < canvas.height - paddleHeight) {
                p2Y += 6;
            }
        } else {
            // AI Logic
            const paddleCenter = p2Y + paddleHeight / 2;
            if (paddleCenter < ballY - 10) {
                p2Y += aiSpeed;
            } else if (paddleCenter > ballY + 10) {
                p2Y -= aiSpeed;
            }
            // Clamp AI paddle
            if (p2Y < 0) p2Y = 0;
            if (p2Y > canvas.height - paddleHeight) p2Y = canvas.height - paddleHeight;
        }

        // Ball Movement
        ballX += ballSpeedX;
        ballY += ballSpeedY;

        // Ball Collisions (Top/Bottom)
        if (ballY < 0 || ballY > canvas.height - ballSize) {
            ballSpeedY = -ballSpeedY;
        }

        // Ball Collisions (Paddles)
        // Ball Collisions (Paddles)
        // Left Paddle (P2/AI) - Check x < paddleWidth
        if (ballX < paddleWidth && ballY + ballSize > p2Y && ballY < p2Y + paddleHeight) {
            ballSpeedX = -ballSpeedX;
            ballSpeedX *= 1.02;
            ballX = paddleWidth; // Prevent sticking
            const deltaY = (ballY + ballSize / 2) - (p2Y + paddleHeight / 2);
            ballSpeedY = deltaY * 0.3;
        }
        // Right Paddle (P1) - Check x > width - paddleWidth
        if (ballX + ballSize > canvas.width - paddleWidth && ballY + ballSize > p1Y && ballY < p1Y + paddleHeight) {
            ballSpeedX = -ballSpeedX;
            ballSpeedX *= 1.02;
            ballX = canvas.width - paddleWidth - ballSize; // Prevent sticking
            const deltaY = (ballY + ballSize / 2) - (p1Y + paddleHeight / 2);
            ballSpeedY = deltaY * 0.3;
        }

        // Scoring
        if (ballX < 0) {
            p2Score++;
            p2Score++;
            p2ScoreEl.textContent = mode === 'friend' ? `P2: ${p2Score}` : `AI: ${p2Score}`;
            resetBall();
        } else if (ballX > canvas.width) {
            p1Score++;
            p1ScoreEl.textContent = `P1: ${p1Score}`;
            resetBall();
        }

        // Win Condition
        // Win Condition
        if (p1Score >= 10 || p2Score >= 10) {
            gameRunning = false;
            waitingForServe = false;
            const winner = p1Score >= 10 ? (mode === 'friend' ? 'PLAYER 1' : 'YOU') : (mode === 'friend' ? 'PLAYER 2' : 'AI');
            statusEl.innerHTML = `${winner} WINS!<br>PRESS SPACE TO RESTART`;
        }
    }

    function draw() {
        // Clear
        ctx.fillStyle = '#000';
        ctx.fillRect(0, 0, canvas.width, canvas.height);

        // Draw Net
        ctx.strokeStyle = '#333';
        ctx.setLineDash([10, 15]);
        ctx.beginPath();
        ctx.moveTo(canvas.width / 2, 0);
        ctx.lineTo(canvas.width / 2, canvas.height);
        ctx.stroke();
        ctx.setLineDash([]);

        // Draw Paddles
        // Left Paddle (P2/AI) - Cyan
        ctx.fillStyle = '#0ff';
        ctx.fillRect(0, p2Y, paddleWidth, paddleHeight);

        // Right Paddle (P1) - Green (keeping distinct for Pong?) 
        // Scoreboard says P1 is Player on Right. P1 Score color was Cyan in previous code?
        // Wait, line 24 says `p1ScoreEl.textContent = 'P1: 0'; p1ScoreEl.style.color = '#0ff';`
        // But line 27 was `#f0f`.
        // Let's make P1 Green (#0f0) and P2 Cyan (#0ff) to match TicTacToe/RPS standard.

        ctx.fillStyle = '#0f0';
        ctx.fillRect(canvas.width - paddleWidth, p1Y, paddleWidth, paddleHeight);

        // Draw Ball
        ctx.fillStyle = '#fff';
        ctx.fillRect(ballX, ballY, ballSize, ballSize);
    }

    let animationId;
    function gameLoop() {
        update();
        draw();
        if (gameRunning) {
            animationId = requestAnimationFrame(gameLoop);
        } else {
            // Draw one last frame to show win state or initial state
            draw();
            // Keep listening for restart
            if (!gameRunning && statusEl.textContent.includes('WINS')) {
                // Allow restart loop
                animationId = requestAnimationFrame(gameLoop);
            }
        }
    }

    // Initial Draw
    draw();

    return () => {
        window.removeEventListener('keydown', handleKeyDown);
        window.removeEventListener('keyup', handleKeyUp);
        cancelAnimationFrame(animationId);
        if (container.parentNode) {
            container.parentNode.removeChild(container);
        }
    };
}

window.initPong = initPong;
