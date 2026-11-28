//check is user clicked play button
let isPlaying = false;

//store the line user draw
let drawingLayer;

// Notes from high to low
let notes = [
  'C5', 'B4', 'A4', 'G4',
  'F4', 'E4', 'D4', 'C4'
];

// Number of time divisions
const timeColumns = 32;

let musicGrid = [];

function setup() {
  createCanvas(windowWidth, windowHeight);

  //create layer for user drawing
  drawingLayer = createGraphics(width, height);
  drawingLayer.colorMode(HSB, 360, 100, 100);
  drawingLayer.strokeWeight(10);


  // Create an empty musical grid
  for (let col = 0; col < timeColumns; col++) {
    musicGrid[col] = [];

    for (let row = 0; row < notes.length; row++) {
      musicGrid[col][row] = false;
    }
  }

}

function draw() {
  background(0);


  //Show the start screen when the player clicks the button
  if (!isPlaying) {
    showStartScreen();
    return;
  }

  // Display the musical sheet.
  drawMusicSheet();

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

  // Calculate the distance bewteen 2 mouse position
  let distance = dist(pmouseX, pmouseY, mouseX, mouseY);

  //Ensure to have one step and round up the number of points to record
  let steps = max(1, ceil(distance));

  // Record points to a line
  for (let i = 0; i <= steps; i++) {

    //Calculate intermediate position between two values
    let x = lerp(pmouseX, mouseX, i / steps);
    let y = lerp(pmouseY, mouseY, i / steps);
    recordNote(mouseX, mouseY);
  }

}

function drawMusicSheet() {

  // Calculate the height of each musical note row
  let rowHeight = height / notes.length;

  // Calculate the width of each time 
  let columnWidth = width / timeColumns;

  strokeWeight(1);
  stroke(80);

  // Draw horizontal lines
  for (let row = 0; row <= notes.length; row++) {
    let y = row * rowHeight;
    line(0, y, width, y);
  }

  // Draw vertical lines 
  for (let col = 0; col <= timeColumns; col++) {
    let x = col * columnWidth;
    line(x, 0, x, height);
  }

  // Display the musical note names.
  noStroke();
  fill(255);
  textSize(16);
  textAlign(LEFT, CENTER);

  for (let row = 0; row < notes.length; row++) {
    let y = row * rowHeight + rowHeight / 2;
    text(notes[row], 10, y);
  }
}

//Convert the drawing coord into note
function recordNote(x, y) {

  let rowHeight = height / notes.length;

  let columnWidth = width / timeColumns;

  //Convert the drawing position into a column and row
  let col = floor(x / columnWidth);
  let row = floor(y / rowHeight);

  // Check whether the position inside the grid
  if (col >= 0 && col < timeColumns && row >= 0 && row < notes.length){
      musicGrid[col][row] = true;

      //for me to test the notes
      console.log(col, "Note", notes[row]);
  }
}