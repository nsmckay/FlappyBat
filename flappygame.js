const gameMusic = document.getElementById("game-music")
const gameOverJingle = document.getElementById("game-over-jingle")
const wallThump = document.getElementById("wall-thump")
const flapSound = document.getElementById("flap-sound")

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

//game physics
let speedX = -2 //velocity of walls moving left
let speedY = 0 //vertical velocity of bat ie. the bat's jump speed
let gravity = 0.4

//game over
let gameEnd = false

//score
let currentScore = 0

window.onload = ()=> {
    board=document.getElementById("board")
    board.height = boardHeight
    board.width = boardWidth
    context = board.getContext("2d") //for drawing on board

    //draw the bat

    //context.fillStyle = "green"
    //ontext.fillRect(bat.x, bat.y, bat.width, bat.height)

    //load sprites
    batSprite = new Image()
    // batSprite.src = "./flappybat1.png"
    batSprite.src = "./flappybat_spritesheet.png"
    batSprite.id = "flappybat"
    batSprite.onload = ()=> { //wait for image to be loaded before assigning to bat
        // context.drawImage(batSprite, bat.x, bat.y, bat.width, bat.height)
        context.drawImage(batSprite, 0, 0, 408, 288, bat.x, bat.y, bat.width, bat.height)
    }
    //context.drawImage(batSprite, bat.x, bat.y, bat.width, bat.height)

    topWallSprite = new Image()
    topWallSprite.src = "./topwall.png"

    bottomWallSprite = new Image()
    bottomWallSprite.src = "./bottomwall.png"

    requestAnimationFrame(updateFrame)
    // setInterval(placeWalls, 1500) //place wall every 1.5 seconds
    setInterval(placeWalls, 3000) //place wall every 3 seconds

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
    requestAnimationFrame(updateFrame)
    if(gameEnd) {
        return
    }
    context.clearRect(0, 0, board.width, board.height)

    //bat
    speedY += gravity
    // bat.y += speedY
    bat.y = Math.max(bat.y + speedY, 0) //0 is the top of the canvas, don't want bat going above
    // context.drawImage(batSprite, bat.x, bat.y, bat.width, bat.height)
    animateBat()

    if(bat.y > board.height) { //bat has fallen to bottom screen ie. past height of canvas
        gameEnd = true
    }

    //walls
    for (let i=0; i < wallArray.length; i++) {
        let wall = wallArray[i]
        wall.x += speedX //each time, shift 2 pixels to left
        context.drawImage(wall.img, wall.x, wall.y, wall.width, wall.height)

        if(!wall.passed && bat.x > wall.x + wall.width) {
            currentScore += 1/2 //update score if bat passes wall, divide by 2 because 2 walls
            wall.passed = true
        } 

        if(detectCol(bat, wall)) {
            wallThump.play()
            gameEnd = true
        }
    }

    //clear walls off screen
    while (wallArray.length > 0 && wallArray[0].x < 0 - wallWidth) {
        wallArray.shift() //remove first element from array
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

function moveBat(e) {
    if(e.code == "ArrowUp" || e.code == "Space") {
        //play the music
        gameMusic.play()

        //make the bat jump
        flapSound.play()
        speedY = -6;

        //restart the game if you died
        if(gameEnd) {
            wallArray = []
            bat.y = baty
            currentScore = 0
            gameEnd = false
        }
    }
}

function moveBatMouse() {
    //make the bat jump
    flapSound.play()
    speedY = -6;

    //restart the game if you died
    if(gameEnd) {
        wallArray = []
        bat.y = baty
        currentScore = 0
        gameEnd = false
    }
}

function detectCol(a, b) {
    return a.x < b.x + b.width && a.x + a.width > b.x &&
    a.y < b.y + b.height && a.y + a.height > b.y
}

// function animateBat() {
//     document.getElementById("flappybat").style.backgroundPosition = `-408px 0px`
// }