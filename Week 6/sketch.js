let energy = 100;
let slaap = 100;
let honger = 100;
let dorst = 100;
let slaaptTot = 0;
let gameOver = false;
const opslagSleutel = "virtueelHuisdier";
let laatsteOpslag = 0;

let img;
let imgHonger;
let imgZielig;
let imgSlaap;
let imgDood;

function preload() {
  img = loadImage("BEN.png");
  imgHonger = loadImage("BEN honger.png");
  imgZielig = loadImage("BEN zielig.png");
  imgSlaap = loadImage("BEN slaap.png");
  imgDood = loadImage("Ben dood.png");
}

function setup() {
  createCanvas(800, 600);
  laadSpel();
  laatsteOpslag = millis();
  window.addEventListener("pagehide", bewaarSpel);
}

function laadSpel() {
  try {
    const opgeslagenSpel = localStorage.getItem(opslagSleutel);
    if (!opgeslagenSpel) return;

    const spel = JSON.parse(opgeslagenSpel);
    if (
      !spel ||
      ![spel.energy, spel.slaap, spel.honger, spel.dorst].every(
        (waarde) => typeof waarde === "number" && Number.isFinite(waarde)
      )
    ) {
      throw new Error("De opgeslagen spelgegevens zijn ongeldig.");
    }

    energy = constrain(spel.energy, 0, 100);
    slaap = constrain(spel.slaap, 0, 100);
    honger = constrain(spel.honger, 0, 100);
    dorst = constrain(spel.dorst, 0, 100);
    slaaptTot = millis() + Math.max(0, Number(spel.slaapResterend) || 0);
    gameOver =
      typeof spel.gameOver === "boolean"
        ? spel.gameOver
        : energy <= 0 && slaap <= 0 && honger <= 0 && dorst <= 0;
  } catch (fout) {
    console.error("Het opgeslagen spel kon niet worden geladen:", fout);
  }
}

function bewaarSpel() {
  try {
    localStorage.setItem(
      opslagSleutel,
      JSON.stringify({
        energy,
        slaap,
        honger,
        dorst,
        slaapResterend: Math.max(0, slaaptTot - millis()),
        gameOver,
      })
    );
    laatsteOpslag = millis();
  } catch (fout) {
    console.error("Het spel kon niet worden opgeslagen:", fout);
  }
}

function draw() {
  background(230, 239, 235);

  // snelheid bars
  if (!gameOver) {
    if (energy > 0) {
      energy = energy - 0.010;
    }
    if (energy < 0) {
      energy = 0;
    }
    if (slaap > 0) {
      slaap = slaap - 0.008;
    }
    if (slaap < 0) {
      slaap = 0;
    }
    if (slaaptTot > 0 && millis() >= slaaptTot) {
      slaap = 100;
      energy = Math.min(100, energy + 50);
      slaaptTot = 0;
    }
    if (honger > 0) {
      honger = honger - 0.013;
    }
    if (honger < 0) {
      honger = 0;
    }
    if (dorst > 0) {
      dorst = dorst - 0.012;
    }
    if (dorst < 0) {
      dorst = 0;
    }

    gameOver = energy <= 0 && slaap <= 0 && honger <= 0 && dorst <= 0;
  }

  if (millis() - laatsteOpslag >= 1000) {
    bewaarSpel();
  }

  // Muur en vloer
  noStroke();
  fill(230, 239, 235);
  rect(0, 0, 800, 400);
  fill(190, 160, 125);
  rect(0, 400, 800, 200);

 
  fill(245, 235, 215);
  rect(0, 390, 800, 15);

  // Raam
  fill(255);
  rect(80, 70, 190, 150);
  fill(160, 215, 230);
  rect(90, 80, 170, 130);
  stroke(255);
  strokeWeight(6);
  line(175, 80, 175, 210);
  line(90, 145, 260, 145);

  // Vloerlijnen
  stroke(150, 120, 90);
  strokeWeight(2);
  line(0, 470, 800, 470);
  line(0, 540, 800, 540);
  
  // Bed
  noStroke();
  fill(110, 75, 50);
  rect(570, 410, 110, 170);
  fill(230, 230, 240);
  rect(580, 420, 90, 150);
  fill(245, 245, 235);
  rect(585, 425, 80, 140);
  fill(255);
  rect(590, 430, 70, 35);

  // schilderij
  fill('black')
  rect(400, 80, 100, 100)

  // afbeelding kiezen op basis van Ben's behoeften
  let benAfbeelding = img;
  const benIsDood =
    (honger <= 5 && dorst <= 5) || (slaap <= 5 && energy <= 5);
  if (benIsDood) {
    benAfbeelding = imgDood;
  } else if (energy <= 0 || slaap <= 0 || honger <= 0 || dorst <= 0) {
    benAfbeelding = imgZielig;
  } else if (millis() < slaaptTot) {
    benAfbeelding = imgSlaap;
  } else if (honger <= 30) {
    benAfbeelding = imgHonger;
  }

  if (millis() < slaaptTot && !benIsDood) {
    image(benAfbeelding, 580, 445, 90, 115);
  } else {
    image(benAfbeelding, 250, 300, 200, 250);
  }

  // Energy bar
  noStroke();
  fill(60);
  rect(20, 20, 200, 25, 20);
  fill(70, 190, 90);
  rect(20, 20, energy * 2, 25,20);
  fill(0);
  text("Energie: " + floor(energy) + "%", 20, 65);

   // Slaap bar
  noStroke();
  fill(60);
  rect(20, 75, 200, 25, 20);
  fill(70, 190, 90);
  rect(20, 75, slaap * 2, 25, 20);
  fill(0);
  text("slaap: " + floor(slaap) + "%", 20, 120);

    // honger bar
  noStroke();
  fill(60);
  rect(20, 130, 200, 25, 20);
  fill(70, 190, 90);
  rect(20, 130, honger * 2, 25, 20);
  fill(0);
  text("honger: " + floor(honger) + "%", 20, 175);
  
  // dorst
  noStroke();
  fill(60);
  rect(20, 185, 200, 25, 20);
  fill(70, 190, 90);
  rect(20, 185, dorst * 2, 25, 20);
  fill(0);
  text("dorst: " + floor(dorst) + "%", 20, 230);

  tekenKnop("Eten (+10%)", 610, 20);
  tekenKnop("Drinken (+10%)", 610, 65);
  tekenKnop("Naar bed (5 sec.)", 610, 110);

  if (gameOver) {
    noStroke();
    fill(0, 0, 0, 170);
    rect(0, 0, 800, 600);
    fill(255);
    textAlign(CENTER, CENTER);
    textSize(36);
    text("Je bent dood", 400, 260);
    tekenKnop("Opnieuw", 315, 330);
  }
}

function tekenKnop(tekst, x, y) {
  stroke(110, 75, 50);
  strokeWeight(2);
  fill(255);
  rect(x, y, 170, 35, 8);
  noStroke();
  fill(59, 43, 32);
  textAlign(CENTER, CENTER);
  textSize(14);
  text(tekst, x + 85, y + 18);
  textAlign(LEFT, BASELINE);
  textSize(12);
}

function mousePressed() {
  if (gameOver) {
    if (mouseX >= 315 && mouseX <= 485 && mouseY >= 330 && mouseY <= 365) {
      energy = 100;
      slaap = 100;
      honger = 100;
      dorst = 100;
      slaaptTot = 0;
      gameOver = false;
      bewaarSpel();
    }
    return;
  }

  if (mouseX >= 610 && mouseX <= 780 && mouseY >= 20 && mouseY <= 55) {
    honger = Math.min(100, honger + 10);
  } else if (mouseX >= 610 && mouseX <= 780 && mouseY >= 65 && mouseY <= 100) {
    dorst = Math.min(100, dorst + 10);
  } else if (mouseX >= 610 && mouseX <= 780 && mouseY >= 110 && mouseY <= 145) {
    slaaptTot = millis() + 5000;
  }
  bewaarSpel();
}
