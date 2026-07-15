document.addEventListener('DOMContentLoaded', () => {
    // --- Game State Variables ---
    const state = {
        mode: 'pvp',          // 'pvp' or 'pve'
        difficulty: 'easy',   // 'easy', 'medium', 'hard'
        player1Mark: 'X',     // 'X' or 'O'
        player2Mark: 'O',     // opposite of player1Mark
        
        player1Name: 'Player 1',
        player2Name: 'Player 2',

        board: Array(9).fill(null), // flat 3x3 board array
        currentTurn: 'X',           // 'X' or 'O'
        gameActive: false,
        movesCount: 0,

        // Score Statistics (in-session only, no persistence)
        stats: {
            p1Score: 0,
            p2Score: 0,
            drawsScore: 0,
            totalMatches: 0,
            lastWinner: null // 'P1', 'P2', 'Draw', or null
        }
    };

    // --- DOM Elements ---
    // Screens
    const welcomeScreen = document.getElementById('welcome-screen');
    const setupScreen = document.getElementById('setup-screen');
    const gameScreen = document.getElementById('game-screen');
    
    // Theme Toggle
    const themeToggleBtn = document.getElementById('theme-toggle-btn');
    const themeToggleText = document.getElementById('theme-toggle-text');
    
    // Screen 1: Welcome button
    const btnWelcomeStart = document.getElementById('btn-welcome-start');

    // Screen 2: Setup elements
    const opponentPvpBtn = document.getElementById('opponent-btn-pvp');
    const opponentPveBtn = document.getElementById('opponent-btn-pve');
    const symbolBtnX = document.getElementById('symbol-btn-x');
    const symbolBtnO = document.getElementById('symbol-btn-o');
    const btnStartMatch = document.getElementById('btn-start-match');

    // Screen 3: Gameplay UI elements
    const playCardP1 = document.getElementById('play-card-p1');
    const playCardP2 = document.getElementById('play-card-p2');
    const avatarP1 = document.getElementById('play-avatar-p1');
    const avatarP2 = document.getElementById('play-avatar-p2');
    const symbolP1 = document.getElementById('play-symbol-p1');
    const symbolP2 = document.getElementById('play-symbol-p2');
    const scoreP1 = document.getElementById('play-score-p1');
    const scoreP2 = document.getElementById('play-score-p2');
    const scoreDraws = document.getElementById('play-score-draws');
    
    const currentTurnDisplay = document.getElementById('current-turn-display');
    const lastWinnerDisplay = document.getElementById('last-winner-display');
    const gameBoard = document.getElementById('game-board');

    const btnNewGame = document.getElementById('btn-new-game');
    const btnResetScore = document.getElementById('btn-reset-score');
    const btnBackMenu = document.getElementById('btn-back-menu');

    // Modals
    const pvpSetupModal = document.getElementById('pvp-setup-modal');
    const pveSetupModal = document.getElementById('pve-setup-modal');
    const resultModal = document.getElementById('result-modal');

    // Modal Setup Inputs
    const pvpP1Name = document.getElementById('pvp-p1-name');
    const pvpP2Name = document.getElementById('pvp-p2-name');
    const pveP1Name = document.getElementById('pve-p1-name');
    const pveDifficulty = document.getElementById('pve-difficulty');

    // Modal Setup Buttons
    const modalPvpContinue = document.getElementById('modal-pvp-continue');
    const modalPvpCancel = document.getElementById('modal-pvp-cancel');
    const modalPveContinue = document.getElementById('modal-pve-continue');
    const modalPveCancel = document.getElementById('modal-pve-cancel');

    // Result Modal Details
    const modalEmoji = document.getElementById('modal-emoji');
    const modalResultTitle = document.getElementById('modal-result-title');
    const modalSubtitle = document.getElementById('modal-subtitle');
    const modalPointTag = document.getElementById('modal-point-tag');
    const modalBtnMenu = document.getElementById('modal-btn-menu');
    const modalBtnAgain = document.getElementById('modal-btn-again');

    // --- Theme Control ---
    function setTheme(themeName) {
        if (themeName === 'dark') {
            document.body.classList.replace('light-theme', 'dark-theme');
            if (!document.body.classList.contains('dark-theme')) {
                document.body.classList.add('dark-theme');
            }
            if (themeToggleText) themeToggleText.textContent = '☀️ Light';
        } else {
            document.body.classList.replace('dark-theme', 'light-theme');
            if (!document.body.classList.contains('light-theme')) {
                document.body.classList.add('light-theme');
            }
            if (themeToggleText) themeToggleText.textContent = '🌙 Dark';
        }
    }

    themeToggleBtn.addEventListener('click', () => {
        const currentTheme = document.body.classList.contains('dark-theme') ? 'dark' : 'light';
        setTheme(currentTheme === 'dark' ? 'light' : 'dark');
    });

    // --- Screen Navigation & Setup Control ---
    function setupFormEventListeners() {
        // Welcome Start Click
        btnWelcomeStart.addEventListener('click', () => {
            welcomeScreen.classList.remove('active');
            setupScreen.classList.add('active');
        });

        // Opponent selectors (Interactive Card Highlights)
        opponentPvpBtn.addEventListener('click', () => {
            opponentPvpBtn.classList.add('active');
            opponentPveBtn.classList.remove('active');
            state.mode = 'pvp';
        });

        opponentPveBtn.addEventListener('click', () => {
            opponentPveBtn.classList.add('active');
            opponentPvpBtn.classList.remove('active');
            state.mode = 'pve';
        });

        // Symbol selectors (Large Cards)
        symbolBtnX.addEventListener('click', () => {
            symbolBtnX.classList.add('active');
            symbolBtnO.classList.remove('active');
            state.player1Mark = 'X';
            state.player2Mark = 'O';
        });

        symbolBtnO.addEventListener('click', () => {
            symbolBtnO.classList.add('active');
            symbolBtnX.classList.remove('active');
            state.player1Mark = 'O';
            state.player2Mark = 'X';
        });

        // Click Start Match: Opens Setup Dialog Modal
        btnStartMatch.addEventListener('click', () => {
            if (state.mode === 'pvp') {
                pvpP1Name.value = state.player1Name;
                pvpP2Name.value = state.player2Name;
                pvpSetupModal.classList.add('active');
                pvpSetupModal.setAttribute('aria-hidden', 'false');
            } else {
                pveP1Name.value = state.player1Name === 'Player 1' ? 'Player' : state.player1Name;
                pveDifficulty.value = state.difficulty;
                pveSetupModal.classList.add('active');
                pveSetupModal.setAttribute('aria-hidden', 'false');
            }
        });

        // Modal Continue: PVP
        modalPvpContinue.addEventListener('click', () => {
            state.player1Name = pvpP1Name.value.trim() || 'Player 1';
            state.player2Name = pvpP2Name.value.trim() || 'Player 2';
            pvpSetupModal.classList.remove('active');
            pvpSetupModal.setAttribute('aria-hidden', 'true');
            startGame();
        });

        // Modal Cancel: PVP
        modalPvpCancel.addEventListener('click', () => {
            pvpSetupModal.classList.remove('active');
            pvpSetupModal.setAttribute('aria-hidden', 'true');
        });

        // Modal Continue: PVE
        modalPveContinue.addEventListener('click', () => {
            state.player1Name = pveP1Name.value.trim() || 'Player';
            state.player2Name = 'AI Bot';
            state.difficulty = pveDifficulty.value;
            pveSetupModal.classList.remove('active');
            pveSetupModal.setAttribute('aria-hidden', 'true');
            startGame();
        });

        // Modal Cancel: PVE
        modalPveCancel.addEventListener('click', () => {
            pveSetupModal.classList.remove('active');
            pveSetupModal.setAttribute('aria-hidden', 'true');
        });
    }

    // --- Start Game ---
    function startGame() {
        // Initialize board state
        state.board = Array(9).fill(null);
        state.currentTurn = 'X';
        state.movesCount = 0;
        state.gameActive = true;

        // Render UI Scoreboard labels
        avatarP1.textContent = `👤 ${state.player1Name}`;
        avatarP2.textContent = `${state.mode === 'pvp' ? '👤' : '🤖'} ${state.player2Name}`;
        
        symbolP1.textContent = state.player1Mark === 'X' ? '❌' : '⭕';
        symbolP2.textContent = state.player2Mark === 'X' ? '❌' : '⭕';

        buildBoardUI();
        updateScoreboardUI();
        updateTurnDisplayUI();

        // Screen transition
        setupScreen.classList.remove('active');
        gameScreen.classList.add('active');

        // Check if Computer starts (AI is X)
        if (state.mode === 'pve' && state.player2Mark === 'X') {
            triggerAIAction();
        }
    }

    function buildBoardUI() {
        gameBoard.innerHTML = '';
        for (let i = 0; i < 9; i++) {
            const cell = document.createElement('button');
            cell.classList.add('game-cell');
            cell.setAttribute('data-index', i);
            cell.setAttribute('role', 'gridcell');
            cell.setAttribute('aria-label', `Cell ${Math.floor(i / 3) + 1}, ${(i % 3) + 1}`);
            cell.addEventListener('click', () => handleCellClick(i));
            gameBoard.appendChild(cell);
        }
    }

    // --- Game Play Loop ---
    function handleCellClick(index) {
        if (!state.gameActive || state.board[index] !== null) return;

        placeMark(index, state.currentTurn);

        if (checkGameOver(state.currentTurn)) return;

        // Next Turn
        state.currentTurn = state.currentTurn === 'X' ? 'O' : 'X';
        updateTurnDisplayUI();

        // Computer AI Turn
        if (state.mode === 'pve') {
            triggerAIAction();
        }
    }

    function triggerAIAction() {
        disableBoard(true);
        
        // Instant response, no dynamic animation dot delays
        setTimeout(() => {
            if (state.gameActive) {
                makeComputerMove();
            }
            disableBoard(false);
        }, 150);
    }

    function placeMark(index, mark) {
        state.board[index] = mark;
        state.movesCount++;
        
        const cell = gameBoard.children[index];
        cell.textContent = mark === 'X' ? '❌' : '⭕';
        cell.classList.add(mark === 'X' ? 'x-cell' : 'o-cell');
        cell.setAttribute('disabled', 'true');
        cell.setAttribute('aria-label', `Cell filled with ${mark}`);
    }

    function disableBoard(disable) {
        const cells = gameBoard.querySelectorAll('.game-cell');
        cells.forEach(cell => {
            if (disable) {
                cell.setAttribute('disabled', 'true');
            } else {
                const idx = parseInt(cell.getAttribute('data-index'));
                if (state.board[idx] === null && state.gameActive) {
                    cell.removeAttribute('disabled');
                }
            }
        });
    }

    function updateTurnDisplayUI() {
        const isP1 = state.currentTurn === state.player1Mark;
        
        if (state.mode === 'pve' && isP1) {
            currentTurnDisplay.textContent = `✨ Your Turn (${state.currentTurn === 'X' ? '❌' : '⭕'})`;
        } else {
            currentTurnDisplay.textContent = `✨ Current Turn: ${state.currentTurn === 'X' ? '❌' : '⭕'}`;
        }

        // Score highlights active
        if (isP1) {
            playCardP1.classList.add('active');
            playCardP2.classList.remove('active');
        } else {
            playCardP2.classList.add('active');
            playCardP1.classList.remove('active');
        }
    }

    // --- Win & Draw Detection Logic ---
    const WINNING_LINES = [
        [0, 1, 2], [3, 4, 5], [6, 7, 8], // Rows
        [0, 3, 6], [1, 4, 7], [2, 5, 8], // Columns
        [0, 4, 8], [2, 4, 6]             // Diagonals
    ];

    function checkWinner(boardState) {
        for (let line of WINNING_LINES) {
            const [a, b, c] = line;
            if (boardState[a] && boardState[a] === boardState[b] && boardState[a] === boardState[c]) {
                return { winner: boardState[a], line };
            }
        }
        return null;
    }

    function checkGameOver(mark) {
        const winInfo = checkWinner(state.board);

        if (winInfo) {
            // Pulse winning cells statically
            winInfo.line.forEach(idx => {
                gameBoard.children[idx].classList.add('winning-cell');
            });

            state.gameActive = false;
            
            const isP1 = mark === state.player1Mark;
            const winnerName = isP1 ? state.player1Name : state.player2Name;

            state.stats.totalMatches++;
            if (isP1) {
                state.stats.p1Score++;
                state.stats.lastWinner = 'P1';
            } else {
                state.stats.p2Score++;
                state.stats.lastWinner = 'P2';
            }

            updateScoreboardUI();

            setTimeout(() => {
                showResultModal(`🏆 Victory!`, `🎉 ${winnerName} Wins!`, '🏆', true);
            }, 300);

            return true;
        }

        // Draw Detection
        const isFull = state.board.every(cell => cell !== null);
        if (isFull) {
            state.gameActive = false;
            state.stats.totalMatches++;
            state.stats.drawsScore++;
            state.stats.lastWinner = 'Draw';

            updateScoreboardUI();

            setTimeout(() => {
                showResultModal(`🤝 It's a Draw!`, `Nobody wins this round.`, '🤝', false);
            }, 300);

            return true;
        }

        return false;
    }

    function updateScoreboardUI() {
        scoreP1.textContent = state.stats.p1Score;
        scoreP2.textContent = state.stats.p2Score;
        scoreDraws.textContent = state.stats.drawsScore;

        if (state.stats.lastWinner === 'P1') {
            lastWinnerDisplay.textContent = `🏆 Last Winner: ${state.player1Mark === 'X' ? '❌' : '⭕'}`;
        } else if (state.stats.lastWinner === 'P2') {
            lastWinnerDisplay.textContent = `🏆 Last Winner: ${state.player2Mark === 'X' ? '❌' : '⭕'}`;
        } else if (state.stats.lastWinner === 'Draw') {
            lastWinnerDisplay.textContent = `🏆 Last Winner: Draw`;
        } else {
            lastWinnerDisplay.textContent = `🏆 Last Winner: —`;
        }
    }

    // --- Result Modal ---
    function showResultModal(title, subtitle, emoji, isWin) {
        modalResultTitle.textContent = title;
        modalSubtitle.textContent = subtitle;
        modalEmoji.textContent = emoji;
        
        if (isWin) {
            modalPointTag.textContent = '+1 Point Added';
            modalPointTag.style.display = 'inline-block';
        } else {
            modalPointTag.style.display = 'none';
        }
        
        resultModal.setAttribute('aria-hidden', 'false');
        resultModal.classList.add('active');
    }

    function hideResultModal() {
        resultModal.setAttribute('aria-hidden', 'true');
        resultModal.classList.remove('active');
    }

    // --- AI Turn Logic ---
    function makeComputerMove() {
        const aiMark = state.player2Mark;
        const humanMark = state.player1Mark;
        let chosenIdx;

        if (state.difficulty === 'easy') {
            chosenIdx = getEasyMove();
        } else if (state.difficulty === 'medium') {
            chosenIdx = getMediumMove(aiMark, humanMark);
        } else {
            chosenIdx = getHardMove(aiMark, humanMark);
        }

        if (chosenIdx !== undefined && chosenIdx !== -1) {
            placeMark(chosenIdx, aiMark);
            if (checkGameOver(aiMark)) return;

            state.currentTurn = state.player1Mark;
            updateTurnDisplayUI();
        }
    }

    function getEmptyIndices(boardState) {
        return boardState.reduce((acc, cell, idx) => {
            if (cell === null) acc.push(idx);
            return acc;
        }, []);
    }

    function getEasyMove() {
        const empties = getEmptyIndices(state.board);
        if (empties.length === 0) return -1;
        return empties[Math.floor(Math.random() * empties.length)];
    }

    function getMediumMove(aiMark, humanMark) {
        const empties = getEmptyIndices(state.board);

        // 1. Win
        for (let idx of empties) {
            state.board[idx] = aiMark;
            const isWin = checkWinner(state.board) !== null;
            state.board[idx] = null;
            if (isWin) return idx;
        }

        // 2. Block
        for (let idx of empties) {
            state.board[idx] = humanMark;
            const isWin = checkWinner(state.board) !== null;
            state.board[idx] = null;
            if (isWin) return idx;
        }

        // 3. Center
        if (state.board[4] === null) return 4;

        // 4. Random
        return getEasyMove();
    }

    function getHardMove(aiMark, humanMark) {
        const empties = getEmptyIndices(state.board);
        if (empties.length === 0) return -1;

        // Win pre-check
        for (let idx of empties) {
            state.board[idx] = aiMark;
            const isWin = checkWinner(state.board) !== null;
            state.board[idx] = null;
            if (isWin) return idx;
        }

        // Block pre-check
        for (let idx of empties) {
            state.board[idx] = humanMark;
            const isWin = checkWinner(state.board) !== null;
            state.board[idx] = null;
            if (isWin) return idx;
        }

        let bestScore = -Infinity;
        let bestMoves = [];

        for (let idx of empties) {
            state.board[idx] = aiMark;
            let score = minimax(state.board, 0, false, aiMark, humanMark);
            state.board[idx] = null;

            if (score > bestScore) {
                bestScore = score;
                bestMoves = [idx];
            } else if (score === bestScore) {
                bestMoves.push(idx);
            }
        }

        return bestMoves[Math.floor(Math.random() * bestMoves.length)];
    }

    function minimax(tempBoard, depth, isMax, aiMark, humanMark) {
        const winInfo = checkWinner(tempBoard);
        if (winInfo) {
            return winInfo.winner === aiMark ? (10 - depth) : (-10 + depth);
        }
        
        const empties = getEmptyIndices(tempBoard);
        if (empties.length === 0) return 0;

        if (isMax) {
            let maxEval = -Infinity;
            for (let idx of empties) {
                tempBoard[idx] = aiMark;
                let score = minimax(tempBoard, depth + 1, false, aiMark, humanMark);
                tempBoard[idx] = null;
                maxEval = Math.max(maxEval, score);
            }
            return maxEval;
        } else {
            let minEval = Infinity;
            for (let idx of empties) {
                tempBoard[idx] = humanMark;
                let score = minimax(tempBoard, depth + 1, true, aiMark, humanMark);
                tempBoard[idx] = null;
                minEval = Math.min(minEval, score);
            }
            return minEval;
        }
    }

    function resetScore() {
        state.stats = {
            p1Score: 0,
            p2Score: 0,
            drawsScore: 0,
            totalMatches: 0,
            lastWinner: null
        };
        updateScoreboardUI();
    }

    // --- Control Event Handlers ---
    function setupControlEventListeners() {
        // Reset score
        btnResetScore.addEventListener('click', () => {
            if (confirm('Are you sure you want to reset the scoreboard?')) {
                resetScore();
            }
        });

        // Exit back to menu
        btnBackMenu.addEventListener('click', () => {
            if (confirm('Exit match and return to setup menu? Current game score will be kept.')) {
                exitToSetupMenu();
            }
        });

        // New game
        btnNewGame.addEventListener('click', () => {
            startGame();
        });

        // Modal Actions
        modalBtnAgain.addEventListener('click', () => {
            hideResultModal();
            startGame();
        });

        modalBtnMenu.addEventListener('click', () => {
            hideResultModal();
            exitToSetupMenu();
        });
    }

    function exitToSetupMenu() {
        gameScreen.classList.remove('active');
        setupScreen.classList.add('active');
    }

    // --- Initializer Run ---
    setTheme('dark'); // Default
    setupFormEventListeners();
    setupControlEventListeners();
});
