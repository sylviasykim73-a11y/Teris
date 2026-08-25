const COLORS = {
    I: '#06b6d4', // Cyan
    J: '#3b82f6', // Blue
    L: '#f97316', // Orange
    O: '#eab308', // Yellow
    S: '#22c55e', // Green
    T: '#a855f7', // Purple
    Z: '#ef4444'  // Red
};

const TETROMINOES = {
    I: {
        shape: [
            [0, 0, 0, 0],
            [1, 1, 1, 1],
            [0, 0, 0, 0],
            [0, 0, 0, 0]
        ],
        color: COLORS.I
    },
    J: {
        shape: [
            [1, 0, 0],
            [1, 1, 1],
            [0, 0, 0]
        ],
        color: COLORS.J
    },
    L: {
        shape: [
            [0, 0, 1],
            [1, 1, 1],
            [0, 0, 0]
        ],
        color: COLORS.L
    },
    O: {
        shape: [
            [1, 1],
            [1, 1]
        ],
        color: COLORS.O
    },
    S: {
        shape: [
            [0, 1, 1],
            [1, 1, 0],
            [0, 0, 0]
        ],
        color: COLORS.S
    },
    T: {
        shape: [
            [0, 1, 0],
            [1, 1, 1],
            [0, 0, 0]
        ],
        color: COLORS.T
    },
    Z: {
        shape: [
            [1, 1, 0],
            [0, 1, 1],
            [0, 0, 0]
        ],
        color: COLORS.Z
    }
};

function randomTetromino() {
    const keys = Object.keys(TETROMINOES);
    const randKey = keys[Math.floor(Math.random() * keys.length)];
    const piece = TETROMINOES[randKey];
    return {
        name: randKey,
        shape: piece.shape.map(row => [...row]),
        color: piece.color,
        x: 0,
        y: 0
    };
}
