let GameState = false;


function setup() {
    createCanvas(windowWidth, windowHeight);



}

function draw() {
    background(0);
    if(GameState == false){
        showStartScreen();
    }

}

function showStartScreen(){
    noStroke();
    
    fill(51 , 255 , 51);
    rect(windowWidth/2 , windowHeight/2 - 30 , 145 , 30 , 10);
    fill(255);
    


    textSize(25);
    text("Click to play", width/2 , height/2);
    


    noLoop();

}