// --- CẤU HÌNH CƠ BẢN ---
const canvas = document.getElementById('gomoku-canvas');
const ctx = canvas.getContext('2d');
const boardWrapper = document.getElementById('board-wrapper');

const ROWS = 100;
const COLS = 100;
let cellSize = 30; // Kích thước 1 ô cờ (có thể thay đổi khi zoom)

// --- TRẠNG THÁI TRÒ CHƠI ---
let board = []; // Mảng 2 chiều lưu trữ bàn cờ (0: trống, 1: X, 2: O)
let currentPlayer = 1; // 1 là X, 2 là O
let isGameOver = false;
let winningCells = []; // Lưu tọa độ 5 ô chiến thắng để tô sáng
let hoverRow = -1;
let hoverCol = -1;
let moveCount = 0;

// Điểm số
let scoreX = 0;
let scoreO = 0;
let scoreDraw = 0;

// --- MÀU SẮC & GIAO DIỆN ---
const colorGrid = '#333333';
const colorX = '#00f3ff';
const colorO = '#ff007c';
const colorHighlight = 'rgba(255, 255, 0, 0.4)'; // Màu nền ô chiến thắng

// --- KHỞI TẠO BÀN CỜ ---
function initGame() {
    board = Array.from({ length: ROWS }, () => Array(COLS).fill(0));
    currentPlayer = 1;
    isGameOver = false;
    winningCells = [];
    moveCount = 0;
    updateTurnIndicator();
    document.getElementById('victory-notification').classList.add('hidden');
    resizeCanvas();
    
    // Tự động cuộn ra giữa bàn cờ khi bắt đầu
    setTimeout(() => {
        boardWrapper.scrollLeft = (canvas.width - boardWrapper.clientWidth) / 2;
        boardWrapper.scrollTop = (canvas.height - boardWrapper.clientHeight) / 2;
    }, 100);
}

// Cập nhật kích thước Canvas dựa trên mức Zoom
function resizeCanvas() {
    canvas.width = COLS * cellSize;
    canvas.height = ROWS * cellSize;
    draw();
}

// --- VẼ ĐỒ HỌA TRÊN CANVAS ---
function draw() {
    // Xóa toàn bộ canvas
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    // Vẽ lưới bàn cờ
    ctx.beginPath();
    ctx.strokeStyle = colorGrid;
    ctx.lineWidth = 1;
    for (let i = 0; i <= COLS; i++) {
        ctx.moveTo(i * cellSize, 0);
        ctx.lineTo(i * cellSize, canvas.height);
    }
    for (let i = 0; i <= ROWS; i++) {
        ctx.moveTo(0, i * cellSize);
        ctx.lineTo(canvas.width, i * cellSize);
    }
    ctx.stroke();

    // Vẽ ô tô sáng nếu có người thắng
    if (winningCells.length > 0) {
        ctx.fillStyle = colorHighlight;
        for (const [r, c] of winningCells) {
            ctx.fillRect(c * cellSize, r * cellSize, cellSize, cellSize);
        }
    }

    // Vẽ quân cờ đã đánh
    for (let r = 0; r < ROWS; r++) {
        for (let c = 0; c < COLS; c++) {
            if (board[r][c] === 1) drawX(r, c, colorX);
            else if (board[r][c] === 2) drawO(r, c, colorO);
        }
    }

    // Vẽ hiệu ứng hover (bóng mờ quân cờ chuẩn bị đánh)
    if (!isGameOver && hoverRow >= 0 && hoverCol >= 0 && board[hoverRow][hoverCol] === 0) {
        ctx.globalAlpha = 0.3; // Làm mờ
        if (currentPlayer === 1) drawX(hoverRow, hoverCol, colorX);
        else drawO(hoverRow, hoverCol, colorO);
        ctx.globalAlpha = 1.0; // Khôi phục độ nét
        
        // Đánh dấu viền ô đang trỏ chuột
        ctx.fillStyle = 'rgba(255, 255, 255, 0.1)';
        ctx.fillRect(hoverCol * cellSize, hoverRow * cellSize, cellSize, cellSize);
    }
}

// Hàm vẽ quân X
function drawX(r, c, color) {
    const padding = cellSize * 0.25; // Khoảng cách từ viền ô đến quân cờ
    const x = c * cellSize;
    const y = r * cellSize;
    
    ctx.beginPath();
    ctx.strokeStyle = color;
    ctx.lineWidth = 3;
    ctx.lineCap = 'round';
    
    // Vẽ chéo 1
    ctx.moveTo(x + padding, y + padding);
    ctx.lineTo(x + cellSize - padding, y + cellSize - padding);
    // Vẽ chéo 2
    ctx.moveTo(x + cellSize - padding, y + padding);
    ctx.lineTo(x + padding, y + cellSize - padding);
    
    ctx.stroke();
    // Tạo hiệu ứng Neon
    ctx.shadowBlur = 10;
    ctx.shadowColor = color;
    ctx.stroke();
    ctx.shadowBlur = 0; // Reset
}

// Hàm vẽ quân O
function drawO(r, c, color) {
    const radius = cellSize * 0.25;
    const centerX = c * cellSize + cellSize / 2;
    const centerY = r * cellSize + cellSize / 2;

    ctx.beginPath();
    ctx.strokeStyle = color;
    ctx.lineWidth = 3;
    ctx.arc(centerX, centerY, radius, 0, Math.PI * 2);
    
    ctx.stroke();
    // Tạo hiệu ứng Neon
    ctx.shadowBlur = 10;
    ctx.shadowColor = color;
    ctx.stroke();
    ctx.shadowBlur = 0; // Reset
}

// --- XỬ LÝ SỰ KIỆN CHUỘT ---
canvas.addEventListener('mousemove', (e) => {
    if (isGameOver) return;
    const rect = canvas.getBoundingClientRect();
    const mouseX = e.clientX - rect.left;
    const mouseY = e.clientY - rect.top;

    // Tính toán tọa độ hàng/cột dựa trên vị trí chuột
    const newHoverC = Math.floor(mouseX / cellSize);
    const newHoverR = Math.floor(mouseY / cellSize);

    // Chỉ vẽ lại khi chuột sang ô mới để tối ưu hiệu năng
    if (newHoverR !== hoverRow || newHoverC !== hoverCol) {
        hoverRow = newHoverR;
        hoverCol = newHoverC;
        draw();
    }
});

canvas.addEventListener('mouseout', () => {
    hoverRow = -1;
    hoverCol = -1;
    draw();
});

canvas.addEventListener('click', (e) => {
    if (isGameOver) return;
    
    const rect = canvas.getBoundingClientRect();
    const mouseX = e.clientX - rect.left;
    const mouseY = e.clientY - rect.top;
    
    const c = Math.floor(mouseX / cellSize);
    const r = Math.floor(mouseY / cellSize);

    // Nếu nhấp ra ngoài bàn cờ hoặc ô đã có quân -> bỏ qua
    if (r < 0 || r >= ROWS || c < 0 || c >= COLS || board[r][c] !== 0) return;

    // Đặt quân cờ
    board[r][c] = currentPlayer;
    moveCount++;

    // Kiểm tra chiến thắng (Chỉ kiểm tra xung quanh ô vừa đánh - Rất nhanh)
    const winPath = checkWin(r, c, currentPlayer);
    
    if (winPath) {
        winningCells = winPath;
        isGameOver = true;
        handleWin(currentPlayer);
    } else if (moveCount === ROWS * COLS) {
        isGameOver = true;
        handleDraw();
    } else {
        // Đổi lượt
        currentPlayer = currentPlayer === 1 ? 2 : 1;
        updateTurnIndicator();
    }
    draw();
});

// --- THUẬT TOÁN KIỂM TRA CHIẾN THẮNG ---
function checkWin(r, c, player) {
    // 4 hướng: Ngang, Dọc, Chéo chính, Chéo phụ
    const directions = [
        [[0, -1], [0, 1]],   // Ngang
        [[-1, 0], [1, 0]],   // Dọc
        [[-1, -1], [1, 1]],  // Chéo chính
        [[-1, 1], [1, -1]]   // Chéo phụ
    ];

    for (let dir of directions) {
        let count = 1;
        let path = [[r, c]];

        // Kiểm tra 2 chiều của mỗi hướng
        for (let i = 0; i < 2; i++) {
            const dr = dir[i][0];
            const dc = dir[i][1];
            let nr = r + dr;
            let nc = c + dc;

            while (nr >= 0 && nr < ROWS && nc >= 0 && nc < COLS && board[nr][nc] === player) {
                count++;
                path.push([nr, nc]);
                nr += dr;
                nc += dc;
            }
        }

        if (count >= 5) {
            return path; // Trả về mảng chứa 5 tọa độ ô chiến thắng
        }
    }
    return null;
}

// --- XỬ LÝ KẾT QUẢ & CẬP NHẬT UI ---
function handleWin(player) {
    const noti = document.getElementById('victory-notification');
    const msg = document.getElementById('winner-message');
    
    if (player === 1) {
        scoreX++;
        document.getElementById('score-x').innerText = scoreX;
        msg.innerText = 'Người chơi X Chiến Thắng!';
        msg.style.color = colorX;
        msg.style.textShadow = `0 0 10px ${colorX}`;
        noti.style.borderColor = colorX;
    } else {
        scoreO++;
        document.getElementById('score-o').innerText = scoreO;
        msg.innerText = 'Người chơi O Chiến Thắng!';
        msg.style.color = colorO;
        msg.style.textShadow = `0 0 10px ${colorO}`;
        noti.style.borderColor = colorO;
    }
    noti.classList.remove('hidden');
}

function handleDraw() {
    scoreDraw++;
    document.getElementById('score-draw').innerText = scoreDraw;
    const noti = document.getElementById('victory-notification');
    const msg = document.getElementById('winner-message');
    msg.innerText = 'Trận đấu Hòa!';
    msg.style.color = 'white';
    msg.style.textShadow = 'none';
    noti.style.borderColor = 'white';
    noti.classList.remove('hidden');
}

function updateTurnIndicator() {
    const turnSpan = document.getElementById('current-turn');
    if (currentPlayer === 1) {
        turnSpan.innerText = 'X';
        turnSpan.className = 'player-x';
    } else {
        turnSpan.innerText = 'O';
        turnSpan.className = 'player-o';
    }
}

// --- CÁC NÚT ĐIỀU KHIỂN ---
document.getElementById('btn-new-game').addEventListener('click', initGame);
document.getElementById('btn-play-again').addEventListener('click', initGame);

document.getElementById('btn-reset-score').addEventListener('click', () => {
    scoreX = 0; scoreO = 0; scoreDraw = 0;
    document.getElementById('score-x').innerText = 0;
    document.getElementById('score-o').innerText = 0;
    document.getElementById('score-draw').innerText = 0;
    initGame();
});

document.getElementById('btn-zoom-in').addEventListener('click', () => {
    if (cellSize < 60) {
        cellSize += 5;
        resizeCanvas();
    }
});

document.getElementById('btn-zoom-out').addEventListener('click', () => {
    if (cellSize > 15) {
        cellSize -= 5;
        resizeCanvas();
    }
});

// Khởi chạy game khi web vừa load xong
initGame();