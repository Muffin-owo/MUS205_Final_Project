//check is user clicked play button
let isPlaying = false;

//store the line user draw
let drawingLayer;

function setup() {
  createCanvas(windowWidth, windowHeight);

  //create layer for user drawing
  drawingLayer = createGraphics(width, height);
  drawingLayer.colorMode(HSB, 360, 100, 100);
  drawingLayer.strokeWeight(10);

}

function draw() {
  background(0);


//Show the start screen when the player clicks the button
  if (!isPlaying) {
    showStartScreen();
    return;
  }

//display the saved line  
  image(drawingLayer, 0, 0);

  noStroke();
  fill(255);
}

function showStartScreen() {
   
  //Button for start the game  
  noStroke();
  rectMode(CENTER);
  fill(51, 255, 51);
  rect(width / 2, height / 2, 170, 44, 10);

  //Center the text inside the button
  fill(0);
  textAlign(CENTER, CENTER);
  textSize(25);
  text('Click to play', width / 2, height / 2);
}

function mousePressed() {
  //check the position is inside the button
  const clickedButton = 
    abs(mouseX - width / 2) <= 85 &&
    abs(mouseY - height / 2) <= 22;

  if (!isPlaying && clickedButton) {
    isPlaying = true;
  }
}

function mouseDragged() {
  
  if (!isPlaying) return;

  //pick a hue from 0 to 359
  const hue = ((mouseX - mouseY) % 360 + 360) % 360;
  
  drawingLayer.stroke(hue, 90, 90);
  drawingLayer.line(pmouseX, pmouseY, mouseX, mouseY);
}