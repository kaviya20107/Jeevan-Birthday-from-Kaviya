// ============================================================
// JEEVAN // BIRTHDAY PROTOCOL
// 7 SHOTS • 7 MESSAGES • GLITTER • HEARTS
// ============================================================

const canvas = document.getElementById("gameCanvas");
const ctx = canvas.getContext("2d");


// ============================================================
// SCREENS
// ============================================================

const loadingScreen =
    document.getElementById("loadingScreen");

const mainMenu =
    document.getElementById("mainMenu");

const missionIntro =
    document.getElementById("missionIntro");

const birthdayScreen =
    document.getElementById("birthdayScreen");

const gameHUD =
    document.getElementById("gameHUD");

const mobileControls =
    document.getElementById("mobileControls");


// ============================================================
// BUTTONS
// ============================================================

const startGameButton =
    document.getElementById("startGameButton");

const launchButton =
    document.getElementById("launchButton");


// ============================================================
// HUD
// ============================================================

const scoreDisplay =
    document.getElementById("score");

const missionDisplay =
    document.getElementById("mission");

const livesDisplay =
    document.getElementById("lives");


// ============================================================
// GAME VARIABLES
// ============================================================

let gameRunning = false;

let score = 0;

let shotsCompleted = 0;

const TOTAL_SHOTS = 9;

let bullets = [];

let target = null;

let particles = [];

let stars = [];

let keys = {};

let messageTimer = null;

let finalScreenShown = false;


// ============================================================
// CANVAS
// ============================================================

function resizeCanvas() {

    canvas.width =
        window.innerWidth;

    canvas.height =
        window.innerHeight;

    if (
        gameRunning &&
        target
    ) {

        keepTargetInsideScreen();

    }

}

window.addEventListener(
    "resize",
    resizeCanvas
);

resizeCanvas();


// ============================================================
// LOADING
// ============================================================

let loadingProgress = 0;

const loadingBar =
    document.getElementById(
        "loadingBar"
    );

const loadingText =
    document.getElementById(
        "loadingText"
    );

const loadingMessages = [

    "Initializing birthday protocol...",

    "Scanning player profile...",

    "Loading target system...",

    "Preparing birthday mission...",

    "Calibrating weapon...",

    "Almost ready..."

];

const loadingInterval =
    setInterval(() => {

        loadingProgress += 5;

        if (
            loadingProgress > 100
        ) {

            loadingProgress = 100;

        }

        loadingBar.style.width =
            loadingProgress + "%";

        const index =
            Math.min(
                loadingMessages.length - 1,
                Math.floor(
                    loadingProgress / 18
                )
            );

        loadingText.textContent =
            loadingMessages[index];

        if (
            loadingProgress >= 100
        ) {

            clearInterval(
                loadingInterval
            );

            setTimeout(() => {

                loadingScreen.classList.add(
                    "hidden"
                );

                mainMenu.classList.remove(
                    "hidden"
                );

            }, 300);

        }

    }, 50);


// ============================================================
// PLAYER
// ============================================================

const player = {

    x: 0,

    y: 0,

    speed: 8,

    cooldown: 0

};


function resetPlayer() {

    player.x =
        canvas.width / 2;

    player.y =
        canvas.height - 110;

    player.cooldown = 0;

}


// ============================================================
// STARS
// ============================================================

function createStars() {

    stars = [];

    for (
        let i = 0;
        i < 150;
        i++
    ) {

        stars.push({

            x:
                Math.random() *
                canvas.width,

            y:
                Math.random() *
                canvas.height,

            size:
                Math.random() * 2 + 0.5,

            speed:
                Math.random() * 1.5 + 0.3

        });

    }

}

createStars();


// ============================================================
// BACKGROUND
// ============================================================

function drawGameBackground() {

    const gradient =
        ctx.createLinearGradient(
            0,
            0,
            0,
            canvas.height
        );

    gradient.addColorStop(
        0,
        "#05001a"
    );

    gradient.addColorStop(
        0.45,
        "#07113d"
    );

    gradient.addColorStop(
        1,
        "#16001f"
    );

    ctx.fillStyle =
        gradient;

    ctx.fillRect(
        0,
        0,
        canvas.width,
        canvas.height
    );


    stars.forEach(
        star => {

            ctx.fillStyle =
                "rgba(100,220,255,0.8)";

            ctx.fillRect(
                star.x,
                star.y,
                star.size,
                star.size
            );

            star.y +=
                star.speed;

            if (
                star.y >
                canvas.height
            ) {

                star.y = 0;

                star.x =
                    Math.random() *
                    canvas.width;

            }

        }
    );


    ctx.strokeStyle =
        "rgba(0,234,255,0.06)";

    ctx.lineWidth = 1;

    const gridSize = 70;


    for (
        let x = 0;
        x < canvas.width;
        x += gridSize
    ) {

        ctx.beginPath();

        ctx.moveTo(
            x,
            0
        );

        ctx.lineTo(
            x,
            canvas.height
        );

        ctx.stroke();

    }


    for (
        let y = 0;
        y < canvas.height;
        y += gridSize
    ) {

        ctx.beginPath();

        ctx.moveTo(
            0,
            y
        );

        ctx.lineTo(
            canvas.width,
            y
        );

        ctx.stroke();

    }

}


// ============================================================
// GUN
// ============================================================

function drawGun() {

    ctx.save();

    ctx.translate(
        player.x,
        player.y
    );

    ctx.shadowBlur = 25;

    ctx.shadowColor =
        "#00eaff";


    ctx.fillStyle =
        "#00d9ff";

    ctx.fillRect(
        -9,
        -25,
        18,
        42
    );


    ctx.fillStyle =
        "#ffffff";

    ctx.fillRect(
        -5,
        -48,
        10,
        25
    );


    ctx.fillStyle =
        "#ff3cf7";

    ctx.fillRect(
        -18,
        -12,
        9,
        20
    );

    ctx.fillRect(
        9,
        -12,
        9,
        20
    );


    ctx.fillStyle =
        "#14204d";

    ctx.beginPath();

    ctx.moveTo(
        -9,
        10
    );

    ctx.lineTo(
        9,
        10
    );

    ctx.lineTo(
        7,
        35
    );

    ctx.lineTo(
        -7,
        35
    );

    ctx.closePath();

    ctx.fill();


    ctx.fillStyle =
        "#ffffff";

    ctx.beginPath();

    ctx.arc(
        0,
        -5,
        4,
        0,
        Math.PI * 2
    );

    ctx.fill();

    ctx.restore();

}


// ============================================================
// TARGET
// ============================================================

function createTarget() {

    const margin = 100;

    target = {

        x:
            margin +
            Math.random() *
            (
                canvas.width -
                margin * 2
            ),

        y:
            130 +
            Math.random() *
            Math.max(
                100,
                canvas.height * 0.45
            ),

        radius: 48,

        direction:
            Math.random() > 0.5
                ? 1
                : -1,

        speed:
            1.2 +
            Math.random() * 1.5

    };

}


function keepTargetInsideScreen() {

    if (!target) return;

    const margin = 70;

    target.x =
        Math.max(
            margin,
            Math.min(
                canvas.width - margin,
                target.x
            )
        );

}


function updateTarget() {

    if (
        !target ||
        !gameRunning
    ) {

        return;

    }

    target.x +=
        target.speed *
        target.direction;


    if (
        target.x < 70
    ) {

        target.direction = 1;

    }


    if (
        target.x >
        canvas.width - 70
    ) {

        target.direction = -1;

    }

}


function drawTarget() {

    if (!target) return;

    ctx.save();

    ctx.translate(
        target.x,
        target.y
    );

    ctx.shadowBlur = 30;

    ctx.shadowColor =
        "#ff1744";


    ctx.strokeStyle =
        "#ff1744";

    ctx.lineWidth = 6;

    ctx.beginPath();

    ctx.arc(
        0,
        0,
        45,
        0,
        Math.PI * 2
    );

    ctx.stroke();


    ctx.strokeStyle =
        "#ff69b4";

    ctx.lineWidth = 5;

    ctx.beginPath();

    ctx.arc(
        0,
        0,
        30,
        0,
        Math.PI * 2
    );

    ctx.stroke();


    ctx.fillStyle =
        "#ffffff";

    ctx.beginPath();

    ctx.arc(
        0,
        0,
        12,
        0,
        Math.PI * 2
    );

    ctx.fill();


    ctx.fillStyle =
        "#ff1744";

    ctx.beginPath();

    ctx.arc(
        0,
        0,
        6,
        0,
        Math.PI * 2
    );

    ctx.fill();


    ctx.font =
        "bold 10px Arial";

    ctx.textAlign =
        "center";

    ctx.fillStyle =
        "#ffffff";

    ctx.fillText(
        "TARGET",
        0,
        65
    );

    ctx.restore();

}


// ============================================================
// SHOOT
// ============================================================

function shoot() {

    if (
        !gameRunning ||
        !target
    ) {

        return;

    }

    if (
        player.cooldown > 0
    ) {

        return;

    }


    bullets.push({

        x:
            player.x,

        y:
            player.y - 48,

        speed: 18

    });


    player.cooldown = 12;

}


// ============================================================
// BULLETS
// ============================================================

function updateBullets() {

    bullets.forEach(
        bullet => {

            bullet.y -=
                bullet.speed;

        }
    );


    bullets.forEach(
        bullet => {

            if (
                !target ||
                bullet.hit
            ) {

                return;

            }


            const dx =
                bullet.x -
                target.x;

            const dy =
                bullet.y -
                target.y;

            const distance =
                Math.sqrt(
                    dx * dx +
                    dy * dy
                );


            if (
                distance <
                target.radius
            ) {

                bullet.hit = true;

                successfulShot();

            }

        }
    );


    bullets =
        bullets.filter(
            bullet =>
                bullet.y > -50 &&
                !bullet.hit
        );

}


function drawBullets() {

    bullets.forEach(
        bullet => {

            ctx.save();

            ctx.shadowBlur = 25;

            ctx.shadowColor =
                "#00ffff";

            ctx.fillStyle =
                "#00ffff";

            ctx.fillRect(
                bullet.x - 3,
                bullet.y,
                6,
                25
            );

            ctx.restore();

        }
    );

}


// ============================================================
// EXPLOSION
// ============================================================

function createExplosion(
    x,
    y
) {

    for (
        let i = 0;
        i < 35;
        i++
    ) {

        particles.push({

            x: x,

            y: y,

            vx:
                (Math.random() - 0.5) * 10,

            vy:
                (Math.random() - 0.5) * 10,

            life:
                40 +
                Math.random() * 30,

            size:
                2 +
                Math.random() * 5

        });

    }

}


function updateParticles() {

    particles.forEach(
        particle => {

            particle.x +=
                particle.vx;

            particle.y +=
                particle.vy;

            particle.life--;

        }
    );


    particles =
        particles.filter(
            particle =>
                particle.life > 0
        );

}


function drawParticles() {

    particles.forEach(
        particle => {

            ctx.save();

            ctx.globalAlpha =
                particle.life / 70;

            ctx.fillStyle =
                Math.random() > 0.5
                    ? "#00eaff"
                    : "#ff3cf7";

            ctx.fillRect(
                particle.x,
                particle.y,
                particle.size,
                particle.size
            );

            ctx.restore();

        }
    );

}


// ============================================================
// 💖 7 DIFFERENT MESSAGES
// ============================================================

const birthdayMessages = [

    "Every shot unlocks a little surprise for you ❤️",

    "You have a cute smile... keep smiling Jeevan ✨",

    "Some people make life a little more beautiful just by being there... I see you as like that coz unna paakum bothu happy vibe feel aaguthu❤️",

    " You may think why suddenly i am doing this for you ... just as a friendly mean and one more reason is there I don't know whether you believe me or not to know that reason ...do the next shot",

    "last 3 weeks ahh daily you were coming in my dreams also... I dont know why is this happening",

    "A small request ... please don't tell this to anyone, for your birthday just friendly i have made this for you❤️ ",

    "yaar kittaiyum solla maatan nu namburan🥺 , please dont tell just unn birthday ku pananumnu thonuchuu so panan",

    "Be happy with your same vibe🤗💫 ",

    "HAPPY BIRTHDAY JEEVAN ❤️🎂"

];


// ============================================================
// MESSAGE
// ============================================================

function showMessage(message) {

    let box =
        document.getElementById(
            "shotMessage"
        );


    if (!box) {

        box =
            document.createElement(
                "div"
            );

        box.id =
            "shotMessage";


        box.style.position =
            "fixed";

        box.style.left =
            "50%";

        box.style.top =
            "50%";

        box.style.transform =
            "translate(-50%, -50%)";

        box.style.width =
            "min(90%,600px)";

        box.style.padding =
            "25px";

        box.style.textAlign =
            "center";

        box.style.fontSize =
            "clamp(18px,4vw,28px)";

        box.style.fontWeight =
            "bold";

        box.style.lineHeight =
            "1.5";

        box.style.color =
            "white";

        box.style.background =
            "rgba(5,10,35,0.95)";

        box.style.border =
            "1px solid #00eaff";

        box.style.boxShadow =
            "0 0 35px rgba(0,234,255,0.5)";

        box.style.zIndex =
            "100";

        box.style.pointerEvents =
            "none";

        document.body.appendChild(
            box
        );

    }


    box.textContent =
        message;

    box.style.display =
        "block";


    clearTimeout(
        messageTimer
    );


    messageTimer =
        setTimeout(() => {

            box.style.display =
                "none";

        }, 10000);

}


// ============================================================
// ✨ FULL SCREEN GLITTER
// ============================================================

function createGlitter(
    shotNumber
) {

    const finalShot =
        shotNumber === TOTAL_SHOTS;

    const glitterCount =
        finalShot
            ? 600
            : 300;


    const colors = [

        "#ff1493",
        "#ff69b4",
        "#00eaff",
        "#ffffff",
        "#d580ff",
        "#ffd700"

    ];


    for (
        let i = 0;
        i < glitterCount;
        i++
    ) {

        const glitter =
            document.createElement(
                "div"
            );


        glitter.className =
            "glitter";


        glitter.style.left =
            Math.random() * 100 +
            "vw";


        glitter.style.top =
            Math.random() * 100 +
            "vh";


        const color =
            colors[
                Math.floor(
                    Math.random() *
                    colors.length
                )
            ];


        glitter.style.background =
            color;

        glitter.style.color =
            color;


        glitter.style.setProperty(
            "--x",
            (
                Math.random() - 0.5
            ) * 600 + "px"
        );


        glitter.style.setProperty(
            "--y",
            (
                Math.random() - 0.5
            ) * 600 + "px"
        );


        glitter.style.animationDelay =
            Math.random() * 0.4 +
            "s";


        if (finalShot) {

            glitter.classList.add(
                "finalGlitter"
            );

        }


        document.body.appendChild(
            glitter
        );


        setTimeout(() => {

            glitter.remove();

        }, 3200);

    }


    // Final shot gets hearts

    if (finalShot) {

        createHearts();

    }

}


// ============================================================
// 💖 HEART EXPLOSION
// ============================================================

function createHearts() {

    const hearts = [

        "💖",
        "💗",
        "💕",
        "💓",
        "💞",
        "❤️"

    ];


    for (
        let i = 0;
        i < 100;
        i++
    ) {

        const heart =
            document.createElement(
                "div"
            );


        heart.className =
            "birthdayHeart";


        heart.textContent =
            hearts[
                Math.floor(
                    Math.random() *
                    hearts.length
                )
            ];


        heart.style.left =
            Math.random() * 100 +
            "vw";


        heart.style.top =
            Math.random() * 100 +
            "vh";


        heart.style.fontSize =
            (
                18 +
                Math.random() * 35
            ) + "px";


        heart.style.setProperty(
            "--x",
            (
                Math.random() - 0.5
            ) * 600 + "px"
        );


        heart.style.setProperty(
            "--y",
            (
                Math.random() - 0.5
            ) * 600 + "px"
        );


        document.body.appendChild(
            heart
        );


        setTimeout(() => {

            heart.remove();

        }, 3200);

    }

}


// ============================================================
// 🎯 SUCCESSFUL SHOT
// ============================================================

function successfulShot() {

    if (!gameRunning) {
        return;
    }


    shotsCompleted++;

    score += 100;


    createExplosion(
        target.x,
        target.y
    );


    // ✨ Glitter on EVERY shot

    createGlitter(
        shotsCompleted
    );


    updateHUD();


    // --------------------------------------------------------
    // 7TH SHOT
    // --------------------------------------------------------

    if (
        shotsCompleted >=
        TOTAL_SHOTS
    ) {

        finalScreenShown =
            true;


        showMessage(
            birthdayMessages[7]
        );


        setTimeout(() => {

            const message =
                document.getElementById(
                    "shotMessage"
                );

            if (message) {

                message.remove();

            }


            showBirthdayScreen();

        }, 3000);


        return;

    }


    // --------------------------------------------------------
    // SHOTS 1 - 6
    // --------------------------------------------------------

    showMessage(
        birthdayMessages[
            shotsCompleted - 1
        ]
    );


    // New target after message

    setTimeout(() => {

        if (
            gameRunning &&
            !finalScreenShown
        ) {

            createTarget();

        }

    }, 2800);

}


// ============================================================
// HUD
// ============================================================

function updateHUD() {

    scoreDisplay.textContent =
        score;


    missionDisplay.textContent =
        String(
            shotsCompleted
        ).padStart(
            2,
            "0"
        );


    livesDisplay.textContent =
        "🎯 " +
        shotsCompleted +
        " / " +
        TOTAL_SHOTS;

}


// ============================================================
// KEYBOARD
// ============================================================

window.addEventListener(
    "keydown",
    event => {

        keys[event.key] = true;


        if (
            event.code ===
            "Space"
        ) {

            event.preventDefault();

            shoot();

        }

    }
);


window.addEventListener(
    "keyup",
    event => {

        keys[event.key] = false;

    }
);


// ============================================================
// PLAYER MOVEMENT
// ============================================================

function updatePlayer() {

    if (
        keys["ArrowLeft"] ||
        keys["a"] ||
        keys["A"]
    ) {

        player.x -=
            player.speed;

    }


    if (
        keys["ArrowRight"] ||
        keys["d"] ||
        keys["D"]
    ) {

        player.x +=
            player.speed;

    }


    player.x =
        Math.max(
            35,
            Math.min(
                canvas.width - 35,
                player.x
            )
        );


    if (
        player.cooldown > 0
    ) {

        player.cooldown--;

    }

}


// ============================================================
// MOBILE CONTROLS
// ============================================================

const leftButton =
    document.getElementById(
        "leftButton"
    );

const rightButton =
    document.getElementById(
        "rightButton"
    );

const shootButton =
    document.getElementById(
        "shootButton"
    );


if (leftButton) {

    leftButton.addEventListener(
        "touchstart",
        event => {

            event.preventDefault();

            player.x -= 45;

        }
    );

}


if (rightButton) {

    rightButton.addEventListener(
        "touchstart",
        event => {

            event.preventDefault();

            player.x += 45;

        }
    );

}


if (shootButton) {

    shootButton.addEventListener(
        "touchstart",
        event => {

            event.preventDefault();

            shoot();

        }
    );

}


// ============================================================
// START BUTTON
// ============================================================

startGameButton.addEventListener(
    "click",
    () => {

        mainMenu.classList.add(
            "hidden"
        );

        missionIntro.classList.remove(
            "hidden"
        );

    }
);


// ============================================================
// LAUNCH BUTTON
// ============================================================

launchButton.addEventListener(
    "click",
    () => {

        missionIntro.classList.add(
            "hidden"
        );

        gameHUD.classList.remove(
            "hidden"
        );

        mobileControls.classList.remove(
            "hidden"
        );

        startGame();

    }
);


// ============================================================
// START GAME
// ============================================================

function startGame() {

    gameRunning = true;

    finalScreenShown = false;

    score = 0;

    shotsCompleted = 0;

    bullets = [];

    particles = [];

    resetPlayer();

    createTarget();

    updateHUD();

    requestAnimationFrame(
        gameLoop
    );

}


// ============================================================
// GAME LOOP
// ============================================================

function gameLoop() {

    if (!gameRunning) {
        return;
    }


    drawGameBackground();

    updatePlayer();

    updateTarget();

    updateBullets();

    updateParticles();

    drawParticles();

    drawTarget();

    drawBullets();

    drawGun();


    requestAnimationFrame(
        gameLoop
    );

}


// ============================================================
// 🎂 BIRTHDAY SCREEN
// ============================================================

function showBirthdayScreen() {

    gameRunning = false;

    finalScreenShown = true;

    bullets = [];

    target = null;


    gameHUD.classList.add(
        "hidden"
    );


    mobileControls.classList.add(
        "hidden"
    );


    birthdayScreen.classList.remove(
        "hidden"
    );


    // Final celebration

    setTimeout(() => {

        createGlitter(
            TOTAL_SHOTS
        );

        createHearts();

    }, 400);

}