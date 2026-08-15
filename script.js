/* =========================================================
   SPACE SHOOTER GAME
   Complete version
   =========================================================

   FEATURES:
   🚀 Main spaceship
   🔫 Automatic shooting
   ② Double Shot
   ③ Triple Shot
   ⚡ Power Laser
   🔥 Rapid Fire
   ✦ Spread Shot
   🚀 Extra Shooters
   👾 Enemies
   💜 Strong Enemies
   🎁 Power Boosters
   ❤️ Lives
   ⭐ Score
   📈 Unlimited levels
   ⏸ Pause
   📱 Touch control
   ◀ ▶ Mobile arrow buttons
   💻 Keyboard controls
========================================================= */


/* =========================================================
   CANVAS
========================================================= */

const canvas = document.getElementById("gameCanvas");
const ctx = canvas.getContext("2d");


/* =========================================================
   UI ELEMENTS
========================================================= */

const scoreText =
    document.getElementById("score");

const levelText =
    document.getElementById("level");

const livesText =
    document.getElementById("lives");

const startScreen =
    document.getElementById("startScreen");

const gameOverScreen =
    document.getElementById("gameOverScreen");

const pauseScreen =
    document.getElementById("pauseScreen");

const finalScore =
    document.getElementById("finalScore");

const startButton =
    document.getElementById("startButton");

const restartButton =
    document.getElementById("restartButton");

const leftButton =
    document.getElementById("leftButton");

const rightButton =
    document.getElementById("rightButton");


/* =========================================================
   GAME STATE
========================================================= */

let gameRunning = false;

let gamePaused = false;

let score = 0;

let lives = 3;

let level = 1;

let lastTime = 0;


/* =========================================================
   GAME OBJECTS
========================================================= */

let bullets = [];

let enemies = [];

let powerUps = [];

let stars = [];


/* =========================================================
   TIMERS
========================================================= */

let enemyTimer = 500;

let powerUpTimer = 4000;

let shootCooldown = 100;


/* =========================================================
   WEAPON SYSTEM
========================================================= */

let weapon = "normal";

let weaponLevel = 0;

let shootInterval = 300;


/* =========================================================
   EXTRA SHOOTERS
========================================================= */

let extraShooters = 0;

const MAX_EXTRA_SHOOTERS = 3;


/* =========================================================
   PLAYER
========================================================= */

const player = {

    x: 0,

    y: 0,

    width: 50,

    height: 55,

    speed: 450

};


/* =========================================================
   POWER-UP TYPES
========================================================= */

const powerUpTypes = [

    {
        type: "double",
        symbol: "②",
        name: "DOUBLE SHOT"
    },

    {
        type: "triple",
        symbol: "③",
        name: "TRIPLE SHOT"
    },

    {
        type: "laser",
        symbol: "⚡",
        name: "POWER LASER"
    },

    {
        type: "rapid",
        symbol: "🔥",
        name: "RAPID FIRE"
    },

    {
        type: "spread",
        symbol: "✦",
        name: "SPREAD SHOT"
    },

    {
        type: "extra",
        symbol: "+1",
        name: "EXTRA SHOOTER"
    }

];


/* =========================================================
   UPGRADE MESSAGE
========================================================= */

let upgradeMessage = "";

let upgradeMessageTimer = 0;


/* =========================================================
   KEYBOARD CONTROL
========================================================= */

const keys = {};


window.addEventListener(
    "keydown",
    function(event) {

        keys[event.key.toLowerCase()] = true;


        /*
           Stop spacebar from scrolling.
        */

        if (
            event.key === " " ||
            event.code === "Space"
        ) {

            event.preventDefault();

        }


        /*
           P = Pause
        */

        if (
            event.key.toLowerCase() === "p" &&
            gameRunning
        ) {

            togglePause();

        }

    }
);


window.addEventListener(
    "keyup",
    function(event) {

        keys[event.key.toLowerCase()] = false;

    }
);


/* =========================================================
   MOBILE TOUCH CONTROL
========================================================= */

let touchActive = false;


/*
   Move spaceship according to finger position.
*/

function movePlayerToTouch(clientX) {

    const rect =
        canvas.getBoundingClientRect();


    /*
       Convert screen coordinate
       into canvas coordinate.
    */

    const scaleX =
        canvas.width /
        rect.width;


    const touchX =
        (clientX - rect.left) *
        scaleX;


    /*
       Center spaceship under finger.
    */

    player.x =
        touchX -
        player.width / 2;


    /*
       Keep spaceship inside screen.
    */

    if (
        player.x < 0
    ) {

        player.x = 0;

    }


    if (
        player.x +
        player.width >
        canvas.width
    ) {

        player.x =
            canvas.width -
            player.width;

    }

}


/*
   Finger touches game.
*/

canvas.addEventListener(
    "touchstart",
    function(event) {

        event.preventDefault();

        if (!gameRunning) {
            return;
        }


        touchActive = true;


        const touch =
            event.touches[0];


        movePlayerToTouch(
            touch.clientX
        );

    },
    {
        passive: false
    }
);


/*
   Finger moves.
*/

canvas.addEventListener(
    "touchmove",
    function(event) {

        event.preventDefault();


        if (
            !touchActive ||
            !gameRunning
        ) {

            return;

        }


        const touch =
            event.touches[0];


        movePlayerToTouch(
            touch.clientX
        );

    },
    {
        passive: false
    }
);


/*
   Finger released.
*/

canvas.addEventListener(
    "touchend",
    function(event) {

        event.preventDefault();

        touchActive = false;

    },
    {
        passive: false
    }
);


/*
   Touch cancelled.
*/

canvas.addEventListener(
    "touchcancel",
    function() {

        touchActive = false;

    }
);


/* =========================================================
   RESIZE CANVAS
========================================================= */

function resizeCanvas() {

    const rect =
        canvas.getBoundingClientRect();


    canvas.width =
        rect.width;

    canvas.height =
        rect.height;


    if (gameRunning) {

        player.y =
            canvas.height -
            player.height -
            30;


        if (
            player.x +
            player.width >
            canvas.width
        ) {

            player.x =
                canvas.width -
                player.width;

        }

    }

}


window.addEventListener(
    "resize",
    resizeCanvas
);


/* =========================================================
   CREATE STARS
========================================================= */

function createStars() {

    stars = [];


    for (
        let i = 0;
        i < 120;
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
                Math.random() * 2 + 1,

            speed:
                Math.random() * 80 + 30

        });

    }

}


/* =========================================================
   DRAW STARS
========================================================= */

function drawStars(deltaTime) {

    ctx.fillStyle =
        "#ffffff";


    for (
        const star of stars
    ) {

        star.y +=
            star.speed *
            deltaTime;


        if (
            star.y >
            canvas.height
        ) {

            star.y = 0;

            star.x =
                Math.random() *
                canvas.width;

        }


        ctx.globalAlpha =
            0.3 +
            Math.random() *
            0.7;


        ctx.fillRect(

            star.x,

            star.y,

            star.size,

            star.size

        );

    }


    ctx.globalAlpha = 1;

}


/* =========================================================
   RESET PLAYER
========================================================= */

function resetPlayer() {

    player.x =
        canvas.width / 2 -
        player.width / 2;


    player.y =
        canvas.height -
        player.height -
        30;

}


/* =========================================================
   START GAME
========================================================= */

function startGame() {

    score = 0;

    lives = 3;

    level = 1;


    bullets = [];

    enemies = [];

    powerUps = [];


    enemyTimer = 500;

    powerUpTimer = 3000;

    shootCooldown = 100;


    weapon = "normal";

    weaponLevel = 0;

    shootInterval = 300;


    extraShooters = 0;


    gameRunning = true;

    gamePaused = false;


    resizeCanvas();

    resetPlayer();

    createStars();

    updateUI();


    startScreen.classList.add(
        "hidden"
    );

    gameOverScreen.classList.add(
        "hidden"
    );

    pauseScreen.classList.add(
        "hidden"
    );


    lastTime =
        performance.now();


    requestAnimationFrame(
        gameLoop
    );

}


/* =========================================================
   PLAYER MOVEMENT
========================================================= */

function updatePlayer(deltaTime) {

    /*
       Touch control takes priority.
    */

    if (touchActive) {

        return;

    }


    /*
       Keyboard LEFT / A
    */

    if (
        keys["arrowleft"] ||
        keys["a"]
    ) {

        player.x -=
            player.speed *
            deltaTime;

    }


    /*
       Keyboard RIGHT / D
    */

    if (
        keys["arrowright"] ||
        keys["d"]
    ) {

        player.x +=
            player.speed *
            deltaTime;

    }


    /*
       Left boundary.
    */

    if (
        player.x < 0
    ) {

        player.x = 0;

    }


    /*
       Right boundary.
    */

    if (
        player.x +
        player.width >
        canvas.width
    ) {

        player.x =
            canvas.width -
            player.width;

    }

}


/* =========================================================
   AUTOMATIC SHOOTING
========================================================= */

function updateShooting(deltaTime) {

    shootCooldown -=
        deltaTime * 1000;


    if (
        shootCooldown <= 0
    ) {

        shoot();

        shootCooldown =
            shootInterval;

    }

}


/* =========================================================
   SHOOT
========================================================= */

function shoot() {

    /*
       Main shooter.
    */

    shootFromPosition(

        player.x +
        player.width / 2,

        player.y

    );


    /*
       Extra shooters.
    */

    for (
        let i = 0;
        i < extraShooters;
        i++
    ) {

        const position =
            getExtraShooterPosition(i);


        shootFromPosition(

            position.x,

            position.y

        );

    }

}


/* =========================================================
   EXTRA SHOOTER POSITION
========================================================= */

function getExtraShooterPosition(index) {

    /*
       One extra shooter.
    */

    if (
        extraShooters === 1
    ) {

        return {

            x:
                player.x +
                player.width / 2 +
                55,

            y:
                player.y + 15

        };

    }


    /*
       Two extra shooters.
    */

    if (
        extraShooters === 2
    ) {

        if (
            index === 0
        ) {

            return {

                x:
                    player.x +
                    player.width / 2 -
                    55,

                y:
                    player.y + 15

            };

        }


        return {

            x:
                player.x +
                player.width / 2 +
                55,

            y:
                player.y + 15

        };

    }


    /*
       Three extra shooters.
    */

    if (
        index === 0
    ) {

        return {

            x:
                player.x +
                player.width / 2 -
                65,

            y:
                player.y + 15

        };

    }


    if (
        index === 1
    ) {

        return {

            x:
                player.x +
                player.width / 2,

            y:
                player.y + 25

        };

    }


    return {

        x:
            player.x +
            player.width / 2 +
            65,

        y:
            player.y + 15

    };

}


/* =========================================================
   SHOOT FROM POSITION
========================================================= */

function shootFromPosition(
    centerX,
    startY
) {

    /*
       NORMAL
    */

    if (
        weapon === "normal"
    ) {

        createBullet(

            centerX,

            startY,

            0,

            750,

            1,

            "normal"

        );

    }


    /*
       DOUBLE
    */

    else if (
        weapon === "double"
    ) {

        createBullet(

            centerX - 10,

            startY,

            0,

            800,

            1,

            "normal"

        );


        createBullet(

            centerX + 10,

            startY,

            0,

            800,

            1,

            "normal"

        );

    }


    /*
       TRIPLE
    */

    else if (
        weapon === "triple"
    ) {

        createBullet(

            centerX,

            startY,

            0,

            850,

            1,

            "normal"

        );


        createBullet(

            centerX - 15,

            startY,

            -0.15,

            800,

            1,

            "normal"

        );


        createBullet(

            centerX + 15,

            startY,

            0.15,

            800,

            1,

            "normal"

        );

    }


    /*
       LASER
    */

    else if (
        weapon === "laser"
    ) {

        createBullet(

            centerX,

            startY,

            0,

            1000,

            4,

            "laser"

        );

    }


    /*
       RAPID FIRE
    */

    else if (
        weapon === "rapid"
    ) {

        createBullet(

            centerX,

            startY,

            0,

            900,

            1,

            "rapid"

        );

    }


    /*
       SPREAD SHOT
    */

    else if (
        weapon === "spread"
    ) {

        createBullet(

            centerX,

            startY,

            0,

            850,

            1,

            "normal"

        );


        createBullet(

            centerX,

            startY,

            -0.25,

            850,

            1,

            "normal"

        );


        createBullet(

            centerX,

            startY,

            0.25,

            850,

            1,

            "normal"

        );


        createBullet(

            centerX,

            startY,

            -0.45,

            800,

            1,

            "normal"

        );


        createBullet(

            centerX,

            startY,

            0.45,

            800,

            1,

            "normal"

        );

    }

}


/* =========================================================
   CREATE BULLET
========================================================= */

function createBullet(

    x,

    y,

    angle,

    speed,

    damage,

    type

) {

    bullets.push({

        x:
            x - 3,

        y:
            y,

        width:
            type === "laser"
                ? 12
                : 6,

        height:
            type === "laser"
                ? 35
                : 18,

        speed:
            speed,

        angle:
            angle,

        damage:
            damage,

        type:
            type

    });

}


/* =========================================================
   UPDATE BULLETS
========================================================= */

function updateBullets(deltaTime) {

    for (
        let i =
            bullets.length - 1;

        i >= 0;

        i--
    ) {

        const bullet =
            bullets[i];


        bullet.y -=
            bullet.speed *
            deltaTime;


        bullet.x +=
            bullet.angle *
            bullet.speed *
            deltaTime;


        /*
           Remove bullets outside screen.
        */

        if (

            bullet.y +
            bullet.height <
            0 ||

            bullet.x < -50 ||

            bullet.x >
            canvas.width + 50

        ) {

            bullets.splice(i, 1);

            continue;

        }


        /*
           Bullet collision.
        */

        for (
            let j =
                enemies.length - 1;

            j >= 0;

            j--
        ) {

            const enemy =
                enemies[j];


            if (
                collision(
                    bullet,
                    enemy
                )
            ) {

                enemy.health -=
                    bullet.damage;


                bullets.splice(i, 1);


                /*
                   Enemy destroyed.
                */

                if (
                    enemy.health <= 0
                ) {

                    enemies.splice(
                        j,
                        1
                    );


                    score +=
                        enemy.points;


                    /*
                       Random booster.
                    */

                    if (
                        Math.random() <
                        0.10
                    ) {

                        createPowerUp(

                            enemy.x +
                            enemy.width / 2,

                            enemy.y +
                            enemy.height / 2

                        );

                    }

                }


                updateUI();

                break;

            }

        }

    }

}


/* =========================================================
   CREATE ENEMY
========================================================= */

function createEnemy() {

    const size =
        35 +
        Math.random() * 20;


    /*
       Strong enemy chance.
    */

    const health =
        Math.random() < 0.15
            ? 3
            : 1;


    enemies.push({

        x:
            Math.random() *
            (canvas.width - size),

        y:
            -size,

        width:
            size,

        height:
            size,

        speed:
            70 +
            Math.random() * 80 +
            level * 10,

        health:
            health,

        points:
            health === 3
                ? 30
                : 10

    });

}


/* =========================================================
   UPDATE ENEMIES
========================================================= */

function updateEnemies(deltaTime) {

    enemyTimer -=
        deltaTime * 1000;


    /*
       Spawn enemy.
    */

    if (
        enemyTimer <= 0
    ) {

        createEnemy();


        enemyTimer =
            Math.max(

                250,

                1000 -
                level * 60

            );

    }


    /*
       Move enemies.
    */

    for (
        let i =
            enemies.length - 1;

        i >= 0;

        i--
    ) {

        const enemy =
            enemies[i];


        enemy.y +=
            enemy.speed *
            deltaTime;


        /*
           Enemy escapes.
        */

        if (
            enemy.y >
            canvas.height
        ) {

            enemies.splice(
                i,
                1
            );

            loseLife();

            continue;

        }


        /*
           Enemy hits player.
        */

        if (
            collision(
                enemy,
                player
            )
        ) {

            enemies.splice(
                i,
                1
            );

            loseLife();

        }

    }

}


/* =========================================================
   CREATE POWER-UP
========================================================= */

function createPowerUp(

    x = null,

    y = null

) {

    const size = 34;


    const selected =
        powerUpTypes[
            Math.floor(

                Math.random() *
                powerUpTypes.length

            )
        ];


    powerUps.push({

        x:

            x === null

                ? Math.random() *
                  (
                      canvas.width -
                      size
                  ) +
                  size / 2

                : x,

        y:

            y === null
                ? -size
                : y,

        size:
            size,

        speed:
            90 +
            Math.random() * 40,

        type:
            selected.type,

        symbol:
            selected.symbol,

        name:
            selected.name

    });

}


/* =========================================================
   POWER-UP SPAWNER
========================================================= */

function updatePowerUpSpawner(
    deltaTime
) {

    powerUpTimer -=
        deltaTime * 1000;


    if (
        powerUpTimer <= 0
    ) {

        createPowerUp();


        powerUpTimer =
            6000 +
            Math.random() * 5000;

    }

}


/* =========================================================
   UPDATE POWER-UPS
========================================================= */

function updatePowerUps(
    deltaTime
) {

    for (
        let i =
            powerUps.length - 1;

        i >= 0;

        i--
    ) {

        const power =
            powerUps[i];


        power.y +=
            power.speed *
            deltaTime;


        /*
           Booster missed.
        */

        if (
            power.y >
            canvas.height + 50
        ) {

            powerUps.splice(
                i,
                1
            );

            continue;

        }


        const box = {

            x:
                power.x -
                power.size / 2,

            y:
                power.y -
                power.size / 2,

            width:
                power.size,

            height:
                power.size

        };


        /*
           Player gets booster.
        */

        if (
            collision(
                player,
                box
            )
        ) {

            const type =
                power.type;


            powerUps.splice(
                i,
                1
            );


            activatePowerUp(
                type
            );

        }

    }

}


/* =========================================================
   ACTIVATE POWER-UP
========================================================= */

function activatePowerUp(
    type
) {

    /*
       EXTRA SHOOTER
    */

    if (
        type === "extra"
    ) {

        addExtraShooter();

        return;

    }


    /*
       Change weapon.
    */

    weapon = type;


    weaponLevel++;


    /*
       RAPID FIRE
    */

    if (
        weapon === "rapid"
    ) {

        shootInterval = 90;

    }


    /*
       LASER
    */

    else if (
        weapon === "laser"
    ) {

        shootInterval = 180;

    }


    /*
       Other weapons.
    */

    else {

        shootInterval = 250;

    }


    shootCooldown = 0;


    showUpgradeMessage(
        type
    );

}


/* =========================================================
   ADD EXTRA SHOOTER
========================================================= */

function addExtraShooter() {

    /*
       Maximum 3 extra shooters.
    */

    if (
        extraShooters >=
        MAX_EXTRA_SHOOTERS
    ) {

        upgradeMessage =
            "🚀 MAX SHOOTERS";

        upgradeMessageTimer =
            1800;

        return;

    }


    extraShooters++;


    upgradeMessage =
        "🚀 EXTRA SHOOTER +1";


    upgradeMessageTimer =
        1800;


    shootCooldown = 0;

}


/* =========================================================
   SHOW UPGRADE MESSAGE
========================================================= */

function showUpgradeMessage(
    type
) {

    const found =
        powerUpTypes.find(

            item =>
                item.type ===
                type

        );


    if (
        found
    ) {

        upgradeMessage =
            "⚡ " +
            found.name +
            " LEVEL " +
            weaponLevel;


        upgradeMessageTimer =
            1800;

    }

}


/* =========================================================
   DRAW UPGRADE MESSAGE
========================================================= */

function drawUpgradeMessage(
    deltaTime
) {

    if (
        upgradeMessageTimer <= 0
    ) {

        return;

    }


    upgradeMessageTimer -=
        deltaTime * 1000;


    ctx.save();


    ctx.fillStyle =
        "#facc15";


    ctx.font =
        "bold 22px Arial";


    ctx.textAlign =
        "center";


    ctx.fillText(

        upgradeMessage,

        canvas.width / 2,

        45

    );


    ctx.restore();

}


/* =========================================================
   DRAW PLAYER
========================================================= */

function drawPlayer() {

    ctx.save();


    ctx.translate(

        player.x +
        player.width / 2,

        player.y +
        player.height / 2

    );


    /*
       Weapon glow.
    */

    if (
        weapon === "laser"
    ) {

        ctx.shadowBlur = 25;

        ctx.shadowColor =
            "#ef4444";

    }

    else if (
        weapon === "rapid"
    ) {

        ctx.shadowBlur = 25;

        ctx.shadowColor =
            "#facc15";

    }

    else if (
        weapon === "spread"
    ) {

        ctx.shadowBlur = 25;

        ctx.shadowColor =
            "#22c55e";

    }


    /*
       Ship body.
    */

    ctx.fillStyle =
        "#38bdf8";


    ctx.beginPath();

    ctx.moveTo(
        0,
        -28
    );

    ctx.lineTo(
        24,
        25
    );

    ctx.lineTo(
        0,
        15
    );

    ctx.lineTo(
        -24,
        25
    );

    ctx.closePath();

    ctx.fill();


    /*
       Cockpit.
    */

    ctx.shadowBlur = 0;

    ctx.fillStyle =
        "#ffffff";


    ctx.beginPath();

    ctx.arc(

        0,

        -7,

        8,

        0,

        Math.PI * 2

    );

    ctx.fill();


    /*
       Engine.
    */

    ctx.fillStyle =
        "#f97316";


    ctx.beginPath();

    ctx.moveTo(
        -8,
        20
    );

    ctx.lineTo(
        0,
        38
    );

    ctx.lineTo(
        8,
        20
    );

    ctx.closePath();

    ctx.fill();


    ctx.restore();

}


/* =========================================================
   DRAW EXTRA SHOOTERS
========================================================= */

function drawExtraShooters() {

    for (
        let i = 0;
        i < extraShooters;
        i++
    ) {

        const position =
            getExtraShooterPosition(i);


        ctx.save();


        ctx.translate(

            position.x,

            position.y + 10

        );


        ctx.shadowBlur = 15;

        ctx.shadowColor =
            "#22d3ee";


        /*
           Small ship.
        */

        ctx.fillStyle =
            "#22d3ee";


        ctx.beginPath();

        ctx.moveTo(
            0,
            -20
        );

        ctx.lineTo(
            15,
            15
        );

        ctx.lineTo(
            0,
            10
        );

        ctx.lineTo(
            -15,
            15
        );

        ctx.closePath();

        ctx.fill();


        /*
           Cockpit.
        */

        ctx.shadowBlur = 0;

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


        /*
           Engine.
        */

        ctx.fillStyle =
            "#f97316";


        ctx.beginPath();

        ctx.moveTo(
            -4,
            10
        );

        ctx.lineTo(
            0,
            22
        );

        ctx.lineTo(
            4,
            10
        );

        ctx.closePath();

        ctx.fill();


        ctx.restore();

    }

}


/* =========================================================
   DRAW ENEMY
========================================================= */

function drawEnemy(enemy) {

    /*
       Strong enemies = purple
       Normal enemies = red
    */

    ctx.fillStyle =
        enemy.health > 1
            ? "#a855f7"
            : "#ef4444";


    ctx.beginPath();

    ctx.arc(

        enemy.x +
        enemy.width / 2,

        enemy.y +
        enemy.height / 2,

        enemy.width / 2,

        0,

        Math.PI * 2

    );

    ctx.fill();


    /*
       Eyes.
    */

    ctx.fillStyle =
        "#ffffff";


    ctx.beginPath();


    ctx.arc(

        enemy.x +
        enemy.width / 2 -
        8,

        enemy.y +
        enemy.height / 2 -
        5,

        5,

        0,

        Math.PI * 2

    );


    ctx.arc(

        enemy.x +
        enemy.width / 2 +
        8,

        enemy.y +
        enemy.height / 2 -
        5,

        5,

        0,

        Math.PI * 2

    );


    ctx.fill();

}


/* =========================================================
   DRAW BULLETS
========================================================= */

function drawBullets() {

    for (
        const bullet of bullets
    ) {

        if (
            bullet.type ===
            "laser"
        ) {

            ctx.shadowBlur = 20;

            ctx.shadowColor =
                "#ef4444";

            ctx.fillStyle =
                "#ff0000";

        }

        else if (
            bullet.type ===
            "rapid"
        ) {

            ctx.shadowBlur = 10;

            ctx.shadowColor =
                "#facc15";

            ctx.fillStyle =
                "#facc15";

        }

        else {

            ctx.shadowBlur = 5;

            ctx.shadowColor =
                "#38bdf8";

            ctx.fillStyle =
                "#ffffff";

        }


        ctx.fillRect(

            bullet.x,

            bullet.y,

            bullet.width,

            bullet.height

        );

    }


    ctx.shadowBlur = 0;

}


/* =========================================================
   DRAW POWER-UPS
========================================================= */

function drawPowerUps() {

    for (
        const power of powerUps
    ) {

        if (
            power.type ===
            "double"
        ) {

            ctx.fillStyle =
                "#3b82f6";

        }

        else if (
            power.type ===
            "triple"
        ) {

            ctx.fillStyle =
                "#a855f7";

        }

        else if (
            power.type ===
            "laser"
        ) {

            ctx.fillStyle =
                "#ef4444";

        }

        else if (
            power.type ===
            "rapid"
        ) {

            ctx.fillStyle =
                "#facc15";

        }

        else if (
            power.type ===
            "spread"
        ) {

            ctx.fillStyle =
                "#22c55e";

        }

        else if (
            power.type ===
            "extra"
        ) {

            ctx.fillStyle =
                "#22d3ee";

        }


        ctx.shadowBlur = 20;

        ctx.shadowColor =
            ctx.fillStyle;


        ctx.beginPath();

        ctx.arc(

            power.x,

            power.y,

            power.size / 2,

            0,

            Math.PI * 2

        );

        ctx.fill();


        /*
           Booster symbol.
        */

        ctx.shadowBlur = 0;

        ctx.fillStyle =
            "#ffffff";


        ctx.font =
            "bold 18px Arial";


        ctx.textAlign =
            "center";


        ctx.textBaseline =
            "middle";


        ctx.fillText(

            power.symbol,

            power.x,

            power.y

        );

    }

}


/* =========================================================
   COLLISION
========================================================= */

function collision(a, b) {

    return (

        a.x <
        b.x + b.width &&

        a.x + a.width >
        b.x &&

        a.y <
        b.y + b.height &&

        a.y + a.height >
        b.y

    );

}


/* =========================================================
   LOSE LIFE
========================================================= */

function loseLife() {

    lives--;


    updateUI();


    if (
        lives <= 0
    ) {

        endGame();

    }

}


/* =========================================================
   UPDATE LEVEL
========================================================= */

function updateLevel() {

    const newLevel =
        Math.floor(
            score / 100
        ) + 1;


    if (
        newLevel !== level
    ) {

        level =
            newLevel;


        updateUI();

    }

}


/* =========================================================
   UPDATE UI
========================================================= */

function updateUI() {

    if (scoreText) {

        scoreText.textContent =
            score;

    }


    if (livesText) {

        livesText.textContent =
            lives;

    }


    if (levelText) {

        levelText.textContent =
            level;

    }

}


/* =========================================================
   PAUSE
========================================================= */

function togglePause() {

    if (
        !gameRunning
    ) {

        return;

    }


    gamePaused =
        !gamePaused;


    if (
        gamePaused
    ) {

        pauseScreen.classList.remove(
            "hidden"
        );

    }

    else {

        pauseScreen.classList.add(
            "hidden"
        );


        lastTime =
            performance.now();


        requestAnimationFrame(
            gameLoop
        );

    }

}


/* =========================================================
   GAME OVER
========================================================= */

function endGame() {

    gameRunning = false;

    gamePaused = false;

    touchActive = false;


    if (finalScore) {

        finalScore.textContent =
            score;

    }


    gameOverScreen.classList.remove(
        "hidden"
    );

}


/* =========================================================
   MAIN GAME LOOP
========================================================= */

function gameLoop(timestamp) {

    if (
        !gameRunning ||
        gamePaused
    ) {

        return;

    }


    /*
       Delta time.
    */

    let deltaTime =
        (
            timestamp -
            lastTime
        ) / 1000;


    /*
       Prevent huge frame jumps.
    */

    deltaTime =
        Math.min(
            deltaTime,
            0.05
        );


    lastTime =
        timestamp;


    /*
       Clear canvas.
    */

    ctx.clearRect(

        0,

        0,

        canvas.width,

        canvas.height

    );


    /*
       Background stars.
    */

    drawStars(
        deltaTime
    );


    /*
       Update objects.
    */

    updatePlayer(
        deltaTime
    );

    updateShooting(
        deltaTime
    );

    updateBullets(
        deltaTime
    );

    updateEnemies(
        deltaTime
    );

    updatePowerUpSpawner(
        deltaTime
    );

    updatePowerUps(
        deltaTime
    );

    updateLevel();


    /*
       Draw bullets.
    */

    drawBullets();


    /*
       Draw boosters.
    */

    drawPowerUps();


    /*
       Draw enemies.
    */

    for (
        const enemy of enemies
    ) {

        drawEnemy(
            enemy
        );

    }


    /*
       Draw main spaceship.
    */

    drawPlayer();


    /*
       Draw extra spaceships.
    */

    drawExtraShooters();


    /*
       Draw upgrade message.
    */

    drawUpgradeMessage(
        deltaTime
    );


    /*
       Continue game.
    */

    requestAnimationFrame(
        gameLoop
    );

}


/* =========================================================
   START BUTTON
========================================================= */

if (startButton) {

    startButton.addEventListener(

        "click",

        startGame

    );

}


/* =========================================================
   RESTART BUTTON
========================================================= */

if (restartButton) {

    restartButton.addEventListener(

        "click",

        startGame

    );

}


/* =========================================================
   MOBILE LEFT ARROW
========================================================= */

if (leftButton) {

    leftButton.addEventListener(

        "pointerdown",

        function(event) {

            event.preventDefault();

            keys["arrowleft"] = true;

        }

    );


    leftButton.addEventListener(

        "pointerup",

        function(event) {

            event.preventDefault();

            keys["arrowleft"] = false;

        }

    );


    leftButton.addEventListener(

        "pointercancel",

        function() {

            keys["arrowleft"] = false;

        }

    );


    leftButton.addEventListener(

        "pointerleave",

        function() {

            keys["arrowleft"] = false;

        }

    );

}


/* =========================================================
   MOBILE RIGHT ARROW
========================================================= */

if (rightButton) {

    rightButton.addEventListener(

        "pointerdown",

        function(event) {

            event.preventDefault();

            keys["arrowright"] = true;

        }

    );


    rightButton.addEventListener(

        "pointerup",

        function(event) {

            event.preventDefault();

            keys["arrowright"] = false;

        }

    );


    rightButton.addEventListener(

        "pointercancel",

        function() {

            keys["arrowright"] = false;

        }

    );


    rightButton.addEventListener(

        "pointerleave",

        function() {

            keys["arrowright"] = false;

        }

    );

}


/* =========================================================
   INITIAL SETUP
========================================================= */

resizeCanvas();

createStars();

updateUI();