let data;
let backgroundColor = 26;
let selectedTeam;

let nameColumn = "nome";
let valueColumns = ["v1", "v2", "v3", "v4", "v5", "v6"];
let fillColumn = "riempimento";
let strokeColumn = "contorno";
let defaultFill = "rgba(255, 255, 255, 0.5)";
let defaultStroke = "#ffffff";

let labels = ["ORtg", "DRtg", "NRtg", "TS%", "TREB", "AST"];
let fullLabels = [
  "Offensive rating",
  "Defensive rating",
  "Net rating",
  "True shooting %",
  "Total rebounds",
  "Assists"
];

let howToRead = [
  "Each vertex is one stat",
  "Distance from the centre = team value",
  "Inner ring = lowest team in the league",
  "Middle ring = halfway between lowest and highest",
  "Outer ring = highest team in the league",
  "Colour = the one assigned to the team in the dataset"
];

let minRatio = 0.2;
let maxRatio = 0.42;

let margin = 20;

let numberOfAxes = valueColumns.length;
let cosA = [];
let sinA = [];
let minValues = [];
let maxValues = [];

async function setup() {
  createCanvas(windowWidth, windowHeight);

  data = await loadTable("assets/a.csv", ",", "header");

  let params = getURLParams();
  selectedTeam = decodeURIComponent(params.team);

  textAlign(CENTER, CENTER);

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

  if (!data) {
    return;
  }

  let teamRow = data.findRow(selectedTeam, nameColumn);

  if (teamRow) {
    let cellSize = Math.min(width * 0.6, height) * 0.8;
    let centerX = width * 0.62;
    let centerY = height * 0.55;
    let teamFill = teamRow.get(fillColumn) || defaultFill;
    let teamStroke = teamRow.get(strokeColumn) || defaultStroke;

    noStroke();
    fill(255);
    textAlign(LEFT, TOP);
    textSize(32);
    text(selectedTeam, margin, margin);
    textSize(14);
    fill(180);
    text("2025/2026 NBA season · team stats", margin, margin + 44);

    noFill();
    stroke(89);
    strokeWeight(1);

    for (let ring = 0; ring < 3; ring++) {
      let ringRadius = lerp(cellSize * minRatio, cellSize * maxRatio, ring / 2);
      beginShape();

      for (let i = 0; i < numberOfAxes; i++) {
        vertex(centerX + ringRadius * cosA[i], centerY + ringRadius * sinA[i]);
      }

      endShape(CLOSE);
    }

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

      vertex(centerX + radius * cosA[i], centerY + radius * sinA[i]);
    }

    endShape(CLOSE);

    textAlign(CENTER, CENTER);

    for (let i = 0; i < numberOfAxes; i++) {
      let value = readValue(teamRow.get(valueColumns[i]));
      let radius = getRadius(value, i, cellSize);
      let labelRadius = cellSize * maxRatio + 40;

      noStroke();
      fill(teamStroke);
      circle(centerX + radius * cosA[i], centerY + radius * sinA[i], 8);

      textSize(16);
      fill(255);
      text(labels[i], centerX + labelRadius * cosA[i], centerY + labelRadius * sinA[i] - 9);

      textSize(13);
      fill(teamStroke);
      text(formatValue(value), centerX + labelRadius * cosA[i], centerY + labelRadius * sinA[i] + 9);
    }

    let posY = margin + 90;
    textAlign(LEFT, TOP);
    textSize(14);
    fill(255);
    text("How to read", margin, posY);

    fill(200);
    textSize(13);

    for (let i = 0; i < howToRead.length; i++) {
      posY += 22;
      text(howToRead[i], margin, posY + 6);
    }

    posY += 40;
    fill(255);
    textSize(14);
    text("Stats (league min – max)", margin, posY);

    fill(200);
    textSize(13);

    for (let i = 0; i < numberOfAxes; i++) {
      posY += 22;
      text(
        labels[i] + " · " + fullLabels[i] + ": " + formatValue(minValues[i]) + " – " + formatValue(maxValues[i]),
        margin,
        posY + 6
      );
    }

    fill(180);
    textAlign(LEFT, BOTTOM);
    text("Click anywhere to go back to all the teams", margin, height - margin);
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
    if (!Number.isFinite(readValue(data.getString(rowNumber, valueColumns[i])))) {
      return false;
    }
  }

  return true;
}

function windowResized() {
  resizeCanvas(windowWidth, windowHeight);
}