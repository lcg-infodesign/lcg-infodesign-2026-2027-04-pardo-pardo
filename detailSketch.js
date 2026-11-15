let backgroundColor = 26;

let data;
let selectedTeam;

let nameColumn = "nome";
let valueColumns = ["v1", "v2", "v3", "v4", "v5", "v6"];
let fillColumn = "riempimento";
let strokeColumn = "contorno";

let defaultFill = "rgba(255, 255, 255, 0.5)";
let defaultStroke = "#ffffff";

let labels = ["ORtg", "DRtg", "NRtg", "TS%", "TREB", "AST"];

let fullLabels = [
  "Offensive Rating",
  "Defensive Rating",
  "Net Rating",
  "True Shooting %",
  "Total Rebounds",
  "Assists"
];

let minRatio = 0.2;
let maxRatio = 0.42;

let margin = 40;

let numberOfAxes = valueColumns.length;
let cosA = [];
let sinA = [];
let minValues = [];
let maxValues = [];

let loadError = "";


function preload() {
  data = loadTable("assets/a.csv", "csv", "header");
}


function setup() {
  createCanvas(windowWidth, windowHeight);

  textAlign(CENTER, CENTER);


  let requiredColumns = [
    nameColumn,
    "v1", "v2", "v3", "v4", "v5", "v6",
    fillColumn,
    strokeColumn
  ];

  for (let column of requiredColumns) {
    if (!data.columns.includes(column)) {
      loadError = "Missing CSV column: " + column;
      return;
    }
  }

  let params = getURLParams();
  selectedTeam = params.team ? decodeURIComponent(params.team) : "";

  if (!selectedTeam) {
    loadError = "No team selected.";
    return;
  }

  for (let i = 0; i < numberOfAxes; i++) {
    let angle = -HALF_PI + (TWO_PI * i) / numberOfAxes;

    cosA[i] = cos(angle);
    sinA[i] = sin(angle);

    minValues[i] = Infinity;
    maxValues[i] = -Infinity;
  }

  for (let rowNumber = 0; rowNumber < data.getRowCount(); rowNumber++) {
    if (isRowValid(rowNumber)) {
      for (let i = 0; i < numberOfAxes; i++) {
        let value = readValue(data.getString(rowNumber, valueColumns[i]));

        if (value > maxValues[i]) {
          maxValues[i] = value;
        }

        if (value < minValues[i]) {
          minValues[i] = value;
        }
      }
    }
  }
}


function draw() {
  background(backgroundColor);

  if (loadError) {
    drawMessage(loadError);
    return;
  }

  if (!data) {
    drawMessage("Loading data...");
    return;
  }

  let teamRow = data.findRow(selectedTeam, nameColumn);

  if (!teamRow) {
    drawMessage("Team not found: " + selectedTeam);
    return;
  }

  let teamFill = teamRow.get(fillColumn) || defaultFill;
  let teamStroke = teamRow.get(strokeColumn) || defaultStroke;

 
  let statsX = width * 0.65;
  let statsY = height * 0.30;
  let statsSpacing = 65;

  
  let firstStatY = statsY;
  let lastStatY = statsY + (numberOfAxes - 1) * statsSpacing;

  let hexagonRadius = (lastStatY - firstStatY) / 2;

 
  let cellSize = (hexagonRadius / maxRatio) * 1.2;

  let centerX = width * 0.32;
  let centerY = (firstStatY + lastStatY) / 2;



  noStroke();
  fill(255);
  textAlign(LEFT, TOP);
  textSize(34);
  text(selectedTeam, margin, margin);

  

  
  noFill();
  stroke(89);
  strokeWeight(1);

  for (let ring = 0; ring < 3; ring++) {
    let ringRadius = lerp(
      cellSize * minRatio,
      cellSize * maxRatio,
      ring / 2
    );

    beginShape();

    for (let i = 0; i < numberOfAxes; i++) {
      vertex(
        centerX + ringRadius * cosA[i],
        centerY + ringRadius * sinA[i]
      );
    }

    endShape(CLOSE);
  }


  
  stroke(75);
  strokeWeight(1);

  for (let i = 0; i < numberOfAxes; i++) {
    line(
      centerX,
      centerY,
      centerX + cellSize * maxRatio * cosA[i],
      centerY + cellSize * maxRatio * sinA[i]
    );
  }



  fill(teamFill);
  stroke(teamStroke);
  strokeWeight(2);

  beginShape();

  for (let i = 0; i < numberOfAxes; i++) {
    let value = readValue(teamRow.get(valueColumns[i]));
    let radius = getRadius(value, i, cellSize);

    vertex(
      centerX + radius * cosA[i],
      centerY + radius * sinA[i]
    );
  }

  endShape(CLOSE);


  
  textAlign(LEFT, CENTER);

  fill(255);
  noStroke();
  textSize(20);
  text("TEAM STATISTICS", statsX, statsY - 55);

  for (let i = 0; i < numberOfAxes; i++) {
    let value = readValue(teamRow.get(valueColumns[i]));
    let y = statsY + i * statsSpacing;

    noStroke();
    fill(190);
    textSize(14);
    text(labels[i] + " · " + fullLabels[i], statsX, y);

    fill(255);
    textSize(25);
    text(formatValue(value), statsX, y + 27);
  }
}


function mousePressed() {
  window.location.href = "index.html";
}


function getRadius(value, axis, cellSize) {
  if (maxValues[axis] > minValues[axis]) {
    return map(
      value,
      minValues[axis],
      maxValues[axis],
      cellSize * minRatio,
      cellSize * maxRatio
    );
  }

  return cellSize * maxRatio;
}


function formatValue(value) {
  return Number(value.toFixed(3));
}


function readValue(text) {
  if (text === null || text === undefined || String(text).trim() === "") {
    return NaN;
  }

  return parseFloat(String(text).replace(",", "."));
}


function isRowValid(rowNumber) {
  for (let i = 0; i < numberOfAxes; i++) {
    if (
      !Number.isFinite(
        readValue(data.getString(rowNumber, valueColumns[i]))
      )
    ) {
      return false;
    }
  }

  return true;
}


function drawMessage(message) {
  background(backgroundColor);
  noStroke();
  fill(255);
  textAlign(CENTER, CENTER);
  textSize(16);
  text(message, width / 2, height / 2);
}


function windowResized() {
  resizeCanvas(windowWidth, windowHeight);
}
