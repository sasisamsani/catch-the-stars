
const canvas = document.getElementById("gameCanvas");
const ctx = canvas.getContext("2d");



const player = {
    x: 400,
    y: canvas.height - 70,
    width: 100,
    height: 35,
    speed: 7,
    velocityX: 0,
    acceleration: 0.6
};

const initialStarSpeed = 3;

let star = {
    x: 400,
    y: 0,
    size: 18,
    speed: initialStarSpeed
};


let score = 0;
let lives = 3;
let gameOver = false;

let leftPressed = false;
let rightPressed = false;


document.addEventListener("keydown", function (e) {

    if (e.key === "ArrowLeft") {
        leftPressed = true;
        e.preventDefault();
    }

    if (e.key === "ArrowRight") {
        rightPressed = true;
        e.preventDefault();
    }
});

document.addEventListener("keyup", function (e) {

    if (e.key === "ArrowLeft") {
        leftPressed = false;
    }

    if (e.key === "ArrowRight") {
        rightPressed = false;
    }
});

window.addEventListener("blur", function () {
    leftPressed = false;
    rightPressed = false;
});


function drawBackground() {

    let gradient = ctx.createLinearGradient(
        0, 0, 0, canvas.height
    );

    gradient.addColorStop(0, "#071952");
    gradient.addColorStop(0.5, "#088395");
    gradient.addColorStop(1, "#35A29F");

    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // Glowing moon
    ctx.shadowColor = "#FFF3B0";
    ctx.shadowBlur = 35;

    ctx.fillStyle = "#FFF3B0";
    ctx.beginPath();
    ctx.arc(750, 100, 45, 0, Math.PI * 2);
    ctx.fill();

    ctx.shadowBlur = 0;
}


function drawPlayer() {

    // Basket body
    ctx.fillStyle = "#A0522D";
    ctx.fillRect(
        player.x,
        player.y,
        player.width,
        player.height
    );

    // Basket rim
    ctx.fillStyle = "#6B351B";
    ctx.fillRect(
        player.x - 5,
        player.y,
        player.width + 10,
        8
    );

    // Basket weaving
    ctx.strokeStyle = "#D2691E";
    ctx.lineWidth = 2;

    for (let i = 10; i < player.width; i += 20) {
        ctx.beginPath();
        ctx.moveTo(player.x + i, player.y + 8);
        ctx.lineTo(player.x + i, player.y + player.height);
        ctx.stroke();
    }
}


function drawStar() {

    ctx.fillStyle = "#FFD700";
    ctx.shadowColor = "#FFD700";
    ctx.shadowBlur = 15;

    ctx.beginPath();

    for (let i = 0; i < 10; i++) {

        let radius = i % 2 === 0
            ? star.size
            : star.size / 2;

        let angle = i * Math.PI / 5 - Math.PI / 2;

        let x = star.x + Math.cos(angle) * radius;
        let y = star.y + Math.sin(angle) * radius;

        if (i === 0) {
            ctx.moveTo(x, y);
        } else {
            ctx.lineTo(x, y);
        }
    }

    ctx.closePath();
    ctx.fill();

    ctx.shadowBlur = 0;
}



function drawHUD() {

    let scoreX = 20;
    let scoreY = 20;
    ctx.fillStyle = "#ffffff";
    ctx.font = "bold 23px Cambria";
    ctx.textAlign = "left";

    ctx.fillText("⭐ SCORE", scoreX , scoreY + 28);
    ctx.fillStyle = "#FFFFFF";
    ctx.font = "bold 30px Cambria";

    ctx.fillText(score.toString(), scoreX + 18, scoreY + 65);

    let livesX = 10;
    let livesY = 100;

    
    ctx.fillStyle = "#ffffff";
    ctx.font = "bold 23px Cambria";

    ctx.fillText("❤️ LIVES", livesX +8, livesY + 28);

    for (let i = 0; i < 3; i++) {

        ctx.font = "bold 30px Cambria";

        if (i < lives) {
            ctx.fillStyle = "#FF5577";
        } else {
            ctx.fillStyle = "#697683";
        }
        ctx.fillText("♥",livesX + 18 + i * 45,livesY + 67);
    }

    ctx.textAlign = "left";
}




function spawnStar() {

    let basketCenter = player.x + player.width / 2;
    let maxDistance = 250;

    let minX = Math.max(
        0,
        basketCenter - maxDistance
    );

    let maxX = Math.min(
        canvas.width - star.size,
        basketCenter + maxDistance
    );

    star.x = minX + Math.random() * (maxX - minX);
    star.y = 0;
}


function movePlayer(deltaTime = 1) {

    const direction = Number(rightPressed) - Number(leftPressed);
    const targetVelocity = direction * player.speed;

    if (player.velocityX < targetVelocity) {
        player.velocityX = Math.min(
            player.velocityX + player.acceleration * deltaTime,
            targetVelocity
        );
    } else if (player.velocityX > targetVelocity) {
        player.velocityX = Math.max(
            player.velocityX - player.acceleration * deltaTime,
            targetVelocity
        );
    }

    player.x += player.velocityX * deltaTime;

    // Left boundary
    if (player.x < 0) {
        player.x = 0;
        player.velocityX = 0;
    }

    // Right boundary
    if (player.x + player.width > canvas.width) {
        player.x = canvas.width - player.width;
        player.velocityX = 0;
    }
}


function update(deltaTime = 1) {

    if (gameOver) return;

    movePlayer(deltaTime);

    let previousStarY = star.y;

    // Falling star
    star.y += star.speed * deltaTime;
    let crossedBasket =
        previousStarY + star.size <= player.y &&
        star.y + star.size >= player.y;

    let horizontalOverlap =
        star.x + star.size >= player.x &&
        star.x - star.size <= player.x + player.width;

    if (crossedBasket && horizontalOverlap) {

        score++;
        star.speed = Math.min(
            star.speed + 0.5,3
        );

        spawnStar();
    }
    if (star.y - star.size > canvas.height) {

        lives--;

        if (lives <= 0) {
            gameOver = true;
        } else {
            spawnStar();
        }
    }
}


function drawGame() {
    drawBackground();
    drawPlayer();
    drawStar();
    drawHUD();
}

function drawGameOver() {

    ctx.fillStyle = "rgba(0, 0, 0, 0.6)";
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    ctx.fillStyle = "white";
    ctx.textAlign = "center";

    ctx.font = "50px Arial";
    ctx.fillText(
        "GAME OVER",
        canvas.width / 2,
        canvas.height / 2
    );

    ctx.font = "30px Arial";
    ctx.fillText(
        "Final Score: " + score,
        canvas.width / 2,
        canvas.height / 2 + 50
    );

    ctx.textAlign = "left";
}


function restartGame() {

    score = 0;
    lives = 3;
    gameOver = false;

    // Reset player
    player.x = (canvas.width - player.width) / 2;
    player.velocityX = 0;

    leftPressed = false;
    rightPressed = false;

    // Reset star speed
    star.speed = initialStarSpeed;

    spawnStar();
}


let lastTime = 0;

function gameLoop(timestamp) {

    let deltaTime = lastTime === 0 ? 1 : (timestamp - lastTime) / 16.67;
    lastTime = timestamp;

    deltaTime = Math.min(deltaTime, 3);

    if (!gameOver) {
        update(deltaTime);
    }

    drawGame();

    if (gameOver) {
        drawGameOver();
    }

    requestAnimationFrame(gameLoop);
}

requestAnimationFrame(gameLoop);
