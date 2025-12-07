function initRPS(mode) {
    const gameArea = document.getElementById('game-area');
    let p1Score = 0;
    let p2Score = 0;
    let gameActive = true;
    let gameStarted = false;

    // Create UI
    const container = document.createElement('div');
    container.className = 'rps-container';

    const scoreBoard = document.createElement('div');
    scoreBoard.className = 'score-board';
    scoreBoard.style.display = 'flex';
    scoreBoard.style.justifyContent = 'space-between';
    scoreBoard.style.width = '300px';
    scoreBoard.style.marginBottom = '20px';
    scoreBoard.style.fontFamily = '"Press Start 2P", cursive';
    scoreBoard.style.fontSize = '1.2rem';

    if (mode === 'friend') {
        scoreBoard.innerHTML = `<span style="color:#0f0">P1: 0</span> <span style="color:#0ff">P2: 0</span>`;
    } else {
        scoreBoard.innerHTML = `<span style="color:#0ff">AI: 0</span> <span style="color:#0f0">P1: 0</span>`;
    }

    const messageArea = document.createElement('div');
    messageArea.className = 'rps-message';
    messageArea.style.marginBottom = '30px';
    messageArea.style.minHeight = '50px';
    messageArea.style.fontSize = '1rem';
    messageArea.style.color = '#ff0';
    messageArea.style.textAlign = 'center';
    messageArea.style.fontFamily = '"Press Start 2P", cursive';
    // Initial message handled by start overlay
    messageArea.innerHTML = '';

    const playArea = document.createElement('div');
    playArea.className = 'rps-play-area';
    playArea.style.display = 'flex';
    playArea.style.width = '100%';
    playArea.style.justifyContent = 'center';
    playArea.style.alignItems = 'center';

    const choices = [
        { id: 'rock', icon: '@', label: 'ROCK' },
        { id: 'paper', icon: '[]', label: 'PAPER' },
        { id: 'scissors', icon: '8<', label: 'SCISSORS' }
    ];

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

    // Controls UI
    const controlsUI = document.createElement('div');
    controlsUI.style.display = 'flex';
    controlsUI.style.justifyContent = 'space-around'; // Space out properly
    controlsUI.style.width = '100%';

    if (mode === 'friend') {
        controlsUI.innerHTML = `
            <div style="color:#0f0; text-align:center; min-width: 200px;">
                <div style="font-size:0.8rem; margin-bottom:10px">PLAYER 1</div>
                <div style="font-size:1.5rem; margin-bottom:5px">A / S / D</div>
            </div>
            <div style="color:#0ff; text-align:center; min-width: 200px;">
                <div style="font-size:0.8rem; margin-bottom:10px">PLAYER 2</div>
                <div style="font-size:1.5rem; margin-bottom:5px">← / ↓ / →</div>
            </div>
        `;
    } else {
        controlsUI.innerHTML = `
            <div style="color:#0ff; text-align:center; min-width: 200px;">
                <div style="font-size:0.8rem; margin-bottom:10px">AI</div>
                <div style="font-size:1.5rem; margin-bottom:5px">...</div>
            </div>
            <div style="color:#0f0; text-align:center; min-width: 200px;">
                <div style="font-size:0.8rem; margin-bottom:10px">YOU</div>
                <div style="font-size:1.5rem; margin-bottom:5px">A / S / D</div>
            </div>
        `;
    }

    container.appendChild(scoreBoard);
    container.appendChild(messageArea);
    container.appendChild(playArea);
    container.appendChild(overlay);
    gameArea.appendChild(container);

    // Audio / Visual Feedback helper
    function showResult(p1Move, p2Move, winner) {
        let resultText = '';
        let color = '#fff';

        // Icons
        const p1Icon = choices.find(c => c.id === p1Move).icon;
        const p2Icon = choices.find(c => c.id === p2Move).icon;

        if (winner === 'draw') {
            resultText = 'DRAW!';
            color = '#fff';
        } else if (winner === 'p1') {
            resultText = mode === 'friend' ? 'PLAYER 1 WINS!' : 'YOU WIN!';
            color = '#0f0';
            p1Score++;
        } else {
            resultText = mode === 'friend' ? 'PLAYER 2 WINS!' : 'AI WINS!';
            color = '#0ff';
            p2Score++;
        }

        updateScore();
        messageArea.textContent = '';

        // Clear Play Area temporarily to show result
        playArea.innerHTML = `
            <div style="text-align:center; animation: fadeIn 0.2s; width: 100%">
                <div style="display:flex; gap:50px; justify-content:center; margin-bottom:30px; font-size:3rem">
                    ${mode === 'friend' ? `
                        <div style="color:#0f0; display:flex; flex-direction:column; gap:10px">
                            <span style="font-size:0.8rem">P1</span>
                            ${p1Icon}
                        </div>
                        <div style="color:#fff; align-self:center">VS</div>
                        <div style="color:#0ff; display:flex; flex-direction:column; gap:10px">
                            <span style="font-size:0.8rem">P2</span>
                            ${p2Icon}
                        </div>
                    ` : `
                        <div style="color:#0ff; display:flex; flex-direction:column; gap:10px">
                            <span style="font-size:0.8rem">AI</span>
                            ${p2Icon}
                        </div>
                        <div style="color:#fff; align-self:center">VS</div>
                        <div style="color:#0f0; display:flex; flex-direction:column; gap:10px">
                            <span style="font-size:0.8rem">YOU</span>
                            ${p1Icon}
                        </div>
                    `}
                </div>
                <div style="font-size:1.5rem; color:${color}; margin-bottom:20px; min-height:30px">${resultText}</div>
            </div>
        `;

        // Auto Next Round
        setTimeout(resetRound, 2000);
    }

    function updateScore() {
        if (mode === 'friend') {
            scoreBoard.innerHTML = `<span style="color:#0f0">P1: ${p1Score}</span> <span style="color:#0ff">P2: ${p2Score}</span>`;
        } else {
            scoreBoard.innerHTML = `<span style="color:#0ff">AI: ${p2Score}</span> <span style="color:#0f0">P1: ${p1Score}</span>`;
        }
    }

    function determineWinner(p1, p2) {
        gameActive = false;
        let winner = 'draw';
        if (p1 === p2) winner = 'draw';
        else if (
            (p1 === 'rock' && p2 === 'scissors') ||
            (p1 === 'paper' && p2 === 'rock') ||
            (p1 === 'scissors' && p2 === 'paper')
        ) {
            winner = 'p1';
        } else {
            winner = 'p2';
        }
        showResult(p1, p2, winner);
    }

    function resetRound() {
        gameActive = true;
        playArea.innerHTML = '';
        messageArea.innerHTML = mode === 'friend' ? 'WAITING FOR MOVES...' : 'CHOOSE YOUR WEAPON';
        playArea.appendChild(controlsUI);

        if (mode === 'friend') {
            p1Selection = null;
            p2Selection = null;
            checkFriendMove(); // Update status text
        }
    }

    // Friend Mode Logic
    let p1Selection = null;
    let p2Selection = null;

    function checkFriendMove() {
        if (p1Selection && p2Selection) {
            determineWinner(p1Selection, p2Selection);
            p1Selection = null;
            p2Selection = null;
        } else if (p1Selection) {
            messageArea.innerHTML = `<span style="color:#0f0">P1 READY</span> - P2 WAITING`;
        } else if (p2Selection) {
            messageArea.innerHTML = `P1 WAITING - <span style="color:#0ff">P2 READY</span>`;
        } else {
            messageArea.textContent = 'WAITING FOR MOVES...';
        }
    }

    function handleKeydown(e) {
        if (!gameStarted) {
            if (e.code === 'Space') {
                gameStarted = true;
                overlay.style.display = 'none';
                resetRound();
                e.preventDefault();
                e.stopPropagation(); // Prevent bubbling
            }
            return;
        }

        if (!gameActive) return;

        // Map inputs
        let move = null;
        let player = 0; // 1 or 2

        const key = e.key.toLowerCase();

        // P1 Keys (A/S/D)
        if (key === 'a') { move = 'rock'; player = 1; }
        if (key === 's') { move = 'paper'; player = 1; }
        if (key === 'd') { move = 'scissors'; player = 1; }

        // Arrow Keys (Left/Down/Right)
        if (e.key === 'ArrowLeft') { move = 'rock'; player = 2; }
        if (e.key === 'ArrowDown') { move = 'paper'; player = 2; }
        if (e.key === 'ArrowRight') { move = 'scissors'; player = 2; }

        if (!move) return;

        e.preventDefault(); // Prevent default browser actions for game keys
        e.stopPropagation(); // Prevent bubbling

        if (mode === 'ai') {
            // In AI mode, both sets of keys work for the player
            // But we treat it as P1 move
            const p1Move = move;
            const moves = ['rock', 'paper', 'scissors'];
            const p2Move = moves[Math.floor(Math.random() * moves.length)];
            determineWinner(p1Move, p2Move);
        } else {
            // Friend Mode
            // "P1: A/S/D | P2: Left/Down/Right" enforced strictly
            if (player === 1 && !p1Selection) {
                p1Selection = move;
                checkFriendMove();
            } else if (player === 2 && !p2Selection) {
                p2Selection = move;
                checkFriendMove();
            }
        }
    }

    document.addEventListener('keydown', handleKeydown);

    return () => {
        document.removeEventListener('keydown', handleKeydown);
    };
}

window.initRPS = initRPS;
