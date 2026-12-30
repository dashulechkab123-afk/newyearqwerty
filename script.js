// ========================================
// OUR LITTLE STORY
// Дашуля и Лёнечка
// ========================================

const canvas = document.getElementById("gameCanvas");
const ctx = canvas.getContext("2d");

// ========================================
// ФОНОВАЯ МУЗЫКА ♡
// ========================================

const backgroundMusic = new Audio("space-song.mp3");
backgroundMusic.loop = true;
backgroundMusic.volume = 0.35;
backgroundMusic.preload = "auto";

const musicButton = document.getElementById("musicToggle");

function updateMusicButton() {
    musicButton.hidden = false;
    musicButton.textContent = backgroundMusic.paused
        ? "♫ Включить музыку"
        : "♫ Выключить музыку";
}

async function startBackgroundMusic() {
    try {
        await backgroundMusic.play();
        updateMusicButton();
    } catch (error) {
        // Браузер может запретить автозапуск до первого действия пользователя.
        updateMusicButton();
        console.info("Автозапуск музыки заблокирован браузером. Нажмите кнопку музыки.");
    }
}

musicButton.addEventListener("click", async () => {
    if (backgroundMusic.paused) {
        try {
            await backgroundMusic.play();
        } catch (error) {
            console.error("Не удалось включить музыку:", error);
        }
    } else {
        backgroundMusic.pause();
    }
    updateMusicButton();
});

startBackgroundMusic();
// ========================================
// НАША НОВАЯ ИГРОВАЯ КАРТА
// ========================================

const worldImage = new Image();
// Спрайты Дашули и Лёнечки
const characterSprites = new Image();
characterSprites.src = "characters_spritesheet.webp";

worldImage.src = "world.webp";

worldImage.onload = () => {
    console.log("Наша карта успешно загружена!");
};

worldImage.onerror = () => {
    console.error("Не удалось загрузить world.webp");
};
ctx.imageSmoothingEnabled = false;

const W = 480;
const H = 270;

// Размер игрового мира

const WORLD_W = 960;
const WORLD_H = 540;

let camera = { x: 0, y: 0 };

const keys = {};

const player = {
    x: 460,
    y: 350,
    maxSpeed: 138,
    acceleration: 760,
    friction: 980,
    vx: 0,
    vy: 0,
    direction: "down",
    moving: false,
    walkDistance: 0,
    idleTime: 0
};

// Лёнечка — самостоятельный персонаж с мягким следованием за Дашулей.
const lenya = {
    x: player.x + 96, y: player.y + 4,
    vx: 0, vy: 0,
    direction: "left",
    moving: false,
    walkDistance: 0,
    idleTime: 0,
    maxSpeed: 112
};

const greeting = {
    active: false, time: 0, duration: 2.35,
    cooldown: 0, needsSeparation: false
};

let lastFrameTime = 0;

// ========================================
// ВАШИ ВОСПОМИНАНИЯ
// ========================================

const memories = [
    {
        x: 145,
        y: 100,
        title: "Наше знакомство",
        date: "21 октября 2026",
        icon: "♡",
        text: "В этот день мы познакомились. Тогда я ещё не знала, насколько важным человеком ты станешь для меня."
    },
    {
        x: 755,
        y: 80,
        title: "Те самые три слова",
        date: "29 октября 2026 · 01:53",
        icon: "♡",
        text: "В эту ночь я впервые услышала от тебя «Я тебя люблю». Это время навсегда останется особенным."
    },
    {
        x: 410,
        y: 440,
        title: "Наш первый непростой день",
        date: "1 ноября 2026",
        icon: "♡",
        text: "Даже у самых красивых историй бывают непростые моменты. Главное — учиться понимать друг друга."
    },
    {
        x: 850,
        y: 310,
        title: "Теперь мы — это мы",
        date: "5 ноября 2026",
        icon: "♥",
        text: "В этот день мы начали встречаться. И я очень счастлива, что у нас появилась наша общая история."
    },
    {
        x: 480,
        y: 100,
        title: "Наш первый Новый год",
        date: "31 декабря 2026",
        icon: "♡",
        text: "Лёнечка, я хочу, чтобы впереди нас ждало ещё очень много праздников, встреч и счастливых воспоминаний. Я тебя люблю!"
    }
];

// ========================================
// РИСОВАНИЕ ПИКСЕЛЬНЫХ ОБЪЕКТОВ
// ========================================

function rect(x, y, w, h, color) {
    ctx.fillStyle = color;
    ctx.fillRect(Math.floor(x), Math.floor(y), w, h);
}

// Трава

function drawGrass() {

    rect(0, 0, WORLD_W, WORLD_H, "#526f61");

    for (let y = 0; y < WORLD_H; y += 32) {
        for (let x = 0; x < WORLD_W; x += 32) {

            let variation = (x * 7 + y * 13) % 5;

            const colors = [
                "#526f61",
                "#587765",
                "#5b7968",
                "#607d69",
                "#547361"
            ];

            rect(x, y, 32, 32, colors[variation]);

            rect(x + 7, y + 8, 2, 2, "#789078");
            rect(x + 23, y + 24, 2, 2, "#405e50");
        }
    }
}

// Дорожки

function drawPaths() {

    // Центральная дорожка

    rect(0, 315, WORLD_W, 48, "#887b78");
    rect(0, 320, WORLD_W, 38, "#a3978d");

    // Вертикальная дорожка

    rect(455, 0, 48, WORLD_H, "#887b78");
    rect(460, 0, 38, WORLD_H, "#a3978d");

    // Камешки

    for (let i = 0; i < 40; i++) {

        let x = (i * 73) % WORLD_W;
        let y = 325 + (i % 3) * 8;

        rect(x, y, 5, 3, "#c2b2a0");
    }
}

// Озеро

function drawLake() {

    rect(680, 25, 220, 145, "#283e53");

    rect(690, 35, 200, 125, "#477d91");

    rect(700, 45, 180, 105, "#619db0");

    rect(720, 65, 35, 3, "#a6d1d2");
    rect(790, 90, 50, 3, "#a6d1d2");
    rect(750, 125, 55, 3, "#a6d1d2");

    rect(680, 25, 220, 5, "#a1b5a0");
}

// Деревья

function drawTree(x, y) {

    // Тень
    ctx.fillStyle = "#263e38";
    ctx.beginPath();
    ctx.ellipse(x + 13, y + 37, 20, 8, 0, 0, Math.PI * 2);
    ctx.fill();

    // Ствол
    rect(x + 8, y + 22, 11, 17, "#75503c");
    rect(x + 11, y + 24, 3, 12, "#966746");

    // Нижняя часть кроны
    rect(x - 3, y + 12, 36, 17, "#315c49");
    rect(x + 2, y + 7, 27, 18, "#477d5a");

    // Верхняя часть
    rect(x + 4, y, 22, 17, "#67986c");
    rect(x + 9, y - 5, 13, 12, "#79a97a");

    // Светлые участки
    rect(x + 7, y + 4, 5, 5, "#a0c18b");
    rect(x + 19, y + 13, 6, 5, "#80ad78");
    rect(x + 1, y + 19, 5, 5, "#729c6d");

    // Тёмные участки
    rect(x - 3, y + 24, 7, 5, "#294e40");
    rect(x + 25, y + 23, 7, 5, "#294e40");
}

// Домик

function drawHouse(x, y) {

    // Тень
    rect(x - 7, y + 48, 82, 12, "#293d36");

    // Основание
    rect(x, y + 14, 68, 39, "#a77e68");

    // Стены
    rect(x + 5, y + 20, 58, 29, "#d0a58a");

    // Крыша
    rect(x - 8, y + 8, 84, 13, "#543b52");
    rect(x, y, 68, 13, "#76516c");
    rect(x + 9, y - 7, 49, 12, "#90627a");

    // Детали крыши
    rect(x + 5, y + 3, 58, 3, "#b17b91");
    rect(x - 4, y + 12, 8, 8, "#67445d");

    // Окна
    rect(x + 9, y + 26, 15, 15, "#f5c77e");
    rect(x + 43, y + 26, 15, 15, "#f5c77e");

    // Рамы
    rect(x + 15, y + 26, 3, 15, "#79534d");
    rect(x + 9, y + 32, 15, 3, "#79534d");

    rect(x + 49, y + 26, 3, 15, "#79534d");
    rect(x + 43, y + 32, 15, 3, "#79534d");

    // Дверь
    rect(x + 28, y + 32, 13, 21, "#563b4b");
    rect(x + 37, y + 42, 2, 2, "#f4c77c");

    // Свет от окон
    ctx.fillStyle = "rgba(255, 195, 110, 0.10)";
    ctx.beginPath();
    ctx.arc(x + 34, y + 36, 55, 0, Math.PI * 2);
    ctx.fill();
}

// Фонарь

function drawLamp(x, y) {

    rect(x + 7, y + 12, 4, 22, "#443d49");

    rect(x + 2, y + 2, 14, 12, "#59485b");

    rect(x + 5, y + 5, 8, 6, "#ffd48b");

    // Свет

    ctx.fillStyle = "rgba(255, 210, 133, 0.09)";
    ctx.beginPath();
    ctx.arc(x + 9, y + 10, 35, 0, Math.PI * 2);
    ctx.fill();
}

// ========================================
// ПЕРСОНАЖИ
// ========================================

// ========================================
// ДЕТАЛИЗИРОВАННЫЕ ПЕРСОНАЖИ
// ========================================

function drawCharacter(x, y, isDasha, state, greetingActive = false, greetingTime = 0) {
    const directionRows = { down: 0, left: 1, right: 2, up: 3 };
    const phaseOffset = isDasha ? 0 : 4;
    const frame = state.moving
        ? 1 + (Math.floor((state.walkDistance + phaseOffset) / 10) % 3)
        : 0;
    const column = isDasha ? frame : frame + 4;
    const cellW = 192, cellH = 256;
    const spriteW = isDasha ? 46 : 52;
    const spriteH = isDasha ? 62 : 70;
    const drawX = x - spriteW / 2;
    const idleBob = Math.sin(state.idleTime * 2.1 + (isDasha ? 0 : 0.8)) * 0.65;
    const walkBob = state.moving
        ? Math.abs(Math.sin((state.walkDistance / 10) * Math.PI)) * 1.15 : 0;
    const greetBob = greetingActive
        ? Math.sin(greetingTime * 8 + (isDasha ? 0 : 0.7)) * 1.15 : 0;
    const drawY = y - spriteH - (state.moving ? walkBob : idleBob + greetBob);

    ctx.fillStyle = "rgba(18, 12, 28, 0.28)";
    ctx.beginPath();
    ctx.ellipse(x, y - 1, isDasha ? 13 : 14, 4, 0, 0, Math.PI * 2);
    ctx.fill();

    if (characterSprites.complete && characterSprites.naturalWidth > 0) {
        ctx.drawImage(
            characterSprites,
            column * cellW,
            (directionRows[state.direction] ?? 0) * cellH,
            cellW, cellH,
            Math.round(drawX), Math.round(drawY), spriteW, spriteH
        );
    } else {
        rect(drawX + 12, drawY + 15, 18, 30, isDasha ? "#c9a5e5" : "#302b3c");
    }

    // Маленькая пиксельная поднятая ладошка во время приветствия.
    if (greetingActive) {
        const wave = Math.sin(greetingTime * 11 + (isDasha ? 0 : Math.PI / 2));
        const handX = x + (isDasha ? 13 : -15);
        const handY = drawY + 27 - wave * 2.2;
        ctx.fillStyle = isDasha ? "#e8b9a9" : "#d9a99b";
        ctx.fillRect(Math.round(handX), Math.round(handY), 4, 4);
        ctx.fillStyle = isDasha ? "#f4d5c8" : "#eac2b4";
        ctx.fillRect(Math.round(handX + 1), Math.round(handY - 2), 2, 3);
    }
}

function drawGreetingHearts() {
    if (!greeting.active) return;
    const progress = greeting.time / greeting.duration;
    const lift = Math.sin(progress * Math.PI) * 8;
    ctx.save();
    ctx.globalAlpha = Math.max(0, 1 - progress * 0.35);
    ctx.textAlign = "center";
    ctx.font = "10px sans-serif";
    ctx.fillStyle = "#ffd4ef";
    const centerX = (player.x + lenya.x) / 2;
    const topY = Math.min(player.y, lenya.y) - 78 - lift;
    ctx.fillText("♡", centerX, topY);
    ctx.font = "7px sans-serif";
    ctx.fillStyle = "#fff0fa";
    ctx.fillText("✦", centerX - 13, topY + 8);
    ctx.fillText("✧", centerX + 14, topY - 5);
    ctx.restore();
}

// СНЕГ
// ========================================

const snowflakes = [];

for (let i = 0; i < 90; i++) {

    snowflakes.push({
        x: Math.random() * W,
        y: Math.random() * H,
        speed: 0.3 + Math.random() * 0.8
    });

}

function drawSnow() {

    snowflakes.forEach(s => {

        s.y += s.speed;
        s.x += 0.15;

        if (s.y > H) {
            s.y = 0;
            s.x = Math.random() * W;
        }

        rect(s.x, s.y, 1, 1, "#ffffffcc");

    });

}

// ========================================
// РИСУЕМ МИР
// ========================================

function drawWorld() {

    ctx.clearRect(0, 0, W, H);

    ctx.save();

    // Следуем за камерой
    ctx.translate(-camera.x, -camera.y);

    // Рисуем настоящее изображение карты
    if (worldImage.complete && worldImage.naturalWidth > 0) {

        ctx.drawImage(
            worldImage,
            0,
            0,
            WORLD_W,
            WORLD_H
        );

    }

    // У каждого персонажа собственные координаты и цикл анимации.
    drawCharacter(player.x, player.y, true, player, greeting.active, greeting.time);
    drawCharacter(lenya.x, lenya.y, false, lenya, greeting.active, greeting.time);

    if (greeting.active) {
        drawGreetingHearts();
    } else if (!player.moving && !lenya.moving) {
        const pulse = (Math.sin(player.idleTime * 2.4) + 1) / 2;
        const heartY = Math.min(player.y, lenya.y) - 78 - Math.sin(player.idleTime * 1.5) * 2;
        ctx.save();
        ctx.globalAlpha = 0.25 + pulse * 0.35;
        ctx.fillStyle = "#ffd4ef";
        ctx.font = "10px sans-serif";
        ctx.textAlign = "center";
        ctx.fillText("♡", (player.x + lenya.x) / 2, heartY);
        ctx.restore();
    }

    ctx.restore();

    // Снег поверх игрового мира
    drawSnow();
}

// ========================================
// УПРАВЛЕНИЕ
// ========================================

// ========================================
// УПРАВЛЕНИЕ
// ========================================

document.addEventListener("keydown", e => {

    const key = e.code;

    if (
        key === "KeyW" ||
        key === "KeyA" ||
        key === "KeyS" ||
        key === "KeyD" ||
        key.startsWith("Arrow")
    ) {
        e.preventDefault();
    }

    keys[key] = true;

    // Направление фиксируется последней нажатой клавишей.
    // Повторяющиеся keydown-события не дёргают персонажа между направлениями.
    const directionByKey = {
        KeyW: "up", ArrowUp: "up",
        KeyA: "left", ArrowLeft: "left",
        KeyS: "down", ArrowDown: "down",
        KeyD: "right", ArrowRight: "right"
    };
    if (directionByKey[key] && !e.repeat) {
        player.direction = directionByKey[key];
    }

    if (key === "KeyE" && !greeting.active) {
        interact();
    }

});

document.addEventListener("keyup", e => {
    keys[e.code] = false;
});

window.addEventListener("blur", () => {
    // Не оставляем движение зажатым, если пользователь переключил окно.
    Object.keys(keys).forEach(key => keys[key] = false);
});

function update(deltaTime) {
    const dt = Math.min(deltaTime, 0.05);
    player.idleTime += dt;
    lenya.idleTime += dt;

    if (modal.classList.contains("active")) {
        player.vx = player.vy = lenya.vx = lenya.vy = 0;
        player.moving = lenya.moving = false;
        updateInteractionHint();
        return;
    }

    // Сценка приветствия: оба останавливаются и смотрят друг на друга.
    if (greeting.active) {
        greeting.time += dt;
        player.vx *= 0.72; player.vy *= 0.72;
        lenya.vx *= 0.72; lenya.vy *= 0.72;
        player.moving = lenya.moving = false;
        if (lenya.x >= player.x) {
            player.direction = "right"; lenya.direction = "left";
        } else {
            player.direction = "left"; lenya.direction = "right";
        }
        if (greeting.time >= greeting.duration) {
            greeting.active = false;
            greeting.time = 0;
            greeting.cooldown = 1.1;
            greeting.needsSeparation = true;
        }
        updateInteractionHint();
        return;
    }

    if (greeting.cooldown > 0) greeting.cooldown = Math.max(0, greeting.cooldown - dt);

    // Дашуля: управление WASD / стрелками.
    let inputX = 0, inputY = 0;
    if (keys["KeyW"] || keys["ArrowUp"]) inputY--;
    if (keys["KeyS"] || keys["ArrowDown"]) inputY++;
    if (keys["KeyA"] || keys["ArrowLeft"]) inputX--;
    if (keys["KeyD"] || keys["ArrowRight"]) inputX++;

    const inputLength = Math.hypot(inputX, inputY);
    if (inputLength > 0) {
        inputX /= inputLength; inputY /= inputLength;
        player.vx += inputX * player.acceleration * dt;
        player.vy += inputY * player.acceleration * dt;
        if (Math.abs(inputX) > Math.abs(inputY)) {
            player.direction = inputX > 0 ? "right" : "left";
        } else {
            player.direction = inputY > 0 ? "down" : "up";
        }
    } else {
        const speed = Math.hypot(player.vx, player.vy);
        const drop = player.friction * dt;
        if (speed <= drop) {
            player.vx = player.vy = 0;
        } else {
            const scale = (speed - drop) / speed;
            player.vx *= scale; player.vy *= scale;
        }
    }

    const pSpeed = Math.hypot(player.vx, player.vy);
    if (pSpeed > player.maxSpeed) {
        const scale = player.maxSpeed / pSpeed;
        player.vx *= scale; player.vy *= scale;
    }

    const oldPX = player.x, oldPY = player.y;
    player.x += player.vx * dt; player.y += player.vy * dt;
    player.x = Math.max(15, Math.min(WORLD_W - 25, player.x));
    player.y = Math.max(30, Math.min(WORLD_H - 50, player.y));
    if (player.x === 15 || player.x === WORLD_W - 25) player.vx = 0;
    if (player.y === 30 || player.y === WORLD_H - 50) player.vy = 0;
    const pDistance = Math.hypot(player.x - oldPX, player.y - oldPY);
    player.moving = pDistance > 0.08;
    player.walkDistance += pDistance;

    // Лёнечка выбирает позицию рядом с Дашулей и плавно её догоняет.
    let offsetX = player.direction === "right" ? -42 : 42;
    let offsetY = 3;
    if (player.direction === "up") { offsetX = 34; offsetY = 24; }
    if (player.direction === "down") { offsetX = 34; offsetY = -22; }
    const targetX = player.x + offsetX;
    const targetY = player.y + offsetY;
    const dx = targetX - lenya.x, dy = targetY - lenya.y;
    const distanceToTarget = Math.hypot(dx, dy);

    if (distanceToTarget > 4) {
        const desiredSpeed = Math.min(lenya.maxSpeed, distanceToTarget * 3.2);
        const desiredVX = dx / distanceToTarget * desiredSpeed;
        const desiredVY = dy / distanceToTarget * desiredSpeed;
        const ease = 1 - Math.exp(-7.5 * dt);
        lenya.vx += (desiredVX - lenya.vx) * ease;
        lenya.vy += (desiredVY - lenya.vy) * ease;
    } else {
        const damping = Math.exp(-10 * dt);
        lenya.vx *= damping; lenya.vy *= damping;
    }

    const oldLX = lenya.x, oldLY = lenya.y;
    lenya.x += lenya.vx * dt; lenya.y += lenya.vy * dt;
    lenya.x = Math.max(15, Math.min(WORLD_W - 25, lenya.x));
    lenya.y = Math.max(30, Math.min(WORLD_H - 50, lenya.y));
    const lDistance = Math.hypot(lenya.x - oldLX, lenya.y - oldLY);
    lenya.moving = lDistance > 0.08;
    lenya.walkDistance += lDistance;

    if (lDistance > 0.08) {
        if (Math.abs(lenya.vx) > Math.abs(lenya.vy)) {
            lenya.direction = lenya.vx > 0 ? "right" : "left";
        } else {
            lenya.direction = lenya.vy > 0 ? "down" : "up";
        }
    }

    // Камера держит обоих персонажей в кадре.
    const centerX = (player.x + lenya.x) / 2;
    const centerY = (player.y + lenya.y) / 2;
    const targetCameraX = Math.max(0, Math.min(WORLD_W - W, centerX - W / 2));
    const targetCameraY = Math.max(0, Math.min(WORLD_H - H, centerY - H / 2));
    const cameraEase = 1 - Math.exp(-8 * dt);
    camera.x += (targetCameraX - camera.x) * cameraEase;
    camera.y += (targetCameraY - camera.y) * cameraEase;

    // Когда Лёнечка подходит близко, запускается короткая сценка.
    const between = Math.hypot(player.x - lenya.x, player.y - lenya.y);
    if (greeting.needsSeparation && between > 88) greeting.needsSeparation = false;
    if (!greeting.needsSeparation && greeting.cooldown <= 0 && between < 62) {
        greeting.active = true;
        greeting.time = 0;
        player.vx = player.vy = lenya.vx = lenya.vy = 0;
        player.moving = lenya.moving = false;
        if (lenya.x >= player.x) {
            player.direction = "right"; lenya.direction = "left";
        } else {
            player.direction = "left"; lenya.direction = "right";
        }
    }

    updateInteractionHint();
}

// ========================================
// ВЗАИМОДЕЙСТВИЕ
// ========================================

const modal = document.getElementById("modal");
const interactionHint = document.getElementById("interaction");
const INTERACTION_DISTANCE = 60;

function getNearestMemory() {
    let nearest = null;
    let nearestDistance = INTERACTION_DISTANCE;

    memories.forEach(memory => {
        const distance = Math.hypot(
            player.x - memory.x,
            player.y - memory.y
        );

        if (distance < nearestDistance) {
            nearestDistance = distance;
            nearest = memory;
        }
    });

    return nearest;
}

function updateInteractionHint() {
    const nearest = getNearestMemory();
    interactionHint.classList.toggle("visible", Boolean(nearest));
}

function interact() {
    const nearest = getNearestMemory();
    if (!nearest) return;

    document.getElementById("modalIcon").textContent = nearest.icon;
    document.getElementById("modalTitle").textContent = nearest.title;
    document.getElementById("modalDate").textContent = nearest.date;
    document.getElementById("modalText").textContent = nearest.text;

    modal.classList.add("active");
}

document.getElementById("closeModal").onclick = () => {
    modal.classList.remove("active");
};

document.addEventListener("keydown", e => {

    if (e.key === "Escape") {
        modal.classList.remove("active");
    }

});

// ========================================
// ИГРОВОЙ ЦИКЛ
// ========================================

function gameLoop(timestamp) {
    const deltaTime = lastFrameTime
        ? Math.min((timestamp - lastFrameTime) / 1000, 0.05)
        : 1 / 60;
    lastFrameTime = timestamp;

    update(deltaTime);
    drawWorld();

    requestAnimationFrame(gameLoop);
}

requestAnimationFrame(gameLoop);