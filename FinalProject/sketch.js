//check is user clicked play button
let isPlaying = false;

//Check is user open the instructions
let showInstructions = false;

//Check whether eraser mode is enabled
let eraserMode = false;

//store the line user draw
let drawingLayer;

let menuBackground;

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


//Store different instruments
const instruments = {
  piano: {
    harmonics: [1, 2, 3, 4, 5],
    amplitudes: [1, 0.4, 0.18, 0.08, 0.03],
    attack: 0.01,
    decay: 2.0
  },

  guitar: {
    harmonics: [1, 2, 3, 4, 5, 6],
    amplitudes: [1, 0.5, 0.25, 0.15, 0.08, 0.04],
    attack: 0.005,
    decay: 1.2
  },

  violin: {
    harmonics: [1, 2, 3, 4, 5, 6, 7, 8],
    amplitudes: [1, 0.7, 0.5, 0.4, 0.3, 0.2, 0.15, 0.1],
    attack: 0.12,
    decay: 1.8
  },

  drum: {
    harmonics: [1, 1.5, 2.3, 3.7, 5.2],
    amplitudes: [1, 0.8, 0.5, 0.3, 0.15],
    attack: 0.001,
    decay: 0.3
  },

  trumpet: {
    harmonics: [1, 2, 3, 4, 5, 6, 7],
    amplitudes: [1, 0.9, 0.7, 0.5, 0.35, 0.2, 0.1],
    attack: 0.05,
    decay: 1.0
  },

  bass: {
    harmonics: [1, 2, 3, 4],
    amplitudes: [1, 0.35, 0.15, 0.05],
    attack: 0.01,
    decay: 1.3
  },

  flute: {
    harmonics: [1, 2, 3, 4],
    amplitudes: [1, 0.15, 0.05, 0.02],
    attack: 0.08,
    decay: 1.5
  },

  bell: {
    harmonics: [1, 2.76, 5.4, 8.93],
    amplitudes: [1, 0.5, 0.25, 0.12],
    attack: 0.002,
    decay: 3.0
  },

  triangle: {
    harmonics: [1, 2.4, 4.1, 6.8, 9.2],
    amplitudes: [1, 0.8, 0.5, 0.3, 0.2],
    attack: 0.001,
    decay: 2.5
  }
};

//Store the instrument names
let instrumentNames = [
  'piano', 'guitar', 'violin',
  'drum', 'trumpet', 'bass',
  'flute', 'bell', 'triangle'
];

//Store the instrument colors
const instrumentColors = [
  [255, 0, 0],     // Piano - Red
  [0, 0, 255],     // Guitar - Blue
  [255, 255, 0],   // Violin - Yellow
  [255, 165, 0],   // Drum - Orange
  [255, 215, 0],   // Trumpet - Gold
  [128, 0, 128],   // Bass - Purple
  [0, 128, 0],     // Flute - Green
  [0, 255, 255],   // Bell - Cyan
  [255, 192, 203]  // Triangle - Pink
];


let instrumentIndex = 0;
let instrumentGrid = [];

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


function preload() {
  menuBackground = loadImage('FinalProject\assets\background1.png');
}

function setup() {
  createCanvas(windowWidth, windowHeight);

  loadImage('assets/background1.png', function(img) {
      menuBackground = img;
  });

  //create layer for user drawing
  drawingLayer = createGraphics(width, height);
  drawingLayer.colorMode(RGB, 255);
  drawingLayer.strokeWeight(10);


  // Create an empty musical grid
  for (let col = 0; col < timeColumns; col++) {
    musicGrid[col] = [];
    instrumentGrid[col] = [];

    for (let row = 0; row < notes.length; row++) {
      musicGrid[col][row] = false;
      instrumentGrid[col][row] = [];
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
  text('Instrument: ' + instrumentNames[instrumentIndex], width - 20, 70);

  //display color
  push();

  colorMode(RGB, 255);

  let r = instrumentColors[instrumentIndex][0];
  let g = instrumentColors[instrumentIndex][1];
  let b = instrumentColors[instrumentIndex][2];

  fill(r, g, b);

  rectMode(CORNER);
  rect(width - 40, 100, 20, 20);

  pop();
}

function showStartScreen() {

  if (menuBackground) {
    image(menuBackground, 0, 0, width, height);
  } else {
    background(0);
  }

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
    
  text('M: Change instrument     B: Back to main menu',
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

    let r = instrumentColors[instrumentIndex][0];
    let g = instrumentColors[instrumentIndex][1];
    let b = instrumentColors[instrumentIndex][2];

    drawingLayer.stroke(r, g, b);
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
      if (!instrumentGrid[col][row].includes(instrumentIndex)) {

          instrumentGrid[col][row].push(instrumentIndex);
      }

      //for me to test the notes
      //console.log(col, "Note", notes[row]);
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
  instrumentGrid[col][row] = [];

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

/*Generate By AI (function playNote) */
function playNote(row, startTime, duration, selectedInstrument) {

  const instrumentName = instrumentNames[selectedInstrument];
  const instrument = instruments[instrumentName];

  //Set the frequency
  let frequency = getFrequency(row);

  if (instrumentName === 'bass') {
    frequency /= 2;
  }

  if (instrumentName === 'drum') {
    frequency = 150;
  }

  if (instrumentName === 'triangle') {
    frequency = 800;
  }

  //Normalize the amplitude
  const totalAmplitude = instrument.amplitudes.reduce(
    (sum, value) => sum + value, 0
  );

  //Create multiple oscillators
  for (let i = 0; i < instrument.harmonics.length; i++) {

    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();

    //Set the waveform
    osc.type = 'sine';

    // Set the frequency
    osc.frequency.value =
      frequency * instrument.harmonics[i];

    // Set the volume
    const amplitude =
      instrument.amplitudes[i] / totalAmplitude / notes.length;

    // Set the attack and decay
    const attack = Math.min(instrument.attack, duration / 2);

    const decay = Math.min(
      instrument.decay / (1 + i * 0.25),
      duration - attack
    );

    const endTime = startTime + attack + decay;

    // Volume envelope
    gain.gain.setValueAtTime(0, startTime);

    gain.gain.linearRampToValueAtTime(
      amplitude,
      startTime + attack
    );

    gain.gain.exponentialRampToValueAtTime(
      0.00001,
      endTime
    );

    // Connect to your master volume
    osc.connect(gain);
    gain.connect(masterGain);

    // Start and stop
    osc.start(startTime);
    osc.stop(endTime);
  }
}

function playMelody() {

  if (!isPlaying || melodyPlaying) return;

  ensureAudio();

  melodyPlaying = true;

  //Set the starting time
  startTime = audioCtx.currentTime + 0.1;
  endTime = startTime + timeColumns * beatDuration;

  for (let col = 0; col < timeColumns; col++) {

    for (let row = 0; row < notes.length; row++) {

      //Skip the empty
      if (musicGrid[col][row] == false) {
        continue;
      }


      //Calculate the starting time of the note
      let noteStart = startTime + col * beatDuration;

      //Calculate the duration of the note
      let duration = beatDuration;

      //Play every instrument in same cell
      for (let i = 0; i < instrumentGrid[col][row].length; i++) {
        let selectedInstrument = instrumentGrid[col][row][i];
        playNote(row, noteStart, duration, selectedInstrument);
      }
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
      instrumentGrid[col][row] = [];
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

function keyPressed() {

  //press b to back to the main menu
  if (key == 'b' || key == 'B') {

    //Stop the melody if it is playing
    if (melodyPlaying) {
      audioCtx.close();
      audioCtx = null;
      masterGain = null;
      melodyPlaying = false;
    }

    isPlaying = false;
    showInstructions = false;

    return;
  }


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

  //press m to change the color and instrument  
  if (key == 'm' || key == 'M') {
    instrumentIndex = (instrumentIndex + 1) % instrumentNames.length;
  } 
}