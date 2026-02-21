/*
 * 👋 Hello! This is an ml5.js example made and shared with ❤️.
 * Learn more about the ml5.js project: https://ml5js.org/
 * ml5.js license and Code of Conduct: https://github.com/ml5js/ml5-next-gen/blob/main/LICENSE.md
 *
 * This example demonstrates detecting objects in a live video through ml5.imageClassifier + Teachable Machine.
 */

// A variable to initialize the Image Classifier
let classifier;

// A variable to hold the video we want to classify
let video;

// Variable for displaying the results on the canvas
let label = "Model loading...";

let imageModelURL = "https://teachablemachine.withgoogle.com/models/1yRML0DE7/";

// Flower
let openness = 0; 
let petals = 8;  
let classifying = false;

let lastDropTime = -3000;
const DROP_COOLDOWN = 2000; 

async function preload() {
  classifier = await ml5.imageClassifier(imageModelURL + "model.json");
}


function setup() {
  createCanvas(640, 480);

  // Create the webcam video and hide it
  video = createCapture(VIDEO, { flipped: true });
  video.size(640, 480);
  video.hide();

  // Start detecting objects in the video
  classifyVideo();
}

function draw() {
  // Each video frame is painted on the canvas
  background(20);
  image(video, 10, 10, 160, 120);

  if (label === "palm") {
    openness = lerp(openness, 1, 0.05);
  } else if (label === "fist") {
    openness = lerp(openness, 0, 0.05);
  }

  drawFlower(width / 2, height / 2);

  fill(255);
  textSize(20);
  text("Gesture: " + label, 20, height - 20);

  // Printing class with the highest probability on the canvas
  //fill(0, 255, 0);
  //textSize(20);
  //text(label, 20, 50);
}


// A function to run when we get the results
// function gotResult(results) {
  // Update label variable which is displayed on the canvas
  //label = results[0].label;
//}

function drawFlower(x, y) {
  push();
  translate(x, y);

  // Stem
  stroke(0, 200, 0);
  strokeWeight(8);
  line(0, 200, 0, 0);

  noStroke();
  let centerR = 40;
  let petalR = 28;
  // Petals
   for (let i = 0; i < petals; i++) {
    let angle = (TWO_PI / petals) * i - HALF_PI;

    let dist = openness * 60;
    let px = cos(angle) * dist;
    let py = sin(angle) * dist;

    fill(255, 120, 150, 220);
    ellipse(px, py, petalR * 2, petalR * 2);
  
  }
  fill(255, 200, 0);
  ellipse(0, 0, centerR * 2, centerR * 2);

  pop();
}


async function classifyVideo() {
  while (true) {
    try {
      const results = await classifier.classify(video);
      if (results && results.length > 0) {
        let { label: newLabel, confidence } = results[0];

        if (confidence > 0.8) {
          if (newLabel === "drop" && petals > 0) {
            let now = millis();
            if (now - lastDropTime > DROP_COOLDOWN) {
              petals--;
              lastDropTime = now;
            }
          }
          if (newLabel === "palm") {
            petals = min(petals + 1, 8);
          }
          label = newLabel;
        } else {
          label = "...";
        }
      }
    } catch (err) {
      console.error("error:", err);
    }
  }
}