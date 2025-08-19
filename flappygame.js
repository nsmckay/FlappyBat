//audio
const gameMusic = document.getElementById("game-music")
const ding = document.getElementById("ding")
const gameOverJingle = document.getElementById("game-over-jingle")
const wallThump = document.getElementById("wall-thump")
const flapSound = document.getElementById("flap-sound")
const sawSound = document.getElementById("saw-sound")

const musicCheckbox = document.getElementById("music-checkbox");

//board
let board
let boardHeight = 640
let boardWidth = 360 //using width and height of background image
let context

//bat
let batHeight = 48 //note: doubled height and width from original, to better fit bat character proportions
let batWidth = 68 //width to height ratio = 408/228 = 17/12
let batx = boardWidth/8
let baty = boardHeight/2
let batSprite

let bat = {
    height:batHeight,
    width:batWidth,
    x:batx,
    y:baty
}

//wall
let wallArray = []
let wallHeight = 512
let wallWidth = 64 //width to height ratio = 384/3072 = 1/8
let wallx = boardWidth
let wally = 0

let topWallSprite
let bottomWallSprite

//hazard
let sawArray = []
let sawWidth = 64 //height is same as width
let sawx = wallx + (wallx / 2)
let sawy = 0

//game physics
let speedX = -2 //velocity of walls and hazards moving left
let speedY = 0 //vertical velocity of bat ie. the bat's jump speed
let gravity = 0.4

//game over
let gameEnd = false
let exitB = false; // Variable to track if the exit button is enabled

//score
let currentScore = 0
let highScore = localStorage.getItem("highScore") ? parseInt(localStorage.getItem("highScore")) : 0; 
// Retrieve highScore from local storage or initialize to 0

let animationFrameId; // Variable to store the requestAnimationFrame ID
let wallIntervalId; // Variable to store the interval ID for walls
let hazardIntervalId; // Variable to store the interval ID for hazards

// window.onload = ()=> {
//     board=document.getElementById("board")
//     board.height = boardHeight
//     board.width = boardWidth
//     context = board.getContext("2d") //for drawing on board

//     //draw the bat

//     //context.fillStyle = "green"
//     //ontext.fillRect(bat.x, bat.y, bat.width, bat.height)

//     //load sprites
//     batSprite = new Image()
//     // batSprite.src = "./flappybat1.png"
//     batSprite.src = "./flappybat_spritesheet.png"
//     batSprite.id = "flappybat"
//     batSprite.onload = ()=> { //wait for image to be loaded before assigning to bat
//         // context.drawImage(batSprite, bat.x, bat.y, bat.width, bat.height)
//         context.drawImage(batSprite, 0, 0, 408, 288, bat.x, bat.y, bat.width, bat.height)
//     }
//     //context.drawImage(batSprite, bat.x, bat.y, bat.width, bat.height)

//     topWallSprite = new Image()
//     topWallSprite.src = "./topwall.png"

//     bottomWallSprite = new Image()
//     bottomWallSprite.src = "./bottomwall.png"

//     sawSprite = new Image()
//     sawSprite.src = "./gear1.png"

//     requestAnimationFrame(updateFrame)
//     // setInterval(placeWalls, 1500) //place wall every 1.5 seconds
//     setInterval(placeWalls, 3000) //place wall every 3 seconds
//     setInterval(placeHazards, 3000)

//     document.addEventListener("keydown", moveBat)
//     document.addEventListener("click", moveBatMouse)
// }

window.onload = function () {
    const menu = document.getElementById("menu");
    const optionsMenu = document.getElementById("options-menu");
    const board = document.getElementById("board");
    const startButton = document.getElementById("start-button");
    const optionsButton = document.getElementById("options-button");
    const backButton = document.getElementById("back-button");
    const exitButton = document.getElementById("exit-button");
    const highscoreDisplay = document.getElementById("highscore-display");
    const deleteHighscoreButton = document.getElementById("delete-highscore-button");
    const gameMusic = document.getElementById("game-music");
    const buttonClickSound = document.getElementById("button-click-sound");
    console.log(highScore)

    // Function to play button click sound
    function playButtonClickSound() {
        buttonClickSound.currentTime = 0; // Reset sound to start
        buttonClickSound.play(); // Play sound
    }

    // Attach click sound to all relevant buttons
    const buttons = [startButton, optionsButton, backButton, exitButton, deleteHighscoreButton];
    buttons.forEach(button => {
        button.addEventListener("click", playButtonClickSound);
    });

    // Display the high score on the menu
    highscoreDisplay.textContent = `Highscore: ${highScore}`;

    // Start button functionality
    startButton.addEventListener("click", function () {
        menu.style.display = "none"; // Hide the menu
        board.style.display = "block"; // Show the canvas
        exitButton.style.display = "block"; // Show the exit button
        resetGame(); // Reset the game state
        startGame(); // Start the game

        // Play music if the checkbox is ticked
        if (musicCheckbox.checked) {
            gameMusic.play();
        }
    });

    // Options button functionality
    optionsButton.addEventListener("click", function () {
        highscoreDisplay.textContent = `Highscore: ${highScore}`; // Update highscore display
        menu.style.display = "none"; // Hide the main menu
        optionsMenu.style.display = "flex"; // Show the options menu
    });

    // Back button functionality
    backButton.addEventListener("click", function () {
        optionsMenu.style.display = "none"; // Hide the options menu
        menu.style.display = "flex"; // Show the main menu
    });

    // Exit button functionality
    exitButton.addEventListener("click", function () {
        if (gameEnd) {
            exitB = true; // Set exitB to true to indicate the exit button is enabled
            board.style.display = "none"; // Hide the canvas
            exitButton.style.display = "none"; // Hide the exit button
            menu.style.display = "flex"; // Show the menu
            highscoreDisplay.textContent = `Highscore: ${highScore}`; // Update highscore display
            cancelAnimationFrame(animationFrameId); // Cancel the current game loop
            resetGame(); // Reset the game state
            gameMusic.pause(); // Stop the music when exiting
        }
    });

    // Delete Highscore button functionality
    deleteHighscoreButton.addEventListener("click", function () {
        const confirmation = confirm("Are you sure you want to delete your highscore?");
        if (confirmation) {
            highScore = 0; // Reset highscore
            localStorage.setItem("highScore", highScore); // Update local storage
            highscoreDisplay.textContent = `Highscore: ${highScore}`; // Update highscore display
            alert("Highscore has been deleted.");
        }
    });

    // Music checkbox functionality
    musicCheckbox.addEventListener("change", function () {
        if (!musicCheckbox.checked) {
            gameMusic.pause(); // Pause music if checkbox is unchecked
        } else if (!gameEnd) {
            gameMusic.play(); // Resume music if checkbox is checked and game is running
        }
    });
};

function startGame() {
    board=document.getElementById("board")
    board.height = boardHeight
    board.width = boardWidth
    context = board.getContext("2d") //for drawing on board

    // Reset game variables
    exitB = false; // Reset exit button state
    gameEnd = false;
    currentScore = 0;
    bat.y = boardHeight / 2; // Reset bat position
    wallArray = []; // Clear walls
    sawArray = []; // Clear hazards
    speedY = 0; // Reset vertical speed

    //load sprites
    batSprite = new Image()
    batSprite.src = "./flappybat_spritesheet.png"
    batSprite.id = "flappybat"
    batSprite.onload = ()=> { //wait for image to be loaded before assigning to bat
        context.drawImage(batSprite, 0, 0, 408, 288, bat.x, bat.y, bat.width, bat.height)
    }

    topWallSprite = new Image()
    topWallSprite.src = "./topwall.png"

    bottomWallSprite = new Image()
    bottomWallSprite.src = "./bottomwall.png"

    sawSprite = new Image()
    sawSprite.src = "./gear1.png"

    requestAnimationFrame(updateFrame)
    wallIntervalId = setInterval(placeWalls, 3000) //place wall every 3 seconds
    hazardIntervalId = setInterval(placeHazards, 3000)

    document.addEventListener("keydown", moveBat)
    document.addEventListener("click", moveBatMouse)
}

//animation of bat

const cycleLoop = [0, 408, 816, 1224]
const frameLimit = 12 //frames before switch to next frame of animation
let frameCount = 0
let currentLoopIndex = 0

function drawBatFrame(framex, framey) {
    context.drawImage(batSprite, framex, framey, 408, 288, bat.x, bat.y, bat.width, bat.height)
}

function animateBat() {
    // context.clearRect(0, 0, 1408, 1408) //should use canvas.width & canvas.height, but wasn't working for some reason, so big number will do
    // drawBatFrame(0,0)
    // context.clearRect(0, 0, 1408, 1408)
    // drawBatFrame(408,0)
    // context.clearRect(0, 0, 1408, 1408)
    // drawBatFrame(816,0)
    // context.clearRect(0, 0, 1408, 1408)
    // drawBatFrame(1224,0)
    context.clearRect(0, 0, board.width, board.height)
    frameCount++
    if(frameCount >= frameLimit) {
        frameCount = 0
        currentLoopIndex++
        if(currentLoopIndex >= cycleLoop.length) {
            currentLoopIndex = 0
        }
    }

    drawBatFrame(cycleLoop[currentLoopIndex], 0)
}

//gameplay

function updateFrame() { //gameplay loop
    // requestAnimationFrame(updateFrame)
    animationFrameId = requestAnimationFrame(updateFrame); // Store the ID of the current frame
    if(gameEnd) {
        const exitButton = document.getElementById("exit-button");
        exitButton.classList.add("enabled"); // Enable the exit button
        return; // Stop updating the frame if the game has ended
    }
    const exitButton = document.getElementById("exit-button");
    exitButton.classList.remove("enabled"); // Disable the exit button
    context.clearRect(0, 0, board.width, board.height)

    //bat
    speedY += gravity
    // bat.y += speedY
    bat.y = Math.max(bat.y + speedY, 0) //0 is the top of the canvas, don't want bat going above
    // context.drawImage(batSprite, bat.x, bat.y, bat.width, bat.height)
    animateBat()

    if(bat.y > board.height) { //bat has fallen to bottom screen ie. past height of canvas
        gameEnd = true
        // endGame() //call endGame function to handle game over logic
        // return; // Stop updating the frame if the game has ended
    }

    //walls
    for (let i=0; i < wallArray.length; i++) {
        let wall = wallArray[i]
        wall.x += speedX //each time, shift 2 pixels to left
        context.drawImage(wall.img, wall.x, wall.y, wall.width, wall.height)

        if(!wall.passed && bat.x > wall.x + wall.width) {
            currentScore += 1/2 //update score if bat passes wall, divide by 2 because 2 walls
            ding.play()
            wall.passed = true
        } 

        // if(detectCol(bat, wall)) {
        //     wallThump.play()
        //     gameEnd = true
        // }

        // if (isCollision(wall.img, wall.x, wall.y, wall.width, wall.height, bat.x, bat.y, bat.width, bat.height)) {
        //     wallThump.play(); // Play sound effect on collision
        //     // disappearBat(); // Uncomment if you want to hide the bat on collision
        //     gameEnd = true; // End the game if collision is detected
        //     break;
        // }

        // if (checkSATCollision(wall, bat)) { // Check for collision using SAT.js
        //     wallThump.play(); // Play sound effect on collision
        //     gameEnd = true; // End the game if collision is detected
        //     break;
        // }

        // First check bounding box collision
        if (isBoundingBoxCollision(wall.x, wall.y, wall.width, wall.height, bat.x, bat.y, bat.width, bat.height)) {
            // If bounding boxes overlap, check pixel-perfect collision
            if (isPixelPerfectCollision(
                wall.img, wall.x, wall.y, wall.width, wall.height,
                batSprite, bat.x, bat.y, bat.width, bat.height
            )) {
                wallThump.play(); // Play sound effect on collision
                gameEnd = true; // End the game
                break;
            }
        }
    }

    //clear walls off screen
    while (wallArray.length > 0 && wallArray[0].x < 0 - wallWidth) {
        wallArray.shift() //remove first element from array
    }

    //hazards
    for (let i=0; i < sawArray.length; i++) {
        let saw = sawArray[i]
        saw.x += speedX //each time, shift 2 pixels to left
        if(saw.direction) { //if direction true, move up
            saw.y += saw.speed
        } else {
            saw.y -= saw.speed //if direction false, move down
        }

        saw.angle = (saw.angle || 0) + 0.1; //suggested by ChatGPT to track rotation & enable continously; ensure angle exists then increment it

        context.save() //save current coordinate system before manipulating
        // context.translate((saw.x + (saw.width/2)), saw.y - (saw.width/2)) //move origin to centre of image
        context.translate(saw.x + saw.width / 2, saw.y + saw.width / 2) //ChatGPT's solution, adjusted for my variables
        context.rotate(0.5) //0.5 radians, around 30 degrees
        context.rotate(saw.angle) //use new angle property suggested by ChatGPT
        // context.restore()
        // context.drawImage(saw.img, saw.x, saw.y, saw.width, saw.height)
        context.drawImage(saw.img, -saw.width / 2, -saw.width / 2, saw.width, saw.width) //ChatGPT's solution, adjusted for my variables
        // context.drawImage(saw.img, -(saw.width/2), -(saw.width/2))
        context.restore()
        // saw.img.style.transform = 'rotate(30deg)'
        // context.rotate(5)
        // saw.context.rotate(5)

        // if(detectCol(bat, saw)) {
        //     sawSound.play()
        //     gameEnd = true
        // }

        // if (isCollision(saw.img, saw.x, saw.y, saw.width, saw.height, bat.x, bat.y, bat.width, bat.height)) {
        //     sawSound.play(); // Play sound effect on collision
        //     // disappearBat(); // Uncomment if you want to hide the bat on collision
        //     gameEnd = true; // End the game if collision is detected
        //     break;
        // }

        // if (checkSATCollision(saw, bat)) { // Check for collision using SAT.js
        //     sawSound.play(); // Play sound effect on collision
        //     gameEnd = true; // End the game if collision is detected
        //     break;
        // }

        // First check bounding box collision
        if (isBoundingBoxCollision(saw.x, saw.y, saw.width, saw.height, bat.x, bat.y, bat.width, bat.height)) {
            // If bounding boxes overlap, check pixel-perfect collision
            if (isPixelPerfectCollision(
                saw.img, saw.x, saw.y, saw.width, saw.height,
                batSprite, bat.x, bat.y, bat.width, bat.height
            )) {
                sawSound.play(); // Play sound effect on collision
                gameEnd = true; // End the game
                break;
            }
        }

        if(saw.y > board.height) { //if saw has fallen to bottom of screen, bounce upwards
            saw.direction = false
        }

        if(saw.y < 0) { //if saw has risen to top of screen, bounce downwards
            saw.direction = true
        }
    }

    //clear hazards off screen
    while (sawArray.length > 0 && sawArray[0].x < 0 - sawWidth) {
        sawArray.shift() //remove first element from array
    }
    
    //draw score
    context.fillStyle = "black" //note: change this to use CSS later
    context.font = "45px sans-serif"
    context.fillText(currentScore, 5, 45)

    if(gameEnd) {
        context.fillText("GAME OVER", 5, 90)
        gameMusic.pause()
        gameOverJingle.play()
    }
}

function placeWalls() {
    if(gameEnd) {
        return
    }

    let randomWallY = wally - wallHeight / 4 - Math.random()*(wallHeight / 2) //y pos will range from -1/4 to -3/4 of wall height
    let wallGap = board.height / 4 //open space between top & bottom walls

    let topWall = {
        img:topWallSprite,
        height:wallHeight,
        width:wallWidth,
        x:wallx,
        y:randomWallY,
        passed:false //has bat passed the wall yet
    }

    wallArray.push(topWall)

    let bottomWall = {
        img:bottomWallSprite,
        height:wallHeight,
        width:wallWidth,
        x:wallx,
        y:randomWallY + wallHeight + wallGap,
        passed:false
    }

    wallArray.push(bottomWall)
}

function placeHazards() {
    if(gameEnd) {
        return
    }

    // let randomSawY = sawy - sawWidth / 4 - Math.random()*(sawWidth / 2) //y pos will range from -1/4 to -3/4 of wall height
    let randomSawY = Math.random() * ((boardHeight - sawWidth) - sawWidth) + sawWidth
    let randomSawDirection = Math.random() > 0.5 //random true or false value, to use for up or down direction
    let randomSawSpeed = Math.random() * (5 - 1) + 1 //vertical speed of hazard varies between 1 and 5fps

    let saw = {
        img:sawSprite,
        height:sawWidth,
        width:sawWidth,
        x:sawx,
        y:randomSawY,
        direction:randomSawDirection,
        angle:0,
        speed:randomSawSpeed
    }

    sawArray.push(saw)
}

function moveBat(e) {
    if(e.code == "ArrowUp" || e.code == "Space") {
        //play the music
        //gameMusic.play()

        //make the bat jump
        flapSound.play()
        speedY = -6;

        //restart the game if you died
        if(gameEnd) {
            resetGame()
        }
    }
}

function moveBatMouse() {
    //play the music
    //gameMusic.play()

    //make the bat jump
    flapSound.play()
    speedY = -6;

    //restart the game if you died
    if(gameEnd) {
        resetGame()
    }
}

// function detectCol(a, b) {
//     return a.x < b.x + b.width && a.x + a.width > b.x &&
//     a.y < b.y + b.height && a.y + a.height > b.y
// }

//To resolve issue with colissions, I opted to enlist the help of CoPilot for possible solutions.
//Only the latter of the below solutions worked as intended.

// function isCollision(sprite1, x1, y1, width1, height1, sprite2, x2, y2, width2, height2) {
//     // Create an offscreen canvas
//     const offscreenCanvas = document.createElement("canvas");
//     const offscreenContext = offscreenCanvas.getContext("2d");

//     // Set the canvas size to the overlapping area
//     const overlapXStart = Math.max(x1, x2);
//     const overlapXEnd = Math.min(x1 + width1, x2 + width2);
//     const overlapYStart = Math.max(y1, y2);
//     const overlapYEnd = Math.min(y1 + height1, y2 + height2);

//     if (overlapXStart >= overlapXEnd || overlapYStart >= overlapYEnd) {
//         return false; // No overlap
//     }

//     const overlapWidth = overlapXEnd - overlapXStart;
//     const overlapHeight = overlapYEnd - overlapYStart;

//     offscreenCanvas.width = overlapWidth;
//     offscreenCanvas.height = overlapHeight;

//     // Draw the first sprite onto the offscreen canvas
//     offscreenContext.clearRect(0, 0, overlapWidth, overlapHeight);
//     offscreenContext.drawImage(sprite1, x1 - overlapXStart, y1 - overlapYStart, width1, height1);

//     // Get the pixel data for the first sprite
//     const sprite1Data = offscreenContext.getImageData(0, 0, overlapWidth, overlapHeight).data;

//     // Draw the second sprite onto the offscreen canvas
//     offscreenContext.clearRect(0, 0, overlapWidth, overlapHeight);
//     offscreenContext.drawImage(sprite2, x2 - overlapXStart, y2 - overlapYStart, width2, height2);

//     // Get the pixel data for the second sprite
//     const sprite2Data = offscreenContext.getImageData(0, 0, overlapWidth, overlapHeight).data;

//     // Compare the pixel data of both sprites
//     for (let i = 0; i < sprite1Data.length; i += 4) {
//         const alpha1 = sprite1Data[i + 3]; // Alpha channel of sprite1
//         const alpha2 = sprite2Data[i + 3]; // Alpha channel of sprite2

//         if (alpha1 > 0 && alpha2 > 0) {
//             return true; // Collision detected
//         }
//     }

//     return false; // No collision
// }

// // Example usage in your game loop or collision logic (thanks Copilot)
// function checkCollisions() {
//     for (let saw of sawArray) {
//         if (isCollision(saw.img, saw.x, saw.y, saw.width, saw.height, bat.x, bat.y, bat.width, bat.height)) {
//             gameEnd = true; // End the game if collision is detected
//             break;
//         }
//     }
// }

// function checkSATCollision(saw, bat) {
//     const sawBox = new SAT.Box(new SAT.Vector(saw.x, saw.y), saw.width, saw.height).toPolygon();
//     const batBox = new SAT.Box(new SAT.Vector(bat.x, bat.y), bat.width, bat.height).toPolygon();

//     // Check for collision using SAT.js
//     const response = new SAT.Response();
//     const collided = SAT.testPolygonPolygon(sawBox, batBox, response);

//     return collided;
// }

// // Example usage in your game loop
// function checkCollisionsSAT() {
//     for (let saw of sawArray) {
//         if (checkSATCollision(saw, bat)) {
//             sawSound.play(); // Play sound effect on collision
//             gameEnd = true; // End the game
//             break;
//         }
//     }
// }

function isBoundingBoxCollision(x1, y1, width1, height1, x2, y2, width2, height2) {
    return (
        x1 < x2 + width2 &&
        x1 + width1 > x2 &&
        y1 < y2 + height2 &&
        y1 + height1 > y2
    );
}

function isPixelPerfectCollision(sprite1, x1, y1, width1, height1, sprite2, x2, y2, width2, height2) {
    // Create an offscreen canvas
    const offscreenCanvas = document.createElement("canvas");
    const offscreenContext = offscreenCanvas.getContext("2d");

    // Set the canvas size to the overlapping area
    const overlapXStart = Math.max(x1, x2);
    const overlapXEnd = Math.min(x1 + width1, x2 + width2);
    const overlapYStart = Math.max(y1, y2);
    const overlapYEnd = Math.min(y1 + height1, y2 + height2);

    if (overlapXStart >= overlapXEnd || overlapYStart >= overlapYEnd) {
        return false; // No overlap
    }

    const overlapWidth = overlapXEnd - overlapXStart;
    const overlapHeight = overlapYEnd - overlapYStart;

    offscreenCanvas.width = overlapWidth;
    offscreenCanvas.height = overlapHeight;

    // Draw the first sprite onto the offscreen canvas
    offscreenContext.clearRect(0, 0, overlapWidth, overlapHeight);
    offscreenContext.drawImage(sprite1, x1 - overlapXStart, y1 - overlapYStart, width1, height1);

    // Get the pixel data for the first sprite
    const sprite1Data = offscreenContext.getImageData(0, 0, overlapWidth, overlapHeight).data;

    // Draw the second sprite onto the offscreen canvas
    offscreenContext.clearRect(0, 0, overlapWidth, overlapHeight);
    offscreenContext.drawImage(sprite2, x2 - overlapXStart, y2 - overlapYStart, width2, height2);

    // Get the pixel data for the second sprite
    const sprite2Data = offscreenContext.getImageData(0, 0, overlapWidth, overlapHeight).data;

    // Compare the pixel data of both sprites
    for (let i = 0; i < sprite1Data.length; i += 4) {
        const alpha1 = sprite1Data[i + 3]; // Alpha channel of sprite1
        const alpha2 = sprite2Data[i + 3]; // Alpha channel of sprite2

        if (alpha1 > 0 && alpha2 > 0) {
            return true; // Collision detected
        }
    }

    return false; // No collision
}

// function checkCollisionsHybrid() {
//     for (let saw of sawArray) {
//         // First check bounding box collision
//         if (isBoundingBoxCollision(saw.x, saw.y, saw.width, saw.height, bat.x, bat.y, bat.width, bat.height)) {
//             // If bounding boxes overlap, check pixel-perfect collision
//             if (isPixelPerfectCollision(
//                 saw.img, saw.x, saw.y, saw.width, saw.height,
//                 batSprite, bat.x, bat.y, bat.width, bat.height
//             )) {
//                 sawSound.play(); // Play sound effect on collision
//                 gameEnd = true; // End the game
//                 break;
//             }
//         }
//     }
// }

function resetGame() {
    // Clear intervals to stop spawning walls and hazards
    if (exitB) {; // If exit button is enabled, clear intervals
        clearInterval(wallIntervalId);
        clearInterval(hazardIntervalId);
    }
    // Reset game variables
    wallArray = []
    sawArray = []
    speedY = 0 //reset vertical speed of bat
    bat.y = baty
    updateHighScore() // Update highScore when the game is reset
    currentScore = 0
    gameEnd = false
    if(gameMusic.paused && musicCheckbox.checked) {
        gameMusic.play(); // Resume music if it was paused
    }
}

//function that makes the bat disappear after collision
// function disappearBat() {
//     document.getElementById("flappybat").style.display = "none"
// }

//function that makes the bat reappear after collision
// function reappearBat() {
//     document.getElementById("flappybat").style.display = "block"
// }

// function animateBat() {
//     document.getElementById("flappybat").style.backgroundPosition = `-408px 0px`
// }

function updateHighScore() {
    if (currentScore > highScore) {
        highScore = currentScore; //update highScore if currentScore is greater
        localStorage.setItem("highScore", highScore); // Save high score to local storage
        highscoreDisplay.textContent = `Highscore: ${highScore}`; // Update highscore display immediately
    }
}

function endGame() {
    console.log("Game Over triggered"); //debugging log
    gameEnd = true; //set gameEnd to true
    updateHighScore(); // Update highScore when the game ends
    cancelAnimationFrame(animationFrameId); // Cancel the current game loop
    const exitButton = document.getElementById("exit-button");
    exitButton.classList.add("enabled"); // Enable the exit button
}