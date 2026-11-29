//check is user clicked play button
let isPlaying = false;

//Check is user open the instructions
let showInstructions = false;

//Check whether eraser mode is enabled
let eraserMode = false;

//store the line user draw
let drawingLayer;

// Notes from high to low
let notes = [
  'C5', 'B4', 'A4', 'G4',
  'F4', 'E4', 'D4', 'C4'
];

let noteFrequencies = {
  C5: 523.25,
  B4: 493.88,
  A4: 440.00,
  G4: 392.00,
  F4: 349.23,
  E4: 329.63,
  D4: 293.66,
  C4: 261.63
};


//Store different sound modes
let soundModes = ['sine', 'triangle', 'square', 'sawtooth'];
let modeIndex = 1;

//Number of time divisions
const timeColumns = 32;
const beatDuration = 0.25;
let startTime = 0;
let endTime = 0;


//Check whether the melody is playing
let melodyPlaying = false;

let musicGrid = [];

let audioCtx = null;

let masterGain = null;
let volume = 0.1  ;
const maxVolume = 1;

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

    if (showInstructions) {
      showInstructionScreen();
    } else {
      showStartScreen();
    }

    return;
  }

  // Display the musical sheet.
  drawMusicSheet();

  //display the saved line
  image(drawingLayer, 0, 0);

  noStroke();
  fill(255);

  //Draw the playback line
  if (melodyPlaying) {
    drawPlaybackLine();

    if (audioCtx.currentTime >= endTime) {
      melodyPlaying = false;
    }
  }

  //Display the current mode
  noStroke();
  fill(255);
  textSize(18);
  textAlign(RIGHT, TOP);

  if (eraserMode) {
    text('Eraser Mode', width - 20, 20);
  } else {
    text('Drawing Mode', width - 20, 20);
  }

  text('Volume: ' + round(volume / maxVolume * 100) + '%', width - 20, 45);
  text('Sound Mode: ' + soundModes[modeIndex], width - 20, 70);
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

  // Button for how to play
  fill(51, 153, 255);
  rect(width / 2, height / 2 + 70, 170, 44, 10);

  // Display the button text
  fill(0);
  text('How to Play', width / 2, height / 2 + 70);
}

function showInstructionScreen() {

  noStroke();
  fill(255);
  textAlign(CENTER, CENTER);

  textSize(40);
  text('How to Play', width / 2, height / 2 - 180);

  textSize(22);
  text('Drag your mouse to draw',
    width / 2, height / 2 - 100);

  text('Left to right represents time',
    width / 2, height / 2 - 60);

  text('High notes are at the top and low notes are at the bottom.',
    width / 2, height / 2 - 20);

  text('SPACE: Play melody     C: Clear drawing',
    width / 2, height / 2 + 20);

  text('E: Switch between drawing and eraser mode',
    width / 2, height / 2 + 60);
  
  text('W: Increase volume     S: Decrease volume',
    width / 2, height / 2 + 100);

  text('M: Change sound mode',
    width / 2, height / 2 + 135);

  // Create the back button
  rectMode(CENTER);
  fill(51, 255, 51);
  rect(width / 2, height / 2 + 170, 170, 44, 10);

  fill(0);
  textSize(25);
  text('Back', width / 2, height / 2 + 170);
}


function mousePressed() {

  if (isPlaying) {

    if (eraserMode && !melodyPlaying) {
      recordNote(mouseX, mouseY);
    }

    return;
  }

  if (showInstructions) {

    const clickedBackButton =
      abs(mouseX - width / 2) <= 85 &&
      abs(mouseY - (height / 2 + 170)) <= 22;

    if (clickedBackButton) {
      showInstructions = false;
    }
    return;
  }

  //check the position is inside the button
  const clickedButton =
    abs(mouseX - width / 2) <= 85 &&
    abs(mouseY - height / 2) <= 22;

  const clickedHowToPlay =
    abs(mouseX - width / 2) <= 85 &&
    abs(mouseY - (height / 2 + 70)) <= 22;


  if (clickedButton) {
    isPlaying = true;
    ensureAudio();
  }

  if (clickedHowToPlay) {
    showInstructions = true;
  }
}

function mouseDragged() {

  if (!isPlaying || melodyPlaying) return;

  //Draw when eraser mode is disabled
  if (!eraserMode) {

    //pick a hue from 0 to 359
    const hue = ((mouseX - mouseY) % 360 + 360) % 360;

    drawingLayer.stroke(hue, 90, 90);
    drawingLayer.line(pmouseX, pmouseY, mouseX, mouseY);
  }

  // Calculate the distance bewteen 2 mouse position
  let distance = dist(pmouseX, pmouseY, mouseX, mouseY);

  //Ensure to have one step and round up the number of points to record
  let steps = max(1, ceil(distance));

  // Record points to a line
  for (let i = 0; i <= steps; i++) {

    //Calculate intermediate position between two values
    let x = lerp(pmouseX, mouseX, i / steps);
    let y = lerp(pmouseY, mouseY, i / steps);

    recordNote(x, y);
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
    if (col >= 0 && col < timeColumns && row >= 0 && row < notes.length) {

      if (eraserMode) {
        eraseNote(col, row);
      } else {

      musicGrid[col][row] = true;

      //for me to test the notes
      console.log(col, "Note", notes[row]);
    }
  }
}

//Erase the note
function eraseNote(col, row) {

  let rowHeight = height / notes.length;
  let columnWidth = width / timeColumns;

  let x = col * columnWidth;
  let y = row * rowHeight;

  //Remove the note
  musicGrid[col][row] = false;

  //Erase the drawing 
  drawingLayer.erase();
  drawingLayer.noStroke();
  drawingLayer.rectMode(CORNER);
  drawingLayer.rect(x, y, columnWidth, rowHeight);
  drawingLayer.noErase();
}

//Ensure audio context + master gain
//Audio setup
//Copy from the Game-Of-Life code
function ensureAudio() {
  if (audioCtx) {
    if (audioCtx.state === 'suspended') {
      audioCtx.resume();
    }
    return;
  }

  const AC = window.AudioContext || window.webkitAudioContext;
  audioCtx = new AC();
  masterGain = audioCtx.createGain();
  masterGain.gain.value = volume;
  masterGain.connect(audioCtx.destination);
}

//Convert selected the notes to frequency
function getFrequency(row) {
  let note = notes[row];

  return noteFrequencies[note];
}

function playNote(row, startTime, duration) {

  const osc = audioCtx.createOscillator();
  const gain = audioCtx.createGain();

  //Set the type of the music
  //https://developer.mozilla.org/en-US/docs/Web/API/OscillatorNode/type
  osc.type = soundModes[modeIndex];

  //Set the frequency
  osc.frequency.value = getFrequency(row);

  //Set the Volume
  gain.gain.value = 0.5;
  osc.connect(gain);
  gain.connect(masterGain);

  // Start and stop
  osc.start(startTime);
  osc.stop(startTime + duration);
}

function playMelody() {

  if (!isPlaying || melodyPlaying) return;

  ensureAudio();

  melodyPlaying = true;

  //Set the starting time
  startTime = audioCtx.currentTime + 0.1;
  endTime = startTime + timeColumns * beatDuration;


  for (let row = 0; row < notes.length; row++) {
    let col = 0;
    while (col < timeColumns) {

      //Skip the empty
      if (musicGrid[col][row] == false) {
        col++;
        continue;
      }
      let startColumn = col;
      while (col < timeColumns && musicGrid[col][row]) {
        col++;
      }
      //Calculate the starting time of the note
      let noteStart = startTime + startColumn * beatDuration;
      //Calculate the duration of the note
      let duration = (col - startColumn) * beatDuration;

      playNote(row, noteStart, duration);
    }
  }
}

function drawPlaybackLine() {
  let elapsedTime = audioCtx.currentTime - startTime;
  let totalDuration = timeColumns * beatDuration;
  let x = map(elapsedTime, 0, totalDuration, 0, width);
  x = constrain(x, 0, width);

  stroke(255);
  line(x, 0, x, height);
}


function clearDrawing() {

  if (melodyPlaying) return;

  //Clear the drawing layer
  drawingLayer.clear();

  //Reset all notes
  for (let col = 0; col < timeColumns; col++) {
    for (let row = 0; row < notes.length; row++) {
      musicGrid[col][row] = false;
    }
  }
}


function changeVolume(amount) {
  //Increase or decrease the volume
  volume = volume + amount;
  //Keep the volume cannot reach the max volume
  volume = constrain(volume, 0, maxVolume);
  masterGain.gain.value = volume;
}

function keyPressed(event) {

  if (!isPlaying) return;

  //click space to play
  if (key == ' ') {
    playMelody();
  }

  //press c to clear the drawing
  if (key == 'c' || key == 'C') {
    clearDrawing();
  }

  //press e to switch eraser mode
  if (key == 'e' || key == 'E') {
    eraserMode = !eraserMode;
  }

  //press w to increase the volume
  if (key == 'w' || key == 'W') {
    changeVolume(0.1);
  }

  //press s to decrease the volume
  if (key == 's' || key == 'S') {
    changeVolume(-0.1);
  }

  //press m to change the sound mode
  if (key == 'm' || key == 'M') {
    modeIndex = (modeIndex + 1) % soundModes.length;
}
}