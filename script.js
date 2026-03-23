
const path = [
    // Top-left approach to Yellow
    { row: 7, col: 1 }, { row: 7, col: 2 }, { row: 7, col: 3 }, { row: 7, col: 4 }, { row: 7, col: 5 }, { row: 7, col: 6 },
    // Up to Yellow side
    { row: 6, col: 7 }, { row: 5, col: 7 }, { row: 4, col: 7 }, { row: 3, col: 7 }, { row: 2, col: 7 }, { row: 1, col: 7 },
    { row: 1, col: 8 }, { row: 1, col: 9 }, // Top crossover
    // Down from Yellow
    { row: 2, col: 9 }, { row: 3, col: 9 }, { row: 4, col: 9 }, { row: 5, col: 9 }, { row: 6, col: 9 },
    // Right to Green
    { row: 7, col: 10 }, { row: 7, col: 11 }, { row: 7, col: 12 }, { row: 7, col: 13 }, { row: 7, col: 14 }, { row: 7, col: 15 },
    { row: 8, col: 15 }, { row: 9, col: 15 }, // Right crossover
    // Left from Green
    { row: 9, col: 14 }, { row: 9, col: 13 }, { row: 9, col: 12 }, { row: 9, col: 11 }, { row: 9, col: 10 },
    // Down to Red
    { row: 10, col: 9 }, { row: 11, col: 9 }, { row: 12, col: 9 }, { row: 13, col: 9 }, { row: 14, col: 9 }, { row: 15, col: 9 },
    { row: 15, col: 8 }, { row: 15, col: 7 }, // Bottom crossover
    // Up from Red
    { row: 14, col: 7 }, { row: 13, col: 7 }, { row: 12, col: 7 }, { row: 11, col: 7 }, { row: 10, col: 7 },
    // Left to Blue
    { row: 9, col: 6 }, { row: 9, col: 5 }, { row: 9, col: 4 }, { row: 9, col: 3 }, { row: 9, col: 2 }, { row: 9, col: 1 },
    { row: 8, col: 1 } // Final bridge to loop back to start
];

const homeStretches = [
    { row: 8, col: 2, color: '#2196f3' }, { row: 8, col: 3, color: '#2196f3' }, { row: 8, col: 4, color: '#2196f3' }, { row: 8, col: 5, color: '#2196f3' }, { row: 8, col: 6, color: '#2196f3' },
    { row: 2, col: 8, color: '#ffeb3b' }, { row: 3, col: 8, color: '#ffeb3b' }, { row: 4, col: 8, color: '#ffeb3b' }, { row: 5, col: 8, color: '#ffeb3b' }, { row: 6, col: 8, color: '#ffeb3b' },
    { row: 8, col: 10, color: '#4caf50' }, { row: 8, col: 11, color: '#4caf50' }, { row: 8, col: 12, color: '#4caf50' }, { row: 8, col: 13, color: '#4caf50' }, { row: 8, col: 14, color: '#4caf50' },
    { row: 10, col: 8, color: '#f44336' }, { row: 11, col: 8, color: '#f44336' }, { row: 12, col: 8, color: '#f44336' }, { row: 13, col: 8, color: '#f44336' }, { row: 14, col: 8, color: '#f44336' }
];

/* 2. GAME STATE */
const players = {
    blue:   { tokens: [{pos: -1}, {pos: -1}, {pos: -1}, {pos: -1}], startIdx: 1 },  // Adjust based on your board layout
    yellow: { tokens: [{pos: -1}, {pos: -1}, {pos: -1}, {pos: -1}], startIdx: 14 },
    green:  { tokens: [{pos: -1}, {pos: -1}, {pos: -1}, {pos: -1}], startIdx: 27 },
    red:    { tokens: [{pos: -1}, {pos: -1}, {pos: -1}, {pos: -1}], startIdx: 40 }
};

let currentPlayer = 'red';
const playerOrder = ['red', 'blue', 'yellow', 'green'];
let currentDiceValue = 0;
let diceRolled = false;

function clamp(v, min = 1, max = 15) {
    return Math.min(Math.max(v, min), max);
}

/* 3. CORE FUNCTIONS */
/* 3. CORE FUNCTIONS */
window.addEventListener('DOMContentLoaded', () => {
    const board = document.querySelector('.Ludo');
    const rollBtn = document.getElementById('Roll');
    // Ensure this div exists in your HTML!
    const diceDisplay = document.getElementById('diceValue') || rollBtn; 

    function renderBoard() {
        // Clear existing cells once to avoid stacking thousands of divs
        board.querySelectorAll('.path-cell').forEach(c => c.remove());
        
        path.forEach(({ row, col }) => createCell(row, col));
        homeStretches.forEach(({ row, col, color }) => createCell(row, col, color));
        
        const safeZones = [
            { row: 14, col: 7, color: '#f44336', label: '★' }, 
            { row: 7, col: 2, color: '#2196f3', label: '★' },
            { row: 2, col: 9, color: '#ffeb3b', label: '★' }, 
            { row: 9, col: 14, color: '#4caf50', label: '★' }
        ];
        safeZones.forEach(({ row, col, color, label }) => createCell(row, col, color, label));
    }

    function createCell(r, c, bgColor = 'white', text = '') {
        const cell = document.createElement('div');
        cell.classList.add('path-cell');
        // Force the cell into the exact grid coordinate
        cell.style.gridRow = r;
        cell.style.gridColumn = c;
        cell.style.backgroundColor = bgColor;
        if (text) cell.textContent = text;
        board.appendChild(cell);
    }

    function renderTokens() {
    document.querySelectorAll('.token').forEach(t => t.remove());

    Object.keys(players).forEach(color => {
        players[color].tokens.forEach((token, index) => {
            const tokenElement = document.createElement('div');
            tokenElement.classList.add('token', color);
            
            if (color === currentPlayer && diceRolled) {
                tokenElement.classList.add('active'); // Add your pulse animation here
            }

            if (token.pos === -1) {
                // HOME POSITION
                const homeBase = document.querySelector(`.${color}-home .inner`);
                // Use children[index] to put the 4 tokens in their 4 specific circles
                if (homeBase && homeBase.children[index]) {
                    homeBase.children[index].appendChild(tokenElement);
                }
            } else {
                // PATH POSITION
                const coord = path[token.pos]; 
                if (coord) {
                    // FORCE the token to the exact grid cell from your path data
                    tokenElement.style.gridRow = coord.row;
                    tokenElement.style.gridColumn = coord.col;
                    tokenElement.style.position = "static"; // Reset position to work with grid
                    tokenElement.style.margin = "auto";
                    board.appendChild(tokenElement);
                }
            }
            tokenElement.onclick = () => handleMove(color, index);
        });
    });
}

    function handleMove(color, tokenIdx) {
    if (color !== currentPlayer || !diceRolled) return;

    let token = players[color].tokens[tokenIdx];

    if (token.pos === -1) {
        if (currentDiceValue === 6) {
            token.pos = players[color].startIdx;
            // Don't switch players, let them roll again
            diceRolled = false; 
            renderTokens();
            document.getElementById('Roll').textContent = "Roll Again!";
        }
    } else {
        // Calculate next position
        let nextPos = token.pos + currentDiceValue;
        
        // Ensure the token loops around the board array correctly
        token.pos = nextPos % path.length; 

        finishTurn(currentDiceValue === 6);
    }
}

    function finishTurn(extraTurn) {
        diceRolled = false;
        renderTokens();
        if (!extraTurn) {
            const idx = playerOrder.indexOf(currentPlayer);
            currentPlayer = playerOrder[(idx + 1) % 4];
            diceDisplay.textContent = `${currentPlayer.toUpperCase()}'s Turn`;
        } else {
            diceDisplay.textContent = "Roll Again!";
        }
    }

    rollBtn.onclick = () => {
        if (diceRolled) return;
        
        currentDiceValue = Math.floor(Math.random() * 6) + 1;
        diceRolled = true;

        // Show value directly on the button if diceDisplay isn't found
        rollBtn.textContent = `Rolled: ${currentDiceValue}`;

        const canMove = players[currentPlayer].tokens.some(t => 
            (t.pos !== -1) || (t.pos === -1 && currentDiceValue === 6)
        );

        if (!canMove) {
            setTimeout(() => {
                rollBtn.textContent = "No Moves!";
                setTimeout(() => finishTurn(false), 1000);
            }, 3000);
        } else {
            renderTokens(); // Highlights tokens that can move
        }
    };

    renderBoard();
    renderTokens();
});