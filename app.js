let startPoint, targetPoint;
let heading = 0;
let station = 0;
const totalStations = 3;
const segmentDistance = 80;
let watchId;

const riddles = [
  {
    text: "🌿 Kinderfrage:\nWelcher Baum verliert im Herbst seine Blätter?",
    check: a =>
      a.toLowerCase().includes("eiche") ||
      a.toLowerCase().includes("buche")
  },
  {
    text: "🦌 Erwachsenenfrage:\nWelches Wild lebt meist im Rudel?",
    check: a => a.toLowerCase().includes("wildschwein")
  },
  {
    text: "🌲 Gemeinsam:\nWarum geht man im Wald leise?",
    check: a =>
      a.toLowerCase().includes("tiere") ||
      a.toLowerCase().includes("ruhe")
  }
];

function startMission() {
  navigator.geolocation.getCurrentPosition(pos => {
    startPoint = {
      lat: pos.coords.latitude,
      lon: pos.coords.longitude
    };
    station = 0;
    nextStation();
    document.getElementById("story").style.display = "none";
    document.getElementById("nav").style.display = "block";
  });

  if (
    typeof DeviceOrientationEvent !== "undefined" &&
    typeof DeviceOrientationEvent.requestPermission === "function"
  ) {
    DeviceOrientationEvent.requestPermission().then(p => {
      if (p === "granted") {
        window.addEventListener("deviceorientation", e => {
          heading = e.webkitCompassHeading || e.alpha;
        });
      }
    });
  }
}

function nextStation() {
  station++;
  document.getElementById("station").textContent =
    station <= totalStations ? station : "Rückkehr zum Hof";

  if (station <= totalStations) {
    targetPoint = randomTarget(
      startPoint.lat,
      startPoint.lon,
      segmentDistance
    );
  } else {
    targetPoint = startPoint;
  }

  watchId = navigator.geolocation.watchPosition(updatePosition);
}

function updatePosition(pos) {
  const dist = distance(
    pos.coords.latitude,
    pos.coords.longitude,
    targetPoint.lat,
    targetPoint.lon
  );

  document.getElementById("distance").textContent = dist.toFixed(1);

  const bearing = bearingTo(
    pos.coords.latitude,
    pos.coords.longitude,
    targetPoint.lat,
    targetPoint.lon
  );

  document.getElementById("arrow").style.transform =
    `rotate(${bearing - heading}deg)`;

  if (dist < 10) {
    navigator.geolocation.clearWatch(watchId);
    showRiddle();
  }
}

function showRiddle() {
  if (station > totalStations) {
    alert("🏡 Der Hof ist gesichert.\nDie Waidzeichen wachen wieder.");
    return;
  }
  document.getElementById("riddleText").textContent =
    riddles[station - 1].text;
  document.getElementById("riddle").style.display = "block";
}

function solveRiddle() {
  const a = document.getElementById("answer").value.trim();
  if (riddles[station - 1].check(a)) {
    document.getElementById("riddle").style.display = "none";
    document.getElementById("answer").value = "";
    nextStation();
  } else {
    alert("❌ Nicht ganz. Gemeinsam nochmal überlegen.");
  }
}

function randomTarget(lat, lon, meters) {
  const r = meters / 111300;
  const a = Math.random() * 2 * Math.PI;
  return { lat: lat + r*Math.cos(a), lon: lon + r*Math.sin(a) };
}

function distance(lat1, lon1, lat2, lon2) {
  const R = 6371000;
  const dLat = (lat2-lat1)*Math.PI/180;
  const dLon = (lon2-lon1)*Math.PI/180;
  const a =
    Math.sin(dLat/2)**2 +
    Math.cos(lat1*Math.PI/180) *
    Math.cos(lat2*Math.PI/180) *
    Math.sin(dLon/2)**2;
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
}

function bearingTo(lat1, lon1, lat2, lon2) {
  const y =
    Math.sin((lon2-lon1)*Math.PI/180) *
    Math.cos(lat2*Math.PI/180);
  const x =
    Math.cos(lat1*Math.PI/180)*Math.sin(lat2*Math.PI/180) -
    Math.sin(lat1*Math.PI/180)*Math.cos(lat2*Math.PI/180) *
    Math.cos((lon2-lon1)*Math.PI/180);
  return (Math.atan2(y, x)*180/Math.PI + 360) % 360;
}
