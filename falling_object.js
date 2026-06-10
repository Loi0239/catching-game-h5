const FALLING_OBJECT_COLOR = "#facc15";
const FALLING_OBJECT_DARK_COLOR = "#ca8a04";

class FallingObject extends GameObject {
    constructor(context, x, y, size, speed) {
        super(context, x, y, size, size, 0, speed);
        this.caught = false;
        this.objType = this.randomType();
        this.heart = this.srcImage("img/heart.png");
        this.shoes = this.srcImage("img/shoes.png");
    }

    randomType() {
        let rate = Math.random();

        if (rate < 0.05) {
            return "heart";
        } else if (rate < 0.35) {
            return "shoes";
        } else {
            return "default"; 
        }
    }

    update(secondsPassed) {
        // TODO: Move the object downward.
        // Hint: call super.update(secondsPassed).

        super.update(secondsPassed);
    }

    draw() {
        if(this.objType === "heart"){
            this.context.drawImage(this.heart, this.x, this.y, this.width, this.width);
        }else if(this.objType === "shoes"){
            this.context.drawImage(this.shoes, this.x, this.y, this.width, this.width);
        }else{
            this.context.fillStyle = FALLING_OBJECT_COLOR;
            this.context.beginPath();
            this.context.arc(this.x + this.width / 2, this.y + this.height / 2, this.width / 2, 0, Math.PI * 2);
            this.context.fill();

            this.context.fillStyle = FALLING_OBJECT_DARK_COLOR;
            this.context.beginPath();
            this.context.arc(this.x + this.width * 0.62, this.y + this.height * 0.38, this.width * 0.13, 0, Math.PI * 2);
            this.context.fill();
        }
    }

    isOffScreen(boardHeight) {
        // TODO: Return true when the object is below the canvas.
        return false;
    }

    srcImage(src){
        const image = new Image();
        image.src = src;
        return image;
    }
}
