let data;
let backgroundColor = 26;

let nameColumn = "nome";
let valueColumns = ["v1", "v2", "v3", "v4", "v5", "v6"];
let fillColumn = "riempimento";
let strokeColumn = "contorno";
let defaultFill = "rgba(255, 255, 255, 0.5)";
let defaultStroke = "#ffffff";

let labels = ["ORtg", "DRtg", "NRtg", "TS%", "TREB", "AST"];

let minRatio = 0.2;
let maxRatio = 0.42;

let legendSpace = 300;

let targetCellSize = 240;

let columns = 1;
let rows = 1;
let cellSize = targetCellSize;

let numberOfAxes = valueColumns.length;
let cosA = [];
let sinA = [];
let minValues = [];
let maxValues = [];
let numberOfTeams = 0;

let hoveredTeam = "";
let hovered = false;

let loadError = "";

function preload() {
  data = loadTable("assets/a.csv", "csv", "header");
}

function setup() {
  createCanvas(windowWidth, windowHeight);

  textAlign(CENTER, CENTER);

  if (!data || data.getRowCount() === 0) {
    loadError = "CSV file is empty or could not be loaded.";
    return;
  }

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

  for (let i = 0; i < numberOfAxes; i++) {
    let angle = -HALF_PI + (TWO_PI * i) / numberOfAxes;
    cosA[i] = cos(angle);
    sinA[i] = sin(angle);
    minValues[i] = Infinity;
    maxValues[i] = -Infinity;
  }

  for (let rowNumber = 0; rowNumber < data.getRowCount(); rowNumber++) {
    if (isRowValid(rowNumber)) {
      numberOfTeams++;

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

  console.log("CSV caricato correttamente:", data.getRowCount(), "righe");
  console.log("Squadre valide:", numberOfTeams);

  if (numberOfTeams === 0) {
    loadError = "No valid teams found in the CSV.";
    return;
  }

  updateLayout();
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

  drawLegendPentagon();

  if (numberOfTeams === 0) {
    return;
  }

  textSize(Math.max(10, cellSize * 0.07));

  hovered = false;

  let position = 0;

  for (let rowNumber = 0; rowNumber < data.getRowCount(); rowNumber++) {
    if (isRowValid(rowNumber)) {
      let xPos = ((position % columns) + 0.5) * cellSize;
      let yPos = legendSpace + (Math.floor(position / columns) + 0.5) * cellSize;
      let team = data.getString(rowNumber, nameColumn);

      noFill();
      stroke(89);
      strokeWeight(1);
      beginShape();

      for (let i = 0; i < numberOfAxes; i++) {
        vertex(
          xPos + cellSize * maxRatio * cosA[i],
          yPos + cellSize * maxRatio * sinA[i]
        );
      }

      endShape(CLOSE);

      fill(data.getString(rowNumber, fillColumn) || defaultFill);
      stroke(data.getString(rowNumber, strokeColumn) || defaultStroke);
      strokeWeight(2);
      beginShape();

      for (let i = 0; i < numberOfAxes; i++) {
        let value = readValue(data.getString(rowNumber, valueColumns[i]));
        let radius = getRadius(value, i, cellSize);

        vertex(xPos + radius * cosA[i], yPos + radius * sinA[i]);
      }

      endShape(CLOSE);

      if (dist(mouseX, mouseY, xPos, yPos) < cellSize * maxRatio) {
        hoveredTeam = team;
        hovered = true;
      }

      noStroke();
      fill(230);
      text(team, xPos, yPos + cellSize * 0.46);

      position++;
    }
  }

  if (hovered) {
    cursor(HAND);
  } else {
    cursor(ARROW);
  }
}

function mousePressed() {
  if (hovered) {
    window.location.href = "detail.html?team=" + encodeURIComponent(hoveredTeam);
  }
}

function updateLayout() {
  columns = Math.max(1, Math.floor(windowWidth / targetCellSize));
  rows = Math.ceil(numberOfTeams / columns);
  cellSize = windowWidth / columns;

  resizeCanvas(windowWidth, Math.max(windowHeight, legendSpace + rows * cellSize), true);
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

function drawLegendPentagon() {
  let centerX = width / 2;
  let centerY = 100;
  let radius = 45;

  noFill();
  stroke(255);
  strokeWeight(1.5);
  beginShape();

  for (let i = 0; i < numberOfAxes; i++) {
    vertex(centerX + radius * cosA[i], centerY + radius * sinA[i]);
  }

  endShape(CLOSE);

  noStroke();
  fill(255);
  textSize(12);
  textAlign(CENTER, CENTER);

  for (let i = 0; i < numberOfAxes; i++) {
    text(
      labels[i],
      centerX + (radius + 15) * cosA[i],
      centerY + (radius + 15) * sinA[i]
    );
  }

  fill(180);
  text(
    "BasketballReference dataset.",
    centerX,
    centerY + radius + 60
  );
}

function drawMessage(message) {
  background(backgroundColor);
  noStroke();
  fill(255);
  textAlign(CENTER, CENTER);
  textSize(16);
  text(message, width / 2, height / 2);
}

function readValue(text) {
  if (text === null || text === undefined || String(text).trim() === "") {
    return NaN;
  }

  return parseFloat(String(text).replace(",", "."));
}

function isRowValid(rowNumber) {
  for (let i = 0; i < numberOfAxes; i++) {
    if (!Number.isFinite(readValue(data.getString(rowNumber, valueColumns[i])))) {
      return false;
    }
  }

  return true;
}

function windowResized() {
  if (numberOfTeams > 0) {
    updateLayout();
  } else {
    resizeCanvas(windowWidth, windowHeight);
  }
}