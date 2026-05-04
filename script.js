let selectedMode = null;
let selectedType = null;
let shots = [];

const court = document.getElementById("court");
const stats = document.getElementById("stats");

createCourtLines();
updateStats();

function createCourtLines() {
  const net = document.createElement("div");
  net.className = "net";
  court.appendChild(net);

  const serviceLeft = document.createElement("div");
  serviceLeft.className = "service-line left";
  court.appendChild(serviceLeft);

  const serviceRight = document.createElement("div");
  serviceRight.className = "service-line right";
  court.appendChild(serviceRight);

  const centerLeft = document.createElement("div");
  centerLeft.className = "center-line left";
  court.appendChild(centerLeft);

  const centerRight = document.createElement("div");
  centerRight.className = "center-line right";
  court.appendChild(centerRight);
}

function setMode(mode, type) {
  selectedMode = mode;
  selectedType = type;

  document.querySelectorAll("button").forEach(btn => {
    btn.classList.remove("active-winner", "active-error");
  });

  const buttons = document.querySelectorAll("button");
  buttons.forEach(btn => {
    const text = btn.innerText.toLowerCase();

    if (
      (type === "smash" && text.includes("smäsh")) ||
      (type === "chiquita" && text.includes("chiquita")) ||
      (type === "bajada" && text.includes("bajada")) ||
      (type === "volley" && text.includes("volley")) ||
      (type === "forced" && text.includes("pakotettu")) ||
      (type === "unforced" && text.includes("unforced")) ||
      (type === "bad_choice" && text.includes("huono"))
    ) {
      btn.classList.add(mode === "winner" ? "active-winner" : "active-error");
    }
  });
}

court.addEventListener("click", function(event) {
  if (!selectedMode || !selectedType) return;

  const rect = court.getBoundingClientRect();
  const x = event.clientX - rect.left;
  const y = event.clientY - rect.top;

  const shot = {
    xPercent: x / rect.width,
    yPercent: y / rect.height,
    mode: selectedMode,
    type: selectedType
  };

  shots.push(shot);
  drawShotOnCourt(shot);
  updateStats();
});

function drawShotOnCourt(shot) {
  const dot = document.createElement("div");
  dot.className = `shot ${shot.mode === "winner" ? "winner-shot" : "error-shot"}`;
  dot.style.left = `${shot.xPercent * 100}%`;
  dot.style.top = `${shot.yPercent * 100}%`;
  court.appendChild(dot);
}

function getStats() {
  const winners = shots.filter(s => s.mode === "winner");
  const errors = shots.filter(s => s.mode === "error");

  const percentOfAll = amount => {
    return shots.length ? ((amount / shots.length) * 100).toFixed(1) : "0.0";
  };

  const percentOfGroup = (group, type) => {
    return group.length
      ? ((group.filter(s => s.type === type).length / group.length) * 100).toFixed(1)
      : "0.0";
  };

  return {
    total: shots.length,

    winnersTotal: winners.length,
    errorsTotal: errors.length,

    winnersOfAll: percentOfAll(winners.length),
    errorsOfAll: percentOfAll(errors.length),

    smash: percentOfGroup(winners, "smash"),
    chiquita: percentOfGroup(winners, "chiquita"),
    bajada: percentOfGroup(winners, "bajada"),
    volley: percentOfGroup(winners, "volley"),

    forced: percentOfGroup(errors, "forced"),
    unforced: percentOfGroup(errors, "unforced"),
    badChoice: percentOfGroup(errors, "bad_choice")
  };
}

function updateStats() {
  const s = getStats();

  stats.innerHTML = `
    <h2>Tilastot</h2>

    <p><b>Kaikki merkinnät:</b> ${s.total}</p>

    <div class="stats-grid">
      <div>
        <h3>Voittolyönnit</h3>
        <p><b>Voittolyöntejä:</b> ${s.winnersTotal} (${s.winnersOfAll}% kaikista)</p>
        <p>Smäsh: ${s.smash}% voittolyönneistä</p>
        <p>Chiquita / ohitus: ${s.chiquita}% voittolyönneistä</p>
        <p>Bajada: ${s.bajada}% voittolyönneistä</p>
        <p>Volley: ${s.volley}% voittolyönneistä</p>
      </div>

      <div>
        <h3>Virheet</h3>
        <p><b>Virheitä:</b> ${s.errorsTotal} (${s.errorsOfAll}% kaikista)</p>
        <p>Pakotettu: ${s.forced}% virheistä</p>
        <p>Unforced: ${s.unforced}% virheistä</p>
        <p>Huono lyöntivalinta: ${s.badChoice}% virheistä</p>
      </div>
    </div>
  `;
}

function exportPDF() {
  const { jsPDF } = window.jspdf;
  const pdf = new jsPDF("landscape", "mm", "a4");

  const s = getStats();

  pdf.setFont("helvetica", "bold");
  pdf.setFontSize(20);
  pdf.text("Padel-raportti", 15, 15);

  drawPdfCourt(pdf);

  shots.forEach(shot => {
    drawPdfShot(pdf, shot);
  });

  drawPdfStats(pdf, s);

  pdf.save("padel-raportti.pdf");
}

function drawPdfCourt(pdf) {
  const x = 15;
  const y = 25;
  const w = 260;
  const h = 98;

  pdf.setDrawColor(255, 255, 255);
  pdf.setFillColor(0, 117, 87);
  pdf.roundedRect(x, y, w, h, 2, 2, "F");

  pdf.setDrawColor(255, 255, 255);
  pdf.setLineWidth(1.4);

  const inset = 5;
  const ix = x + inset;
  const iy = y + inset;
  const iw = w - inset * 2;
  const ih = h - inset * 2;

  pdf.rect(ix, iy, iw, ih);

  const netX = ix + iw * 0.5;
  const serviceLeftX = ix + iw * 0.20;
  const serviceRightX = ix + iw * 0.80;
  const centerY = iy + ih * 0.5;

  pdf.setLineWidth(1.8);

  // verkko
  pdf.line(netX, iy, netX, iy + ih);

  // katkoviivat
  pdf.setLineDashPattern([3, 3], 0);
  pdf.setLineWidth(1.2);

  // syöttölinjat
  pdf.line(serviceLeftX, iy, serviceLeftX, iy + ih);
  pdf.line(serviceRightX, iy, serviceRightX, iy + ih);

  // keskiviivat, jotka tulevat kiinni verkkoon
  pdf.line(serviceLeftX, centerY, netX, centerY);
  pdf.line(netX, centerY, serviceRightX, centerY);

  pdf.setLineDashPattern([], 0);
}

function drawPdfShot(pdf, shot) {
  const x = 15;
  const y = 25;
  const w = 260;
  const h = 98;

  const px = x + shot.xPercent * w;
  const py = y + shot.yPercent * h;

  if (shot.mode === "winner") {
    pdf.setFillColor(34, 197, 94);
  } else {
    pdf.setFillColor(220, 38, 38);
  }

  pdf.setDrawColor(255, 255, 255);
  pdf.circle(px, py, 2.2, "FD");
}

function drawPdfStats(pdf, s) {
  let x = 15;
  let y = 138;

  pdf.setTextColor(0, 0, 0);
  pdf.setFont("helvetica", "bold");
  pdf.setFontSize(14);
  pdf.text("Tilastot", x, y);

  y += 8;

  pdf.setFont("helvetica", "normal");
  pdf.setFontSize(11);

  pdf.text(`Kaikki merkinnät: ${s.total}`, x, y); y += 7;

  pdf.setFont("helvetica", "bold");
  pdf.text("Voittolyönnit", x, y); y += 6;

  pdf.setFont("helvetica", "normal");
  pdf.text(`Voittolyöntejä: ${s.winnersTotal} (${s.winnersOfAll}% kaikista)`, x, y); y += 6;
  pdf.text(`Smäsh: ${s.smash}% voittolyönneistä`, x, y); y += 6;
  pdf.text(`Chiquita / ohitus: ${s.chiquita}% voittolyönneistä`, x, y); y += 6;
  pdf.text(`Bajada: ${s.bajada}% voittolyönneistä`, x, y); y += 6;
  pdf.text(`Volley: ${s.volley}% voittolyönneistä`, x, y); y += 10;

  x = 150;
  y = 146;

  pdf.setFont("helvetica", "bold");
  pdf.text("Virheet", x, y); y += 6;

  pdf.setFont("helvetica", "normal");
  pdf.text(`Virheitä: ${s.errorsTotal} (${s.errorsOfAll}% kaikista)`, x, y); y += 6;
  pdf.text(`Pakotettu: ${s.forced}% virheistä`, x, y); y += 6;
  pdf.text(`Unforced: ${s.unforced}% virheistä`, x, y); y += 6;
  pdf.text(`Huono lyöntivalinta: ${s.badChoice}% virheistä`, x, y);
}