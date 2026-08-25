const COLS = 10;
const ROWS = 20;
const BLOCK_SIZE = 30;
const PREVIEW_BLOCK_SIZE = 30;

const canvas = document.getElementById('game-canvas');
const ctx = canvas.getContext('2d');
const nextCanvas = document.getElementById('next-canvas');
const nextCtx = nextCanvas.getContext('2d');
const holdCanvas = document.getElementById('hold-canvas');
const holdCtx = holdCanvas.getContext('2d');

let board = [];
let score = 0;
let lines = 0;
let level = 1;
let gameOver = false;
let isPaused = false;
let dropCounter = 0;
let dropInterval = 1000;
let lastTime = 0;
let animationId;

let currentPiece = null;
let nextPiece = null;
let holdPiece = null;
let hasHeld = false;

// UI Elements
const scoreDisplay = document.getElementById('score-display');
const levelDisplay = document.getElementById('level-display');
const linesDisplay = document.getElementById('lines-display');
const pauseBtn = document.getElementById('pause-btn');
const restartBtn = document.getElementById('restart-btn');
const restartBtnOverlay = document.getElementById('restart-btn-overlay');
const pauseScreen = document.getElementById('pause-screen');
const gameOverScreen = document.getElementById('game-over-screen');
const finalScore = document.getElementById('final-score');

function initBoard() {
    board = Array.from({ length: ROWS }, () => Array(COLS).fill(0));
}

function drawBlock(ctx, x, y, color, size = BLOCK_SIZE) {
    ctx.fillStyle = color;
    ctx.fillRect(x * size, y * size, size, size);
    
    // Add 3D effect/glassmorphism feel
    ctx.fillStyle = 'rgba(255, 255, 255, 0.3)';
    ctx.fillRect(x * size, y * size, size, 4); // top highlight
    ctx.fillRect(x * size, y * size, 4, size); // left highlight
    
    ctx.fillStyle = 'rgba(0, 0, 0, 0.3)';
    ctx.fillRect(x * size + size - 4, y * size, 4, size); // right shadow
    ctx.fillRect(x * size, y * size + size - 4, size, 4); // bottom shadow
    
    ctx.strokeStyle = 'rgba(0, 0, 0, 0.5)';
    ctx.strokeRect(x * size, y * size, size, size);
}

function drawBoard() {
    board.forEach((row, y) => {
        row.forEach((value, x) => {
            if (value !== 0) {
                drawBlock(ctx, x, y, value);
            }
        });
    });
}

function spawnPiece() {
    if (!nextPiece) {
        nextPiece = randomTetromino();
    }
    currentPiece = nextPiece;
    nextPiece = randomTetromino();
    
    currentPiece.x = Math.floor(COLS / 2) - Math.floor(currentPiece.shape[0].length / 2);
    currentPiece.y = 0;
    
    hasHeld = false;
    
    if (collide()) {
        gameOver = true;
        showGameOver();
    }
    
    drawPreview(nextPiece, nextCtx);
}

function drawPreview(piece, context) {
    context.clearRect(0, 0, context.canvas.width, context.canvas.height);
    if (!piece) return;
    
    const offsetX = (4 - piece.shape[0].length) / 2;
    const offsetY = (4 - piece.shape.length) / 2;
    
    piece.shape.forEach((row, y) => {
        row.forEach((value, x) => {
            if (value !== 0) {
                drawBlock(context, x + offsetX, y + offsetY, piece.color, PREVIEW_BLOCK_SIZE);
            }
        });
    });
}

function hold() {
    if (hasHeld) return;
    
    if (holdPiece === null) {
        holdPiece = {
            name: currentPiece.name,
            shape: TETROMINOES[currentPiece.name].shape.map(r => [...r]),
            color: currentPiece.color
        };
        spawnPiece();
    } else {
        const temp = {
            name: currentPiece.name,
            shape: TETROMINOES[currentPiece.name].shape.map(r => [...r]),
            color: currentPiece.color
        };
        currentPiece = {
            name: holdPiece.name,
            shape: TETROMINOES[holdPiece.name].shape.map(r => [...r]),
            color: holdPiece.color,
            x: Math.floor(COLS / 2) - Math.floor(holdPiece.shape[0].length / 2),
            y: 0
        };
        holdPiece = temp;
    }
    hasHeld = true;
    drawPreview(holdPiece, holdCtx);
}

function draw() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    drawBoard();
    
    if (currentPiece) {
        // Draw ghost piece
        let ghostY = currentPiece.y;
        while (!collideGhost(ghostY + 1)) {
            ghostY++;
        }
        
        currentPiece.shape.forEach((row, y) => {
            row.forEach((value, x) => {
                if (value !== 0) {
                    // Ghost block
                    ctx.fillStyle = currentPiece.color + '40'; // add transparency
                    ctx.fillRect((currentPiece.x + x) * BLOCK_SIZE, (ghostY + y) * BLOCK_SIZE, BLOCK_SIZE, BLOCK_SIZE);
                    ctx.strokeStyle = currentPiece.color + '80';
                    ctx.strokeRect((currentPiece.x + x) * BLOCK_SIZE, (ghostY + y) * BLOCK_SIZE, BLOCK_SIZE, BLOCK_SIZE);
                    
                    // Actual block
                    drawBlock(ctx, currentPiece.x + x, currentPiece.y + y, currentPiece.color);
                }
            });
        });
    }
}

function collideGhost(testY) {
    for (let y = 0; y < currentPiece.shape.length; y++) {
        for (let x = 0; x < currentPiece.shape[y].length; x++) {
            if (currentPiece.shape[y][x] !== 0) {
                let boardX = currentPiece.x + x;
                let boardY = testY + y;
                if (boardX < 0 || boardX >= COLS || boardY >= ROWS || (boardY >= 0 && board[boardY][boardX] !== 0)) {
                    return true;
                }
            }
        }
    }
    return false;
}

function collide() {
    return collideGhost(currentPiece.y);
}

function merge() {
    currentPiece.shape.forEach((row, y) => {
        row.forEach((value, x) => {
            if (value !== 0) {
                if (currentPiece.y + y >= 0) {
                    board[currentPiece.y + y][currentPiece.x + x] = currentPiece.color;
                }
            }
        });
    });
}

function rotate() {
    const originalShape = currentPiece.shape;
    const N = currentPiece.shape.length;
    let rotated = Array.from({length: N}, () => Array(N).fill(0));
    
    for (let y = 0; y < N; y++) {
        for (let x = 0; x < N; x++) {
            rotated[x][N - 1 - y] = currentPiece.shape[y][x];
        }
    }
    
    currentPiece.shape = rotated;
    
    // Wall kick
    let offset = 1;
    while(collide()) {
        currentPiece.x += offset;
        offset = -(offset + (offset > 0 ? 1 : -1));
        if (offset > currentPiece.shape[0].length) {
            currentPiece.shape = originalShape; // revert
            currentPiece.x += offset; // restore position logic needs fixing but for simple wall kick:
            // simple revert
            break;
        }
    }
}

function clearLines() {
    let linesCleared = 0;
    
    outer: for (let y = ROWS - 1; y >= 0; y--) {
        for (let x = 0; x < COLS; x++) {
            if (board[y][x] === 0) continue outer;
        }
        
        const row = board.splice(y, 1)[0].fill(0);
        board.unshift(row);
        y++;
        linesCleared++;
    }
    
    if (linesCleared > 0) {
        lines += linesCleared;
        linesDisplay.innerText = lines;
        
        // Scoring system
        let lineScores = [0, 100, 300, 500, 800];
        score += lineScores[linesCleared] * level;
        scoreDisplay.innerText = score;
        
        // Level up every 10 lines
        level = Math.floor(lines / 10) + 1;
        levelDisplay.innerText = level;
        
        // Speed up
        dropInterval = Math.max(100, 1000 - (level - 1) * 100);
    }
}

function drop() {
    currentPiece.y++;
    if (collide()) {
        currentPiece.y--;
        merge();
        clearLines();
        spawnPiece();
    }
    dropCounter = 0;
}

function hardDrop() {
    while (!collide()) {
        currentPiece.y++;
    }
    currentPiece.y--;
    merge();
    clearLines();
    spawnPiece();
    dropCounter = 0;
}

function update(time = 0) {
    if (isPaused || gameOver) return;
    
    const deltaTime = time - lastTime;
    lastTime = time;
    
    dropCounter += deltaTime;
    if (dropCounter > dropInterval) {
        drop();
    }
    
    draw();
    animationId = requestAnimationFrame(update);
}

function showGameOver() {
    cancelAnimationFrame(animationId);
    gameOverScreen.classList.remove('hidden');
    finalScore.innerText = score;
}

function togglePause() {
    if (gameOver) return;
    
    isPaused = !isPaused;
    if (isPaused) {
        cancelAnimationFrame(animationId);
        pauseScreen.classList.remove('hidden');
        pauseBtn.innerText = 'Resume';
    } else {
        pauseScreen.classList.add('hidden');
        pauseBtn.innerText = 'Pause';
        lastTime = performance.now();
        update(lastTime);
    }
}

function restart() {
    cancelAnimationFrame(animationId);
    initBoard();
    score = 0;
    lines = 0;
    level = 1;
    dropInterval = 1000;
    gameOver = false;
    isPaused = false;
    holdPiece = null;
    hasHeld = false;
    
    scoreDisplay.innerText = score;
    levelDisplay.innerText = level;
    linesDisplay.innerText = lines;
    
    gameOverScreen.classList.add('hidden');
    pauseScreen.classList.add('hidden');
    pauseBtn.innerText = 'Pause';
    
    holdCtx.clearRect(0, 0, holdCanvas.width, holdCanvas.height);
    
    nextPiece = null;
    spawnPiece();
    lastTime = performance.now();
    update(lastTime);
}

// Event Listeners
document.addEventListener('keydown', event => {
    if (gameOver || isPaused) return;
    
    switch(event.code) {
        case 'ArrowLeft':
            currentPiece.x--;
            if (collide()) currentPiece.x++;
            break;
        case 'ArrowRight':
            currentPiece.x++;
            if (collide()) currentPiece.x--;
            break;
        case 'ArrowDown':
            drop();
            break;
        case 'ArrowUp':
            rotate();
            break;
        case 'Space':
            hardDrop();
            break;
        case 'KeyC':
            hold();
            break;
    }
    draw();
});

pauseBtn.addEventListener('click', togglePause);
restartBtn.addEventListener('click', restart);
restartBtnOverlay.addEventListener('click', restart);

// Initialize
initBoard();
restart();
