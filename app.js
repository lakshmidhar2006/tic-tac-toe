
const cells = document.querySelectorAll('.cell');
const endgameMessage = document.getElementById('endgame-message');
const messageText = document.getElementById('message-text');
const restartButton = document.getElementById('restartButton');

const humanPlayer = 'X';
const aiPlayer = 'O';

let origBoard;

// --- Winning Combinations ---
const winCombos = [
    [0, 1, 2],
    [3, 4, 5],
    [6, 7, 8],
    [0, 3, 6],
    [1, 4, 7],
    [2, 5, 8],
    [0, 4, 8],
    [2, 4, 6]
];

// --- Start the Game ---
startGame();

function startGame() {
    // Hide the endgame message
    endgameMessage.classList.add('hidden');
    
    // Create an array [0, 1, 2, 3, 4, 5, 6, 7, 8]
    origBoard = Array.from(Array(9).keys()); 
    
    // Clear all cells in the UI
    cells.forEach(cell => {
        cell.innerText = '';
        cell.classList.remove(humanPlayer.toLowerCase());
        cell.classList.remove(aiPlayer.toLowerCase());
        cell.addEventListener('click', handleTurn, { once: true });
    });

    restartButton.addEventListener('click', startGame);
}

// --- Handle a Player's Turn ---
function handleTurn(event) {
    const cellId = event.target.dataset.cellIndex;
    
    // 1. Human Player's move
    if (typeof origBoard[cellId] === 'number') {
        turn(cellId, humanPlayer);
        
        // 2. Check for tie after human's move
        if (!checkWin(origBoard, humanPlayer) && checkTie()) {
            return; // Exit if it's a tie
        }

        // 3. AI Player's move (if game is not over)
        // We use a small delay for a more natural feel
        setTimeout(() => {
            if (!checkWin(origBoard, humanPlayer) && !checkTie()) {
                const bestSpot = minimax(origBoard, aiPlayer).index;
                turn(bestSpot, aiPlayer);
                checkWin(origBoard, aiPlayer); // Check for AI win
            }
        }, 300); // 300ms delay
    }
}

// --- Place a mark on the board ---
function turn(cellId, player) {
    // Update the internal board state
    origBoard[cellId] = player;
    
    // Update the UI
    const cell = document.querySelector(`.cell[data-cell-index='${cellId}']`);
    cell.innerText = player;
    cell.classList.add(player.toLowerCase());
    
    // Remove the click listener so this cell can't be clicked again
    cell.removeEventListener('click', handleTurn, { once: true });

    // Check for a win
    let gameWon = checkWin(origBoard, player);
    if (gameWon) {
        gameOver(gameWon);
    }
}

// --- Check for a Winner ---
function checkWin(board, player) {
    // Find all indexes on the board that the player has played
    let plays = board.reduce((acc, currentVal, index) => 
        (currentVal === player) ? acc.concat(index) : acc, []);
    
    let gameWon = null;
    // Iterate through all possible winning combinations
    for (let [index, win] of winCombos.entries()) {
        // 'every' checks if all elements in 'win' array are present in 'plays' array
        if (win.every(elem => plays.indexOf(elem) > -1)) {
            gameWon = { index: index, player: player };
            break;
        }
    }
    return gameWon;
}

// --- Check for a Tie ---
function checkTie() {
    if (emptySquares().length === 0) {
        // No winner and no empty squares = Tie
        cells.forEach(cell => {
            cell.removeEventListener('click', handleTurn, { once: true });
        });
        declareWinner("It's a Tie!");
        return true;
    }
    return false;
}

// --- Find all empty squares ---
function emptySquares() {
    // Filter the board to find all cells that are still numbers (not 'X' or 'O')
    return origBoard.filter(s => typeof s === 'number');
}

// --- End the Game ---
function gameOver(gameWon) {
    // Remove all click listeners
    cells.forEach(cell => {
        cell.removeEventListener('click', handleTurn, { once: true });
    });
    
    const message = gameWon.player === humanPlayer ? "You Win!" : "You Lose!";
    declareWinner(message);
}

// --- Show the End Game Message ---
function declareWinner(message) {
    endgameMessage.classList.remove('hidden');
    messageText.innerText = message;
}

// ===============================================
// --- THE AI (MINIMAX ALGORITHM) ---
// This is the part to study for your viva!
// ===============================================

function minimax(newBoard, player) {
    // 1. Find all available (empty) spots
    const availSpots = emptySquares(newBoard);

    // 2. BASE CASES (Check for terminal states: win, lose, or tie)
    
    // Check if Human (opponent) has won
    if (checkWin(newBoard, humanPlayer)) {
        return { score: -10 }; // AI loses
    } 
    // Check if AI has won
    else if (checkWin(newBoard, aiPlayer)) {
        return { score: 10 }; // AI wins
    } 
    // Check for a Tie (no more available spots)
    else if (availSpots.length === 0) {
        return { score: 0 }; // Tie
    }

    // 3. RECURSION (Explore all possible moves)
    
    // Array to store all possible moves and their scores
    const moves = [];

    // Loop through all available spots
    for (let i = 0; i < availSpots.length; i++) {
        // Create a 'move' object to store the index and score
        const move = {};
        move.index = newBoard[availSpots[i]]; // Store the spot's index (e.g., 4)

        // --- Make the move ---
        newBoard[availSpots[i]] = player; // Place the current player's mark

        // --- Recursively call minimax for the *other* player ---
        if (player === aiPlayer) {
            // If AI just played, call minimax for the Human
            const result = minimax(newBoard, humanPlayer);
            move.score = result.score;
        } else {
            // If Human just played, call minimax for the AI
            const result = minimax(newBoard, aiPlayer);
            move.score = result.score;
        }

        // --- Undo the move ---
        // After getting the score, reset the spot to empty
        newBoard[availSpots[i]] = move.index;

        // Add the move object to the moves array
        moves.push(move);
    }

    // 4. CHOOSE THE BEST MOVE
    
    let bestMove;

    if (player === aiPlayer) {
        // AI is the 'maximizing' player
        // It wants the move with the HIGHEST score
        let bestScore = -Infinity;
        for (let i = 0; i < moves.length; i++) {
            if (moves[i].score > bestScore) {
                bestScore = moves[i].score;
                bestMove = moves[i];
            }
        }
    } else {
        // Human is the 'minimizing' player
        // The AI assumes the human will play optimally
        // It finds the move with the LOWEST score (worst for AI)
        let bestScore = Infinity;
        for (let i = 0; i < moves.length; i++) {
            if (moves[i].score < bestScore) {
                bestScore = moves[i].score;
                bestMove = moves[i];
            }
        }
    }

    // Return the best move object (e.g., { index: 4, score: 10 })
    return bestMove;
}