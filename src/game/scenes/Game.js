import { Scene } from 'phaser';
import * as Phaser from 'phaser';

const WIDTH = 960;
const HEIGHT = 540;
const PLAYER_X = 220;
const INITIAL_GROUND_Y = 450;

// Paleta inspirada en el boceto
const PALETTE = {
    bgDark: 0x240805,
    bgStripe: 0x5c2920,
    bgStripeBright: 0x7a3b30,
    sandMain: 0xd39463,
    sandDark: 0xb97848,
    hazardRed: 0x9c3923,
    railGrey: 0x6b7075,
    railDark: 0x464a4e,
    cartBody: 0x45474a,
    cartRim: 0x2c2e30,
    spokeDark: 0x1a1b1d,
    hatTan: 0xc4905e,
    skinWarm: 0xd89970,
    shirtRed: 0xb82520,
    shirtCheck: 0xf7e7e2,
    batBlue: 0x1d49b8,
    batWing: 0x6f28d9,
    batWingEdge: 0x2548c4,
    fangWhite: 0xffffff
};

export class Game extends Scene {
    constructor() {
        super('Game');
    }

    init(data) {
        this.playerName = (data.playerName || 'Minero').slice(0, 24);
    }

    create() {

        // Música y sonidos ambientales
        this.music = this.sound.add('musica_fondo_partida', {
            loop: true,
            volume: 0.35
        });

        this.cartSound = this.sound.add('carrito_moviendose', {
            loop: true,
            volume: 0.25
        });

        this.music.play();
        this.cartSound.play();


        this.cameras.main.setBackgroundColor('#240805');
        this.physics.world.setBounds(0, 0, WIDTH, HEIGHT);

        this.elapsed = 0;
        this.lives = 3;
        this.birdsDefeated = 0;
        this.ammoMax = 5;
        this.ammo = this.ammoMax;
        this.speed = 210;
        this.difficulty = 0;
        this.difficultyLevel = 0;
        this.invulnerableUntil = 0;
        this.isGameOver = false;
        this.platforms = [];
        this.platformGroup = null;
        this.birds = [];
        this.bullets = [];
        this.reloadTimer = null;
        this.reloadAt = null;
        this.weaponAngle = 0;
        this.muzzleUntil = 0;
        this.birdGroup = this.physics.add.group();
        this.bulletGroup = this.physics.add.group();
        this.wheelRotation = 0;

        this.drawCave();
        this.createPlatform(-120, 1200, INITIAL_GROUND_Y);
        this.createPlayer();
        this.createHud();
        this.createControls();
        this.createInputs();

        this.birdTimer = this.time.addEvent({
            delay: 2500,
            callback: this.spawnBird,
            callbackScope: this,
            loop: true
        });

        this.physics.add.overlap(this.bulletGroup, this.birdGroup, this.hitBird, undefined, this);
        this.physics.add.overlap(this.player, this.birdGroup, this.hitPlayer, undefined, this);
        this.events.once('shutdown', this.shutdownGame, this);
    }

    pauseAudio() {
        this.music?.pause();
        this.cartSound?.pause();
    }

    resumeAudio() {
        this.music?.resume();
        this.cartSound?.resume();
    }

    createPlayer() {
        this.wasGrounded = true;
        this.player = this.add.rectangle(PLAYER_X, INITIAL_GROUND_Y - 25, 82, 50, 0xffffff, 0);
        this.physics.add.existing(this.player);
        this.player.body.setCollideWorldBounds(false);
        this.player.body.setGravityY(1450);
        this.player.body.setMaxVelocity(1000, 950);

        this.cartGraphics = this.add.graphics().setDepth(5);
        this.minerGraphics = this.add.graphics().setDepth(6);
        this.physics.add.collider(this.player, this.platformGroup);
    }

    createPlatform(x, width, topY) {
        if (!this.platformGroup) {
            this.platformGroup = this.physics.add.staticGroup();
        }
        const segmentWidth = 28;
        const segmentCount = Math.ceil(width / segmentWidth);
        const segments = [];
        const startY = this.platforms.length
            ? this.platforms[this.platforms.length - 1].endY
            : topY;

        for (let index = 0; index < segmentCount; index++) {
            const segmentX = x + index * segmentWidth;
            const actualWidth = Math.min(segmentWidth + 2, width - index * segmentWidth);
            const interpolation = segmentCount <= 1 ? 1 : index / (segmentCount - 1);
            const segmentTopY = Phaser.Math.Linear(startY, topY, interpolation);
            const segmentHeight = HEIGHT - segmentTopY + 45;
            const ground = this.add.rectangle(
                segmentX + actualWidth / 2,
                segmentTopY + segmentHeight / 2,
                actualWidth,
                segmentHeight,
                PALETTE.sandMain
            ).setAlpha(0);

            this.physics.add.existing(ground, true);
            this.platformGroup.add(ground);
            segments.push(ground);
        }

        this.platforms.push({ x, width, topY: startY, endY: topY, segments });
    }

    createHud() {
        this.hudPanel = this.add.graphics().setDepth(20);
        this.hudPanel.fillStyle(0x1b0907, 0.92);
        this.hudPanel.fillRoundedRect(20, 18, 445, 76, 16);
        this.hudPanel.lineStyle(1.5, 0xc4905e, 0.8);
        this.hudPanel.strokeRoundedRect(20, 18, 445, 76, 16);

        this.nameText = this.add.text(40, 28, this.playerName.toUpperCase(), {
            fontFamily: 'Arial, sans-serif',
            fontSize: '13px',
            fontStyle: 'bold',
            color: '#e5b98a',
            letterSpacing: 2
        }).setDepth(21);

        this.statsText = this.add.text(40, 51, '', {
            fontFamily: 'Arial, sans-serif',
            fontSize: '17px',
            fontStyle: 'bold',
            color: '#fff4e6'
        }).setDepth(21);

        this.add.text(490, 28, 'DUSTY', {
            fontFamily: 'Arial, sans-serif',
            fontSize: '15px',
            fontStyle: 'bold',
            color: '#e6b07e',
            letterSpacing: 1
        }).setOrigin(0.5).setDepth(21);

        this.updateHud();
    }

    createControls() {
        this.add.text(76, 477, 'SALTAR', {
            fontFamily: 'Arial, sans-serif',
            fontSize: '10px',
            fontStyle: 'bold',
            color: '#f3d8bc'
        }).setOrigin(0.5).setDepth(20);

        this.add.text(882, 477, 'DISPARAR', {
            fontFamily: 'Arial, sans-serif',
            fontSize: '10px',
            fontStyle: 'bold',
            color: '#f3d8bc'
        }).setOrigin(0.5).setDepth(20);

        this.jumpButton = this.makeActionButton(76, 435, '↑', () => this.jump());
        this.fireButton = this.makeActionButton(882, 435, '●', () => this.shoot(850, this.player.y));

        this.ammoText = this.add.text(882, 361, '', {
            fontFamily: 'Arial, sans-serif',
            fontSize: '12px',
            fontStyle: 'bold',
            color: '#f4c78e'
        }).setOrigin(0.5).setDepth(21);

        this.ammoGraphics = this.add.graphics().setDepth(21);

        this.pauseButton = this.add.circle(914, 46, 22, 0x38120e, 0.95)
            .setStrokeStyle(1.5, 0xc4905e, 0.85)
            .setInteractive({ useHandCursor: true })
            .setDepth(22);

        this.add.text(914, 46, 'Ⅱ', {
            fontFamily: 'Arial, sans-serif',
            fontSize: '17px',
            fontStyle: 'bold',
            color: '#ffffff'
        }).setOrigin(0.5).setDepth(23);

        this.pauseButton.on('pointerdown', () => this.pauseGame());
    }

    makeActionButton(x, y, label, callback) {
        const button = this.add.circle(x, y, 31, 0x38120e, 0.9)
            .setStrokeStyle(2, 0xc4905e, 0.85)
            .setInteractive({ useHandCursor: true })
            .setDepth(20);

        this.add.text(x, y, label, {
            fontFamily: 'Arial, sans-serif',
            fontSize: label === '↑' ? '26px' : '17px',
            fontStyle: 'bold',
            color: '#fff4e6'
        }).setOrigin(0.5).setDepth(21);

        button.on('pointerdown', callback);
        return button;
    }

    createInputs() {
        this.keys = this.input.keyboard.createCursorKeys();
        this.jumpKey = this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.SPACE);
        this.fireKey = this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.X);
        this.pauseKeys = [
            this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.P),
            this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.ESC)
        ];

        this.pointerShootHandler = (pointer) => {
            const pauseControl = pointer.x >= 880 && pointer.y <= 75;
            const jumpControl = pointer.x <= 130 && pointer.y >= 395;
            const fireControl = pointer.x >= 830 && pointer.y >= 395;
            const hud = pointer.y <= 100;
            if (!pauseControl && !jumpControl && !fireControl && !hud) {
                this.shoot(pointer.worldX, pointer.worldY);
            }
        };
        this.input.on('pointerdown', this.pointerShootHandler);
    }

    drawCave() {
        const cave = this.add.graphics().setDepth(-10);
        cave.fillStyle(PALETTE.bgDark, 1);
        cave.fillRect(0, 0, WIDTH, HEIGHT);

        // Líneas horizontales de fondo estilo tablones del boceto
        for (let y = 26; y < HEIGHT - 60; y += 26) {
            const isAccent = y % 78 === 0;
            cave.lineStyle(isAccent ? 2.5 : 1.5, isAccent ? PALETTE.bgStripeBright : PALETTE.bgStripe, isAccent ? 0.65 : 0.45);
            cave.lineBetween(0, y, WIDTH, y);
        }

        // Franja inferior cálida de fondo para acompañar la arena
        cave.fillStyle(PALETTE.sandDark, 0.35);
        cave.fillRect(0, INITIAL_GROUND_Y - 10, WIDTH, HEIGHT - INITIAL_GROUND_Y + 10);

        this.rocks = [];
        this.trackGraphics = this.add.graphics().setDepth(3);
        this.oreGraphics = this.add.graphics().setDepth(2);
    }

    update(time, delta) {
        if (this.isGameOver) return;

        if (!this.wasGrounded && this.player.body.blocked.down) {
            this.wasGrounded = true;
            this.sound.play('carrito_aterrizar', { volume: 0.5 });
        }

        this.elapsed += delta / 1000;

        // Dificultad progresiva
        this.difficultyLevel = Math.min(
            Math.floor(this.elapsed / 20),
            5
        );

        this.difficulty = this.difficultyLevel / 5;

        // Velocidad progresiva del escenario
        this.speed = 210 + (this.difficultyLevel * 28);

        this.wheelRotation += delta * (this.speed / 130);
        this.updateScenery(delta);

        if (Phaser.Input.Keyboard.JustDown(this.jumpKey) || Phaser.Input.Keyboard.JustDown(this.keys.up)) {
            this.jump();
        }

        if (Phaser.Input.Keyboard.JustDown(this.fireKey)) {
            this.shoot(WIDTH, this.player.y - 20);
        }

        if (this.pauseKeys.some((key) => Phaser.Input.Keyboard.JustDown(key))) {
            this.pauseGame();
            return;
        }

        this.updatePlatforms(delta);
        this.updateBirds(delta);
        this.updateBullets();
        this.updateCart();
        this.updateHud();

        if (this.player.y > HEIGHT + 45) {
            this.endGame();
        }
    }

    updatePlatforms(delta) {
        const movement = this.speed * (delta / 1000);
        this.platforms.forEach((platform) => {
            platform.x -= movement;
            platform.segments.forEach((ground, index) => {
                ground.x = platform.x + index * 28 + ground.width / 2;
                ground.body.updateFromGameObject();
            });
        });

        this.platforms = this.platforms.filter((platform) => {
            if (platform.x + platform.width < -40) {
                platform.segments.forEach((ground) => ground.destroy());
                return false;
            }
            return true;
        });

        const lastPlatform = this.platforms[this.platforms.length - 1];
        if (lastPlatform && lastPlatform.x + lastPlatform.width < WIDTH + 280) {
            // Las plataformas se acortan progresivamente
            const nextWidth = Phaser.Math.Between(520, 670)
                - (this.difficulty * 45);

            // Los huecos se vuelven más grandes progresivamente
            const gap = Phaser.Math.Between(105, 132)
                + (this.difficulty * 30);
            const nextX = lastPlatform.x + lastPlatform.width + gap;
            const nextTopY = Phaser.Math.Clamp(
                lastPlatform.endY + Phaser.Math.Between(-28, 28),
                402,
                462
            );
            this.createPlatform(nextX, nextWidth, nextTopY);
        }

        this.drawTrack();
    }

    drawTrack() {
        const graphics = this.trackGraphics;
        graphics.clear();
        this.oreGraphics.clear();

        this.platforms.forEach(({ x, width, topY, endY }, platformIdx) => {
            const left = x;
            const right = x + width;
            const topAt = (position) => Phaser.Math.Linear(topY, endY, (position - left) / width);

            // Suelo de arena cálida del boceto
            graphics.fillStyle(PALETTE.sandMain, 1);
            graphics.beginPath();
            graphics.moveTo(left, topAt(left));
            graphics.lineTo(right, topAt(right));
            graphics.lineTo(right, HEIGHT + 45);
            graphics.lineTo(left, HEIGHT + 45);
            graphics.closePath();
            graphics.fillPath();

            // Sombra sutil bajo la vía
            graphics.fillStyle(PALETTE.sandDark, 0.75);
            graphics.fillRect(left, topAt(left) + 22, width, 16);

            // Durmientes verticales grises entre los rieles
            for (let position = left + 10; position < right - 10; position += 36) {
                const y = topAt(position);
                graphics.fillStyle(PALETTE.railGrey, 1);
                graphics.fillRect(position, y - 4, 14, 24);
                graphics.lineStyle(1.5, PALETTE.railDark, 1);
                graphics.strokeRect(position, y - 4, 14, 24);
            }

            // Riel superior e inferior grises como en el boceto
            graphics.lineStyle(6, PALETTE.railGrey, 1);
            graphics.lineBetween(left, topAt(left) - 4, right, topAt(right) - 4);
            graphics.lineBetween(left, topAt(left) + 16, right, topAt(right) + 16);

            graphics.lineStyle(1.5, PALETTE.railDark, 1);
            graphics.lineBetween(left, topAt(left) - 7, right, topAt(right) - 7);
            graphics.lineBetween(left, topAt(left) + 19, right, topAt(right) + 19);

            // Detalles de roca/señalización cálida en el suelo
            this.oreGraphics.fillStyle(PALETTE.hazardRed, 0.85);
            for (let position = left + 90 + (platformIdx % 2) * 60; position < right - 60; position += 210) {
                const y = topAt(position) + 52;
                this.oreGraphics.fillTriangle(position, y - 16, position - 16, y + 12, position + 16, y + 12);
            }
        });
    }

    updateScenery(delta) {
        const movement = this.speed * (delta / 1000) * 0.58;
        this.rocks.forEach((rock) => {
            rock.x -= movement;
            if (rock.x < -40) rock.x = WIDTH + Phaser.Math.Between(80, 260);
            rock.setX(rock.x);
        });
    }

    updateCart() {
        const graphics = this.cartGraphics;
        graphics.clear();
        graphics.setPosition(this.player.x, this.player.y);
        graphics.setAlpha(this.elapsed * 1000 < this.invulnerableUntil
            ? (Math.floor(this.elapsed * 16) % 2 ? 0.35 : 1)
            : 1);

        // Ruedas con rayos oscuros estilo boceto
        for (const wheelX of [-26, 26]) {
            const wheelY = 18;
            graphics.fillStyle(PALETTE.cartRim, 1);
            graphics.fillCircle(wheelX, wheelY, 15);

            graphics.lineStyle(2.5, PALETTE.spokeDark, 1);
            for (let i = 0; i < 4; i++) {
                const angle = this.wheelRotation + (i * Math.PI) / 4;
                const dx = Math.cos(angle) * 13;
                const dy = Math.sin(angle) * 13;
                graphics.lineBetween(wheelX - dx, wheelY - dy, wheelX + dx, wheelY + dy);
            }
        }

        // Cuerpo de vagoneta gris oscuro con borde superior acampanado
        graphics.fillStyle(PALETTE.cartBody, 1);
        graphics.beginPath();
        graphics.moveTo(-46, -14);
        graphics.lineTo(48, -14);
        graphics.lineTo(38, 12);
        graphics.lineTo(-36, 12);
        graphics.closePath();
        graphics.fillPath();

        graphics.lineStyle(2, PALETTE.cartRim, 1);
        graphics.strokePath();

        // Minero: sombrero canela, rostro cálido y camisa roja a cuadros
        const miner = this.minerGraphics;
        miner.clear();
        miner.setPosition(this.player.x, this.player.y);
        miner.setAlpha(graphics.alpha);

        // Camisa roja base
        miner.fillStyle(PALETTE.shirtRed, 1);
        miner.fillRoundedRect(-14, -36, 26, 22, 4);

        // Cuadros claros sobre la camisa
        miner.lineStyle(1.5, PALETTE.shirtCheck, 0.85);
        for (let cx = -11; cx <= 9; cx += 6) {
            miner.lineBetween(cx, -35, cx, -15);
        }
        for (let cy = -33; cy <= -17; cy += 6) {
            miner.lineBetween(-13, cy, 11, cy);
        }

        // Cabeza y bigote
        miner.fillStyle(PALETTE.skinWarm, 1);
        miner.fillCircle(-1, -45, 9);
        miner.fillStyle(0x7c3f24, 1);
        miner.fillRoundedRect(-2, -43, 10, 4, 2);

        // Sombrero de ala ancha color canela
        miner.fillStyle(PALETTE.hatTan, 1);
        miner.fillRoundedRect(-18, -53, 34, 5, 2);
        miner.fillRoundedRect(-10, -61, 16, 9, 3);

        // Brazo y escopeta/arma
        const gunAngle = this.weaponAngle ?? 0;
        const gunStartX = 8;
        const gunStartY = -27;
        const gunEndX = gunStartX + Math.cos(gunAngle) * 26;
        const gunEndY = gunStartY + Math.sin(gunAngle) * 26;

        miner.lineStyle(6, PALETTE.skinWarm, 1);
        miner.lineBetween(2, -26, gunStartX, gunStartY);

        miner.lineStyle(6, 0x2c2a29, 1);
        miner.lineBetween(gunStartX, gunStartY, gunEndX, gunEndY);
        miner.lineStyle(2.5, 0x8f5b38, 1);
        miner.lineBetween(gunStartX, gunStartY, gunStartX + Math.cos(gunAngle) * 10, gunStartY + Math.sin(gunAngle) * 10);

        if (this.muzzleUntil > this.time.now) {
            miner.fillStyle(0xffd06f, 0.95);
            miner.fillCircle(gunEndX, gunEndY, 5);
        }
    }

    updateBirds(delta) {
        // Menor intervalo entre apariciones conforme aumenta la dificultad
        this.birdTimer.delay = 2500 - (this.difficulty * 900);

        this.birds.forEach((bird) => {
            bird.body.x -= (
                this.speed + 60 + this.difficulty * 60
            ) * (delta / 1000);
            bird.body.body.updateFromGameObject();
            bird.phase += delta * 0.012;

            bird.visual.clear();
            bird.visual.setPosition(bird.body.x, bird.body.y);
            const wing = Math.sin(bird.phase) * 7;

            // Alas moradas con borde azul del boceto
            bird.visual.fillStyle(PALETTE.batWing, 1);
            bird.visual.lineStyle(2.5, PALETTE.batWingEdge, 1);

            // Ala izquierda
            bird.visual.beginPath();
            bird.visual.moveTo(-10, -2);
            bird.visual.lineTo(-26, -16 - wing);
            bird.visual.lineTo(-30, -4 - wing * 0.5);
            bird.visual.lineTo(-22, 3 - wing * 0.4);
            bird.visual.lineTo(-27, 11 + wing * 0.3);
            bird.visual.lineTo(-10, 5);
            bird.visual.closePath();
            bird.visual.fillPath();
            bird.visual.strokePath();

            // Ala derecha
            bird.visual.beginPath();
            bird.visual.moveTo(10, -2);
            bird.visual.lineTo(26, -16 - wing);
            bird.visual.lineTo(30, -4 - wing * 0.5);
            bird.visual.lineTo(22, 3 - wing * 0.4);
            bird.visual.lineTo(27, 11 + wing * 0.3);
            bird.visual.lineTo(10, 5);
            bird.visual.closePath();
            bird.visual.fillPath();
            bird.visual.strokePath();

            // Cuerpo y orejas azules
            bird.visual.fillStyle(PALETTE.batBlue, 1);
            bird.visual.fillCircle(0, 0, 14);
            bird.visual.fillTriangle(-11, -7, -14, -18, -3, -12);
            bird.visual.fillTriangle(11, -7, 14, -18, 3, -12);

            // Ojos oscuros y colmillos blancos
            bird.visual.fillStyle(0x0b1021, 1);
            bird.visual.fillCircle(-5, -3, 2.5);
            bird.visual.fillCircle(5, -3, 2.5);

            bird.visual.fillStyle(PALETTE.fangWhite, 1);
            bird.visual.fillTriangle(-7, 4, -3, 4, -5, 12);
            bird.visual.fillTriangle(3, 4, 7, 4, 5, 12);
        });

        this.birds = this.birds.filter((bird) => {
            if (bird.body.x < -60) {
                bird.body.destroy();
                bird.visual.destroy();
                return false;
            }
            return true;
        });
    }

    updateBullets() {
        this.bullets = this.bullets.filter((bullet) => {
            if (!bullet.active || bullet.x < -20 || bullet.x > WIDTH + 20 || bullet.y < -20 || bullet.y > HEIGHT + 20) {
                if (bullet.active) bullet.destroy();
                return false;
            }
            return true;
        });
    }

    spawnBird() {
        if (this.isGameOver) return;
        const y = Phaser.Math.Clamp(this.player.y + Phaser.Math.Between(-65, 20), 210, 470);
        const body = this.add.rectangle(WIDTH + 40, y, 39, 27, 0xffffff, 0);
        this.physics.add.existing(body);
        body.body.setAllowGravity(false);
        body.body.setImmovable(true);
        this.birdGroup.add(body);
        const visual = this.add.graphics().setDepth(6);
        this.birds.push({ body, visual, phase: Math.random() * Math.PI * 2 });
        this.sound.play('enemigo_volar', { volume: 0.25 });
    }

    jump() {
        if (!this.player?.body || !this.player.body.blocked.down) return;

        this.player.body.setVelocityY(-650);
        this.wasGrounded = false;

        this.sound.play('carrito_salta', { volume: 0.5 });
    }

    shoot(targetX, targetY) {
        if (this.isGameOver || this.ammo <= 0) return;
        this.sound.play('disparo_jugador', { volume: 0.4 });
        this.weaponAngle = Phaser.Math.Clamp(
            Phaser.Math.Angle.Between(this.player.x, this.player.y - 30, targetX, targetY),
            -Math.PI * 0.68,
            Math.PI * 0.12
        );
        this.muzzleUntil = this.time.now + 90;
        const muzzleX = 15 + Math.cos(this.weaponAngle) * 27;
        const muzzleY = -30 + Math.sin(this.weaponAngle) * 27;
        const bullet = this.add.circle(this.player.x + muzzleX, this.player.y + muzzleY, 5, 0xffd064);
        this.physics.add.existing(bullet);
        this.bulletGroup.add(bullet);
        bullet.body.setAllowGravity(false);
        bullet.body.setVelocity(
            Math.cos(this.weaponAngle) * 680,
            Math.sin(this.weaponAngle) * 680
        );
        this.bullets.push(bullet);
        this.ammo--;
        if (!this.reloadTimer) {
            this.reloadAt = this.time.now + 950;
            this.reloadTimer = this.time.addEvent({
                delay: 950,
                loop: true,
                callback: () => {
                    this.ammo = Math.min(this.ammoMax, this.ammo + 1);
                    this.reloadAt = this.ammo < this.ammoMax ? this.time.now + 950 : null;
                    this.updateHud();
                    if (this.ammo === this.ammoMax) {
                        this.reloadTimer.remove();
                        this.reloadTimer = null;
                    }
                }
            });
        }
        this.updateHud();
    }

    hitBird(bullet, birdBody) {
        const birdIndex = this.birds.findIndex((bird) => bird.body === birdBody);
        if (birdIndex === -1) return;
        const bird = this.birds[birdIndex];
        const hitX = birdBody.x;
        const hitY = birdBody.y;
        this.birds.splice(birdIndex, 1);
        bullet.destroy();
        bird.body.destroy();
        bird.visual.destroy();
        this.birdsDefeated++;
        this.updateHud();

        const burst = this.add.circle(hitX, hitY, 5, 0xffbd59, 0.8).setDepth(8);
        this.tweens.add({
            targets: burst,
            scale: 4,
            alpha: 0,
            duration: 250,
            onComplete: () => burst.destroy()
        });
    }

    hitPlayer(player, birdBody) {
        const birdIndex = this.birds.findIndex((bird) => bird.body === birdBody);
        if (birdIndex === -1 || this.elapsed * 1000 < this.invulnerableUntil) return;
        const bird = this.birds[birdIndex];
        this.birds.splice(birdIndex, 1);
        bird.body.destroy();
        bird.visual.destroy();

        this.lives = Math.max(0, this.lives - 1);
        this.sound.play('jugador_daño', { volume: 0.6 });
        this.invulnerableUntil = this.elapsed * 1000 + 1300;
        this.cameras.main.shake(180, 0.008);
        this.updateHud();
        if (this.lives === 0) this.endGame();
    }

    updateHud() {
        if (!this.statsText) return;
        const seconds = Math.floor(this.elapsed);
        const currentScore = seconds * 10 + this.lives * 100 + this.birdsDefeated * 25;
        const hearts = '♥'.repeat(this.lives) + '♡'.repeat(3 - this.lives);

        this.statsText.setText(`${hearts}   ${this.formatTime(seconds)}   ${currentScore} PTS`);

        this.difficultyText?.setText(
            `PELIGRO ${this.difficultyLevel + 1}/6`
        );
        
        this.statsText.setText(`${hearts}   ${this.formatTime(seconds)}   ${currentScore} PTS`);
        if (this.ammoText) {
            this.ammoText.setText(`BALAS ${this.ammo}/${this.ammoMax}`);
            const meter = this.ammoGraphics;
            meter.clear();
            const startX = 852;
            const y = 380;
            for (let index = 0; index < this.ammoMax; index++) {
                meter.fillStyle(index < this.ammo ? 0xf0c66f : 0x38352e, 1);
                meter.fillRoundedRect(startX + index * 13, y, 9, 17, 3);
                meter.lineStyle(1, 0x9e8957, 0.9);
                meter.strokeRoundedRect(startX + index * 13, y, 9, 17, 3);
            }
            if (this.ammo < this.ammoMax && this.reloadAt) {
                const progress = Phaser.Math.Clamp(1 - (this.reloadAt - this.time.now) / 950, 0, 1);
                meter.fillStyle(0x80683e, 0.7);
                meter.fillRoundedRect(startX, y + 22, this.ammoMax * 13 - 4, 4, 2);
                meter.fillStyle(0xf0c66f, 1);
                meter.fillRoundedRect(startX, y + 22, (this.ammoMax * 13 - 4) * progress, 4, 2);
            }
        }
    }

    formatTime(seconds) {
        const minutes = Math.floor(seconds / 60).toString().padStart(2, '0');
        const remainder = (seconds % 60).toString().padStart(2, '0');
        return `${minutes}:${remainder}`;
    }

    pauseGame() {
        this.pauseAudio();
        this.scene.pause();
        this.scene.launch('Pause');
    }

    endGame() {
        if (this.isGameOver) return;
        this.isGameOver = true;
        //this.shutdownGame();
        const time = Math.floor(this.elapsed);
        const score = 10 * time + 100 * this.lives + 25 * this.birdsDefeated;
        this.scene.start('GameOver', {
            playerName: this.playerName,
            time,
            lives: this.lives,
            birds: this.birdsDefeated,
            score
        });
    }

    shutdownGame() {
        if (this.pointerShootHandler) {
            this.input.off('pointerdown', this.pointerShootHandler);
            this.pointerShootHandler = null;
        }
        this.birdTimer?.remove();
        this.birdTimer = null;
        this.reloadTimer?.remove();
        this.reloadTimer = null;
        this.reloadAt = null;

        this.music?.stop();
        this.cartSound?.stop();

        this.music?.destroy();
        this.cartSound?.destroy();
    }
}