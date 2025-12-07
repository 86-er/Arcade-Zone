function init2048() {
    const gameArea = document.getElementById('game-area');

    // Create UI
    const container = document.createElement('div');
    container.className = 'game-2048-container';
    container.style.display = 'flex';
    container.style.flexDirection = 'column';
    container.style.alignItems = 'center';
    container.style.width = '100%';
    container.style.maxWidth = '600px';
    container.style.margin = '0 auto';

    const scoreEl = document.createElement('div');
    scoreEl.id = 'score-2048';
    scoreEl.textContent = 'Score: 0';
    scoreEl.style.marginBottom = '20px';
    scoreEl.style.fontFamily = '"Press Start 2P", cursive';
    scoreEl.style.color = '#ff0'; // Yellow
    scoreEl.style.fontSize = '1.5rem';

    const board = document.createElement('div');
    board.className = 'board-2048';
    // Grid background
    for (let i = 0; i < 16; i++) {
        const cell = document.createElement('div');
        cell.className = 'grid-cell';
        board.appendChild(cell);
    }

    const tileContainer = document.createElement('div');
    tileContainer.className = 'tile-container';
    board.appendChild(tileContainer);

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

    container.appendChild(scoreEl);
    container.appendChild(board);
    container.appendChild(overlay); // Append overlay to container (relative)
    container.style.position = 'relative'; // Ensure container is relative
    gameArea.appendChild(container);

    // Game State
    const size = 4;
    let grid = Array(size).fill().map(() => Array(size).fill(null)); // Stores Tile objects or null
    let score = 0;
    let gameOver = false;
    let nextTileId = 1;
    let gameStarted = false;

    // Initialize
    // Don't add tiles yet
    // addRandomTile();
    // addRandomTile();
    // updateView();

    function addRandomTile() {
        const emptyCells = [];
        for (let r = 0; r < size; r++) {
            for (let c = 0; c < size; c++) {
                if (!grid[r][c]) emptyCells.push({ r, c });
            }
        }
        if (emptyCells.length > 0) {
            const { r, c } = emptyCells[Math.floor(Math.random() * emptyCells.length)];
            const val = Math.random() < 0.9 ? 2 : 4;
            grid[r][c] = {
                id: nextTileId++,
                val: val,
                r: r,
                c: c,
                isNew: true,
                mergedFrom: null
            };
        }
    }

    function updateView() {
        // Sync tileContainer with grid state
        // We need to keep existing DOM elements for animations

        // 1. Mark all DOM tiles as 'stale'
        const domTiles = Array.from(tileContainer.children);
        const activeIds = new Set();

        // 2. Update or Create DOM tiles
        for (let r = 0; r < size; r++) {
            for (let c = 0; c < size; c++) {
                const tile = grid[r][c];
                if (tile) {
                    activeIds.add(tile.id);
                    let wrapper = document.getElementById(`tile-${tile.id}`);

                    if (!wrapper) {
                        // Create Wrapper (for positioning)
                        wrapper = document.createElement('div');
                        wrapper.id = `tile-${tile.id}`;
                        wrapper.className = 'tile-wrapper';

                        // Create Inner (for visuals and scale animation)
                        const inner = document.createElement('div');
                        inner.className = `tile-inner tile-${tile.val}`;
                        inner.textContent = tile.val;

                        if (tile.isNew) {
                            inner.classList.add('tile-new');
                        }

                        wrapper.appendChild(inner);

                        // Set initial position immediately
                        setTilePosition(wrapper, r, c);

                        tileContainer.appendChild(wrapper);
                    } else {
                        // Update existing tile
                        const inner = wrapper.firstElementChild;

                        // Update value and class if changed (e.g. merge)
                        if (inner.textContent != tile.val) {
                            inner.textContent = tile.val;
                            inner.className = `tile-inner tile-${tile.val} tile-merged`;
                        } else {
                            inner.classList.remove('tile-new', 'tile-merged');
                        }

                        // Update position (sliding)
                        setTilePosition(wrapper, r, c);
                    }

                    // Handle merged tiles (the ones that disappeared)
                    if (tile.mergedFrom) {
                        tile.mergedFrom.forEach(merged => {
                            const mergedWrapper = document.getElementById(`tile-${merged.id}`);
                            if (mergedWrapper) {
                                setTilePosition(mergedWrapper, r, c);
                                const mergedInner = mergedWrapper.firstElementChild;
                                if (mergedInner) mergedInner.classList.add('tile-remove');

                                setTimeout(() => {
                                    if (mergedWrapper.parentNode) mergedWrapper.parentNode.removeChild(mergedWrapper);
                                }, 150); // Match CSS transition
                            }
                        });
                        tile.mergedFrom = null; // Clear
                    }

                    tile.isNew = false;
                }
            }
        }

        // 3. Remove stale DOM tiles (that weren't in mergedFrom)
        domTiles.forEach(el => {
            const id = parseInt(el.id.split('-')[1]);
            if (!activeIds.has(id)) {
                // Check if it's being removed by merge logic
                const inner = el.firstElementChild;
                if (inner && !inner.classList.contains('tile-remove')) {
                    if (el.parentNode) el.parentNode.removeChild(el);
                }
            }
        });

        document.getElementById('score-2048').textContent = `Score: ${score}`;
    }

    function setTilePosition(el, r, c) {
        // 10px gap, 80px size (defined in CSS)
        // pos = gap + (size + gap) * index
        // We'll use CSS classes or inline styles. Let's use inline for precision if we change CSS.
        // Actually, let's rely on CSS classes like .tile-pos-r-c for cleaner code if possible, 
        // but inline is easier for dynamic calculations if we change sizes.
        // Let's stick to the user request: "boxes should not change size".
        // We will define size in CSS.
        // r is row (y), c is col (x)
        el.style.transform = `translate(${c * 90 + 10}px, ${r * 90 + 10}px)`;
    }

    function move(direction) {
        // 0: Left, 1: Down, 2: Right, 3: Up
        // Vector
        const vector = getVector(direction);
        const traversals = buildTraversals(vector);
        let moved = false;

        // Prepare grid for merge tracking
        prepareTiles();

        traversals.x.forEach(c => {
            traversals.y.forEach(r => {
                const tile = grid[r][c];
                if (tile) {
                    const positions = findFarthestPosition(r, c, vector);
                    const next = getCell(positions.next);

                    if (next && next.val === tile.val && !next.mergedFrom) {
                        // Merge
                        const merged = {
                            id: nextTileId++,
                            val: tile.val * 2,
                            r: positions.next.r,
                            c: positions.next.c,
                            isNew: false,
                            mergedFrom: [tile, next] // Track parents for animation
                        };

                        grid[r][c] = null;
                        grid[positions.next.r][positions.next.c] = merged;

                        // Update tile positions in object for tracking
                        tile.r = positions.next.r;
                        tile.c = positions.next.c;

                        score += merged.val;
                        moved = true;
                    } else {
                        // Move
                        grid[r][c] = null;
                        grid[positions.farthest.r][positions.farthest.c] = tile;

                        if (r !== positions.farthest.r || c !== positions.farthest.c) {
                            tile.r = positions.farthest.r;
                            tile.c = positions.farthest.c;
                            moved = true;
                        }
                    }
                }
            });
        });

        if (moved) {
            addRandomTile();
            updateView();
            checkGameOver();
        }
    }

    function getVector(direction) {
        const map = {
            0: { x: -1, y: 0 }, // Left
            1: { x: 0, y: 1 },  // Down
            2: { x: 1, y: 0 },  // Right
            3: { x: 0, y: -1 }  // Up
        };
        return map[direction];
    }

    function buildTraversals(vector) {
        const traversals = { x: [], y: [] };
        for (let pos = 0; pos < size; pos++) {
            traversals.x.push(pos);
            traversals.y.push(pos);
        }
        // Always traverse from the farthest cell in the chosen direction
        if (vector.x === 1) traversals.x = traversals.x.reverse();
        if (vector.y === 1) traversals.y = traversals.y.reverse();
        return traversals;
    }

    function findFarthestPosition(r, c, vector) {
        let previous;
        // Progress in direction until obstacle or bound
        do {
            previous = { r, c };
            r += vector.y;
            c += vector.x;
        } while (withinBounds(r, c) && !grid[r][c]);

        return {
            farthest: previous,
            next: { r, c } // Used to check for merge
        };
    }

    function withinBounds(r, c) {
        return r >= 0 && r < size && c >= 0 && c < size;
    }

    function getCell(pos) {
        if (withinBounds(pos.r, pos.c)) {
            return grid[pos.r][pos.c];
        }
        return null;
    }

    function prepareTiles() {
        for (let r = 0; r < size; r++) {
            for (let c = 0; c < size; c++) {
                if (grid[r][c]) {
                    grid[r][c].mergedFrom = null;
                }
            }
        }
    }

    function checkGameOver() {
        if (!movesAvailable()) {
            gameOver = true;
            setTimeout(() => alert('GAME OVER!'), 300);
        }
    }

    function movesAvailable() {
        for (let r = 0; r < size; r++) {
            for (let c = 0; c < size; c++) {
                if (!grid[r][c]) return true;
                const tile = grid[r][c];
                // Check neighbors
                const dirs = [0, 1, 2, 3];
                for (let d of dirs) {
                    const v = getVector(d);
                    const nr = r + v.y;
                    const nc = c + v.x;
                    if (withinBounds(nr, nc)) {
                        const neighbor = grid[nr][nc];
                        if (neighbor && neighbor.val === tile.val) return true;
                    }
                }
            }
        }
        return false;
    }

    function handleInput(e) {
        if (e.code === 'Space' && !gameStarted) {
            gameStarted = true;
            overlay.style.display = 'none';
            addRandomTile();
            addRandomTile();
            updateView();
            e.preventDefault();
            return;
        }

        if (!gameStarted || gameOver) return;

        const map = {
            'ArrowLeft': 0, 'KeyA': 0,
            'ArrowDown': 1, 'KeyS': 1,
            'ArrowRight': 2, 'KeyD': 2,
            'ArrowUp': 3, 'KeyW': 3
        };

        const dir = map[e.code];
        if (dir !== undefined) {
            e.preventDefault();
            move(dir);
        }
    }

    window.addEventListener('keydown', handleInput);

    return () => {
        window.removeEventListener('keydown', handleInput);
        if (container.parentNode) {
            container.parentNode.removeChild(container);
        }
    };
}

window.init2048 = init2048;
