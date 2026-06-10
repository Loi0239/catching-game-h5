let canvas;
let gameWorld;

window.onload = () => {
    "use strict";

    canvas = document.getElementById("canvas");
    canvas.width = 800;
    canvas.height = 520;

    gameWorld = new Game(canvas);
    window.gameWorld = gameWorld;
    window.requestAnimationFrame((timeStamp) => gameWorld.gameLoop(timeStamp));
};

const BACKGROUND_COLOR = "#0f172a";
const FLOOR_COLOR = "#1e293b";
const CATCHER_WIDTH = 110;
const CATCHER_HEIGHT = 28;
const START_LIVES = 3;
const FALL_SPEED = 100;
//const OBSTACLE_SPEED = 220;
const FLOOR_HEIGHT = 36;
const WIDTH_COLUMN = 42

class Game {
    constructor(canvas) {
        this.canvas = canvas;
        this.context = canvas.getContext("2d");
        this.width = canvas.width;
        this.height = canvas.height;
        this.ui = new GameUI(canvas);

        this.score = 0;
        this.lives = START_LIVES;
        this.run = false;
        this.gameOver = false;
        this.oldTimeStamp = 0;
        this.spawnTimer = 0;
        this.spawnTime = 1.1;
        this.countBonus = 0;
        this.maxLives = START_LIVES;
        this.countColumn = Math.floor(canvas.width/WIDTH_COLUMN);
        this.fallSpeed = FALL_SPEED;
        
        this.heart = 0;
        this.shoes = 0;

        this.fallingObjects = [];
        this.obstacles = [];

        this.heatImage = this.srcImage("img/heart.png");
        this.shoesImage = this.srcImage("img/shoes.png");

        this.createActors();
        this.listenForPlayerInput();
        this.draw();
        this.showStart();
    }

    createActors() {
        this.catcher = new Catcher(
            this.context,
            this.width / 2 - CATCHER_WIDTH / 2,
            this.height - 64,
            CATCHER_WIDTH,
            CATCHER_HEIGHT
        );
    }

    listenForPlayerInput() {
        window.addEventListener("keydown", (event) => {
            if (event.code === "ArrowLeft") {
                this.catcher.moveLeft = true;
            } else if (event.code === "ArrowRight") {
                this.catcher.moveRight = true;
            }
        });

        window.addEventListener("keyup", (event) => {
            if (event.code === "ArrowLeft") {
                this.catcher.moveLeft = false;
            } else if (event.code === "ArrowRight") {
                this.catcher.moveRight = false;
            }
        });

        // this.canvas.addEventListener("mousemove", (event) => {
        //     if (!this.run || this.gameOver) {
        //         return;
        //     }

        //     this.catcher.moveToCenter(this.canvasX(event.clientX), this.width);
        // });

        this.canvas.addEventListener("touchmove", (event) => {
            if (!this.run || this.gameOver) {
                return;
            }

            let touch = event.targetTouches[0];
            this.catcher.moveToCenter(this.canvasX(touch.clientX), this.width);
        });
    }

    gameLoop(timeStamp) {
        let secondsPassed = (timeStamp - this.oldTimeStamp) / 1000 || 0;
        secondsPassed = Math.min(secondsPassed, 0.05);
        this.oldTimeStamp = timeStamp;

        if (this.run) {
            this.update(secondsPassed);
        }

        this.draw();
        window.requestAnimationFrame((nextTimeStamp) => this.gameLoop(nextTimeStamp));
    }

    update(secondsPassed) {
        this.catcher.update(secondsPassed, this.width, this.shoes);

        // TODO: Spawn falling objects and obstacles.
        // Hint: call this.spawnItems(secondsPassed).
        this.spawnItems(secondsPassed)

        // TODO: Update falling objects and obstacles.
        // Hint: loop over this.fallingObjects and this.obstacles.
        for(let i = 0; i < this.fallingObjects.length; i++){
            this.fallingObjects[i].update(secondsPassed);
        }

        for(let i=0; i < this.obstacles.length; i++){
            this.obstacles[i].update(secondsPassed);
        }

        // TODO: Check if catcher touches a falling object.
        // If yes, increase score and remove that object.

        // TODO: Check if catcher touches an obstacle.
        // If yes, lose a life and remove that obstacle.
        for(let i = this.fallingObjects.length - 1; i >=0; i--){
            let obj = this.fallingObjects[i];

            if(this.rectCircleCollision(this.catcher, obj)){
                this.calcEffect(obj);
                //xóa 1 phần tử từ vị trí i đễn cuối mảng
                this.fallingObjects.splice(i, 1);
            }else if(obj.y + obj.height/2 > this.height - 50 && obj.objType === "default"){
                this.calcBonus(false);
                this.fallingObjects.splice(i, 1);
            }
        }

        for(let i = this.obstacles.length - 1; i >=0; i--){
            let obj = this.obstacles[i];

            if(this.rectColission(this.catcher, obj)){
                this.lives -= 1;
                console.log("truwf maus");
                this.obstacles.splice(i, 1);
            }else if(obj.y > this.height - 60){
                this.obstacles.splice(i, 1);
            }
        }
        // TODO: Remove items that leave the screen.
        // If a falling object reaches the bottom, lose a life.
        
        // TODO: If lives is 0, set gameOver and show restart UI.
        if(this.lives <= 0){
            this.gameOver = true;
            this.showGameOver();
        }
    }

    spawnItems(secondsPassed) {
        this.spawnTimer += secondsPassed;

        if (this.spawnTimer < this.spawnTime) {
            return;
        }

        this.spawnTimer = 0;

        // TODO: Randomly create either a FallingObject or an Obstacle.
        // Helpful values:
        // let x = Math.random() * (this.width - 40);
        // let shouldSpawnObstacle = Math.random() < 0.3;
        //
        // Falling object example:
        // this.fallingObjects.push(new FallingObject(this.context, x, -32, 32, FALL_SPEED));
        //
        // Obstacle example:
        // this.obstacles.push(new Obstacle(this.context, x, -36, 44, 28, OBSTACLE_SPEED));

        let column = Math.floor(Math.random() * this.countColumn);
        let x = column * WIDTH_COLUMN;
        
        let flag = Math.random() < 0.75;

        if(flag){
            this.fallingObjects.push(new FallingObject(this.context, x, -32, WIDTH_COLUMN, this.fallSpeed));
        }else{
            this.obstacles.push(new Obstacle(this.context, x, -36, WIDTH_COLUMN, 28, this.fallSpeed));
        }
    }

    start() {
        this.run = true;
        this.gameOver = false;
        this.oldTimeStamp = performance.now();
        this.ui.hideMessage();
    }

    restart() {
        this.score = 0;
        this.lives = START_LIVES;
        this.run = true;
        this.gameOver = false;
        this.spawnTimer = 0;
        this.fallingObjects = [];
        this.obstacles = [];
        this.createActors();
        this.oldTimeStamp = performance.now();
        this.ui.hideMessage();
    }

    showStart() {
        this.ui.showMessage("Catch Objects", "Start", () => this.start(), "Dùng mũi tên trái, phải để chơi");
    }

    showGameOver() {
        this.run = false;
        this.gameOver = true;
        this.ui.showMessage("Game Over", "Restart", () => this.restart(), "Chơi lại nào!!!");
    }

    draw() {
        this.clear();
        this.drawBackground();
        this.fallingObjects.forEach((fallingObject) => fallingObject.draw());
        this.obstacles.forEach((obstacle) => obstacle.draw());
        this.catcher.draw();
        this.drawFloorItem();
        this.ui.updateGameInfo(this.score, this.lives, this.maxLives, this.countBonus);
    }

    drawBackground() {
        this.context.fillStyle = BACKGROUND_COLOR;
        this.context.fillRect(0, 0, this.width, this.height);

        this.context.fillStyle = "rgba(125, 211, 252, 0.08)";
        for (let x = 0; x < this.width; x += WIDTH_COLUMN) {
            this.context.fillRect(x, 0, 1, this.height);
        }

        this.context.fillStyle = FLOOR_COLOR;
        this.context.fillRect(0, this.height - FLOOR_HEIGHT, this.width, FLOOR_HEIGHT);
    }

    drawFloorItem(){
        const floorY = this.height - FLOOR_HEIGHT;
        const itemY = floorY + 23;

        this.context.font = "18px Arial";
        this.context.textBaseLine = "midđle";
        this.context.fillStyle = "#ffffff"

        this.context.fillText(this.heart, 20, itemY);
        this.context.drawImage(this.heatImage, 44, itemY - 18, 24, 24);

        this.context.fillText(this.shoes, 84, itemY);
        this.context.drawImage(this.shoesImage, 108, itemY - 18, 24, 24);
    }

    clear() {
        this.context.clearRect(0, 0, this.width, this.height);
    }

    canvasX(clientX) {
        let rect = this.canvas.getBoundingClientRect();
        let scaleX = this.canvas.width / rect.width;
        return (clientX - rect.left) * scaleX;
    }

    calcBonus(check){
        if(check){
            this.countBonus++;
            console.log(this.countBonus);

            let addScore = Math.floor(this.countBonus/5) + 1;
            this.score += addScore;
            this.calcFall();
        }else{
            this.countBonus = 0;
        }
    }

    calcEffect(obj){
        if(obj.objType === "heart"){
            this.heart += 1;
            this.maxLives += 2;
            this.lives += 2;
        }else if(obj.objType === "shoes"){
            this.shoes += 1;
        }else{
            this.calcBonus(true);
        }
    }

    calcFall(){
        let speedCoefficient = 1 + Math.floor(this.score/10) * 0.5;
        this.fallSpeed = FALL_SPEED * speedCoefficient;
        console.log(this.fallSpeed);
        
    }

    rectCircleCollision(rect, circle){
        let circleCenterX = circle.x + circle.width / 2;
        let circleCenterY = circle.y + circle.height / 2;
        let radius = circle.width / 2;

        let testx = Math.max(rect.x, Math.min(circle.x, rect.x + rect.width));
        let testy = Math.max(rect.y, Math.min(circle.y, rect.y + rect.height));

        let distancex = circle.x - testx;
        let distancey = circle.y - testy;

        let distanceRect = (distancex*distancex) + (distancey * distancey);
        let radiusCircle = radius * radius;

        return distanceRect <= radiusCircle;
    }

    rectColission(rect1, rect2){
        if(rect1.x > rect2.x + rect2.width || rect2.x > rect1.x + rect1.width 
            || rect1.y > rect2.y + rect2.height || rect2.y > rect1.y + rect1.height ){
            return false;
        }
        return true;
    }

    srcImage(src){
        const image = new Image();
        image.src = src;
        return image;
    }
}
