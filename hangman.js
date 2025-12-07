function initHangman(mode, difficulty) {
    const gameArea = document.getElementById('game-area');
    let words = [];

    // Word Banks based on difficulty
    const wordBanks = {
        easy: ['CAT', 'DOG', 'RED', 'BLUE', 'GAME', 'PLAY', 'FUN', 'WIN', 'BOT', 'CPU'],
        medium: ['RETRO', 'ARCADE', 'PIXEL', 'NEON', 'LEVEL', 'SCORE', 'ROBOT', 'LASER', 'SPACE', 'ALIEN'],
        hard: ['JOYSTICK', 'CONTROLLER', 'GAMEOVER', 'HIGHSCORE', 'MULTIPLAYER', 'TOURNAMENT', 'CHAMPION', 'CARTRIDGE', 'NINTENDO', 'PLAYSTATION']
    };

    let word = '';
    let guessedLetters = new Set();
    let wrongGuesses = 0;
    const maxWrongGuesses = 6;
    let gameActive = true;
    let container; // Declare outside to be accessible for cleanup

    if (mode === 'friend') {
        // Setup Phase for Friend Mode
        const setupContainer = document.createElement('div');
        setupContainer.style.textAlign = 'center';

        const inputLabel = document.createElement('h3');
        inputLabel.textContent = 'PLAYER 1: ENTER SECRET WORD';
        inputLabel.style.color = '#0ff';

        const wordInput = document.createElement('input');
        wordInput.type = 'password';
        wordInput.style.background = '#000';
        wordInput.style.border = '2px solid #0f0';
        wordInput.style.color = '#0f0';
        wordInput.style.padding = '10px';
        wordInput.style.fontSize = '1.2rem';
        wordInput.style.fontFamily = '"Press Start 2P", cursive';
        wordInput.style.marginBottom = '20px';
        wordInput.maxLength = 12;

        const startBtn = document.createElement('button');
        startBtn.className = 'btn';
        startBtn.textContent = 'START GAME';
        startBtn.onclick = () => {
            const val = wordInput.value.toUpperCase().replace(/[^A-Z]/g, '');
            if (val.length > 0) {
                word = val;
                setupContainer.remove();
                startGameLoop();
            } else {
                alert('Please enter a valid word!');
            }
        };

        setupContainer.appendChild(inputLabel);
        setupContainer.appendChild(wordInput);
        setupContainer.appendChild(document.createElement('br'));
        setupContainer.appendChild(startBtn);

        gameArea.appendChild(setupContainer);

        // Return cleanup for setup phase
        return () => {
            if (setupContainer.parentNode) setupContainer.parentNode.removeChild(setupContainer);
        };

    } else {
        words = wordBanks[difficulty] || wordBanks['medium'];
        word = words[Math.floor(Math.random() * words.length)];
        startGameLoop();
    }



    function startGameLoop() {
        // Create UI
        container = document.createElement('div');
        container.className = 'hangman-container';
        container.style.width = '100%'; // Ensure width

        const movesEl = document.createElement('div');
        movesEl.className = 'moves-counter';
        movesEl.style.color = '#ff0'; // Yellow
        movesEl.style.marginBottom = '10px';
        movesEl.textContent = `Moves Remaining: ${maxWrongGuesses} `;

        const canvas = document.createElement('canvas');
        canvas.width = 200;
        canvas.height = 200;
        canvas.className = 'hangman-canvas';
        const ctx = canvas.getContext('2d');
        ctx.strokeStyle = '#0f0'; // Neon Green
        ctx.lineWidth = 4;

        const wordDisplay = document.createElement('div');
        wordDisplay.className = 'word-display';

        const statusEl = document.createElement('div');
        statusEl.className = 'ttt-status'; // Reuse style
        statusEl.textContent = 'Guess a letter!';

        const keyboard = document.createElement('div');
        keyboard.className = 'keyboard';
        keyboard.style.display = 'flex';
        keyboard.style.flexWrap = 'wrap';
        keyboard.style.justifyContent = 'center';
        keyboard.style.gap = '5px';
        keyboard.style.maxWidth = '600px';

        const qwerty = [
            'QWERTYUIOP',
            'ASDFGHJKL',
            'ZXCVBNM'
        ];

        qwerty.forEach(row => {
            const rowDiv = document.createElement('div');
            rowDiv.style.display = 'flex';
            rowDiv.style.justifyContent = 'center';
            rowDiv.style.width = '100%';
            rowDiv.style.gap = '5px';
            rowDiv.style.marginBottom = '5px';

            for (let char of row) {
                const btn = document.createElement('button');
                btn.className = 'key';
                btn.textContent = char;
                btn.style.width = '40px';
                btn.style.height = '40px';
                btn.style.fontSize = '1rem';
                btn.style.fontFamily = '"Press Start 2P", cursive';
                btn.onclick = () => handleGuess(char, btn);
                rowDiv.appendChild(btn);
            }
            keyboard.appendChild(rowDiv);
        });

        container.appendChild(movesEl);
        container.appendChild(canvas);
        container.appendChild(wordDisplay);
        container.appendChild(statusEl);
        container.appendChild(keyboard);

        // Start Overlay (Only for AI / Single player flow where needed, but here we are in startGameLoop)
        // Check if we need it. The loop starts immediately usually. 
        // We'll add the overlay and pause interaction until space is pressed.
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

        // If mode is friend, we just came from input screen, so maybe skip overlay? 
        // Or keep consistency? User asked for uniformity. Let's add it.
        container.appendChild(overlay);
        container.style.position = 'relative';

        gameArea.appendChild(container);

        let gameStarted = false;

        const handleSpaceStart = (e) => {
            if (e.code === 'Space' && !gameStarted) {
                gameStarted = true;
                overlay.style.display = 'none';
                e.preventDefault();
            }
        };
        document.addEventListener('keydown', handleSpaceStart);

        // Cleanup listener when game ends/restarts
        const originalCleanup = typeof cleanup !== 'undefined' ? cleanup : () => { };
        // Note: tricky to hook into return cleanup from here without massive refactor. 
        // We will attach it to the container's removal logic effectively by checking if container is still in DOM?
        // Actually, we can just remove this listener when the game over happens or when the main Cleanup is called?
        // The main initHangman returns a cleanup function. We can add to a list of listeners if we had one.
        // For now, let's just make sure we don't block interaction if gameStarted is false.

        // Block interaction until started
        const originalHandleGuess = handleGuess;
        handleGuess = (char, btn) => {
            if (!gameStarted) return;
            originalHandleGuess(char, btn);
        };

        // Update handleGuess definition below to check gameStarted? 
        // Easier to just update the handleGuess function in the original code.


        // Helper functions need to be defined inside or accessible
        // Re-defining them here to close over variables correctly or moving them out
        // For simplicity, keeping structure but ensuring they access the right scope

        function updateWordDisplay() {
            wordDisplay.textContent = word.split('').map(char =>
                guessedLetters.has(char) ? char : '_'
            ).join(' ');
        }

        function drawGallows() {
            ctx.beginPath();
            ctx.moveTo(20, 180);
            ctx.lineTo(180, 180); // Base
            ctx.moveTo(50, 180);
            ctx.lineTo(50, 20);   // Pole
            ctx.lineTo(120, 20);  // Top
            ctx.lineTo(120, 40);  // Rope
            ctx.stroke();
        }

        function drawHangman(stage) {
            ctx.beginPath();
            switch (stage) {
                case 1: // Head
                    ctx.arc(120, 60, 20, 0, Math.PI * 2);
                    break;
                case 2: // Body
                    ctx.moveTo(120, 80);
                    ctx.lineTo(120, 140);
                    break;
                case 3: // Left Arm
                    ctx.moveTo(120, 90);
                    ctx.lineTo(90, 120);
                    break;
                case 4: // Right Arm
                    ctx.moveTo(120, 90);
                    ctx.lineTo(150, 120);
                    break;
                case 5: // Left Leg
                    ctx.moveTo(120, 140);
                    ctx.lineTo(100, 170);
                    break;
                case 6: // Right Leg
                    ctx.moveTo(120, 140);
                    ctx.lineTo(140, 170);
                    break;
            }
            ctx.stroke();
        }

        function handleGuess(char, btn) {
            if (!gameActive || !gameStarted) return; // Added !gameStarted check

            btn.disabled = true;
            guessedLetters.add(char);

            if (word.includes(char)) {
                updateWordDisplay();
                if (!wordDisplay.textContent.includes('_')) {
                    statusEl.textContent = 'YOU WIN!';
                    statusEl.style.color = '#0f0';
                    gameActive = false;
                }
            } else {
                wrongGuesses++;
                movesEl.textContent = `Moves Remaining: ${maxWrongGuesses - wrongGuesses} `;
                drawHangman(wrongGuesses);
                if (wrongGuesses >= maxWrongGuesses) {
                    statusEl.textContent = `GAME OVER! Word was: ${word} `;
                    statusEl.style.color = '#f00';
                    gameActive = false;
                    // Disable all keys
                    Array.from(keyboard.children).forEach(b => b.disabled = true);
                }
            }
        }

        updateWordDisplay();
        drawGallows();
    }

    return () => {
        // Cleanup
        if (container && container.parentNode) {
            container.parentNode.removeChild(container);
        }
    };
}

window.initHangman = initHangman;
