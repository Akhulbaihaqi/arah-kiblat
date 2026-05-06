let currentData = [];
let userCoords = { lat: -6.2088, lon: 106.8456 }; // Default Jakarta
let currentCity = "Jakarta, Indonesia";
let qiblaBearing = 0;
let map, marker, polyline;

// All 38 Provinces + Major Cities in Indonesia
const INDONESIA_REGIONS = [
  { name: "Aceh (Banda Aceh)", lat: 5.5483, lon: 95.3238, tz: 7 },
  { name: "Sumatera Utara (Medan)", lat: 3.5952, lon: 98.6722, tz: 7 },
  { name: "Sumatera Barat (Padang)", lat: -0.9470, lon: 100.4172, tz: 7 },
  { name: "Riau (Pekanbaru)", lat: 0.5071, lon: 101.4478, tz: 7 },
  { name: "Kepulauan Riau (Tanjung Pinang)", lat: 0.9167, lon: 104.4500, tz: 7 },
  { name: "Jambi (Jambi)", lat: -1.6100, lon: 103.6131, tz: 7 },
  { name: "Sumatera Selatan (Palembang)", lat: -2.9761, lon: 104.7754, tz: 7 },
  { name: "Bangka Belitung (Pangkal Pinang)", lat: -2.1311, lon: 106.1138, tz: 7 },
  { name: "Bengkulu (Bengkulu)", lat: -3.7928, lon: 102.2608, tz: 7 },
  { name: "Lampung (Bandar Lampung)", lat: -5.4254, lon: 105.2580, tz: 7 },
  { name: "DKI Jakarta (Jakarta)", lat: -6.2088, lon: 106.8456, tz: 7 },
  { name: "Banten (Serang)", lat: -6.1104, lon: 106.1605, tz: 7 },
  { name: "Jawa Barat (Bandung)", lat: -6.9175, lon: 107.6191, tz: 7 },
  { name: "Jawa Tengah (Semarang)", lat: -6.9667, lon: 110.4167, tz: 7 },
  { name: "DI Yogyakarta (Yogyakarta)", lat: -7.7956, lon: 110.3695, tz: 7 },
  { name: "Jawa Timur (Surabaya)", lat: -7.2575, lon: 112.7521, tz: 7 },
  { name: "Bali (Denpasar)", lat: -8.6705, lon: 115.2126, tz: 8 },
  { name: "Nusa Tenggara Barat (Mataram)", lat: -8.5833, lon: 116.1167, tz: 8 },
  { name: "Nusa Tenggara Timur (Kupang)", lat: -10.1772, lon: 123.6070, tz: 8 },
  { name: "Kalimantan Barat (Pontianak)", lat: -0.0000, lon: 109.3333, tz: 7 },
  { name: "Kalimantan Tengah (Palangka Raya)", lat: -2.2107, lon: 113.9213, tz: 7 },
  { name: "Kalimantan Selatan (Banjarmasin)", lat: -3.3167, lon: 114.5900, tz: 8 },
  { name: "Kalimantan Timur (Samarinda)", lat: -0.4949, lon: 117.1493, tz: 8 },
  { name: "Kalimantan Utara (Tanjung Selor)", lat: 2.8436, lon: 117.3651, tz: 8 },
  { name: "Sulawesi Utara (Manado)", lat: 1.4748, lon: 124.8421, tz: 8 },
  { name: "Gorontalo (Gorontalo)", lat: 0.5435, lon: 123.0568, tz: 8 },
  { name: "Sulawesi Tengah (Palu)", lat: -0.8917, lon: 119.8707, tz: 8 },
  { name: "Sulawesi Barat (Mamuju)", lat: -2.6773, lon: 118.8895, tz: 8 },
  { name: "Sulawesi Selatan (Makassar)", lat: -5.1476, lon: 119.4327, tz: 8 },
  { name: "Sulawesi Tenggara (Kendari)", lat: -3.9985, lon: 122.5129, tz: 8 },
  { name: "Maluku (Ambon)", lat: -3.6954, lon: 128.1814, tz: 9 },
  { name: "Maluku Utara (Sofifi)", lat: 0.7410, lon: 127.5458, tz: 9 },
  { name: "Papua (Jayapura)", lat: -2.5916, lon: 140.6690, tz: 9 },
  { name: "Papua Barat (Manokwari)", lat: -0.8614, lon: 134.0620, tz: 9 },
  { name: "Papua Tengah (Nabire)", lat: -3.3667, lon: 135.5000, tz: 9 },
  { name: "Papua Pegunungan (Wamena)", lat: -4.0933, lon: 138.9416, tz: 9 },
  { name: "Papua Selatan (Merauke)", lat: -8.4991, lon: 140.4047, tz: 9 },
  { name: "Papua Barat Daya (Sorong)", lat: -0.8762, lon: 131.2558, tz: 9 },
  { name: "Malang", lat: -7.9839, lon: 112.6214, tz: 7 },
  { name: "Depok", lat: -6.4025, lon: 106.7942, tz: 7 },
  { name: "Tangerang", lat: -6.1783, lon: 106.6319, tz: 7 },
  { name: "Bekasi", lat: -6.2383, lon: 106.9756, tz: 7 },
  { name: "Surakarta (Solo)", lat: -7.5667, lon: 110.8167, tz: 7 }
].sort((a, b) => a.name.localeCompare(b.name));

const prayersArr = [
  { key: 'Imsak', name: 'Imsak', icon: '⏲️' },
  { key: 'Fajr', name: 'Subuh', icon: '🕌' },
  { key: 'Sunrise', name: 'Terbit', icon: '🌅' },
  { key: 'Dhuha', name: 'Dhuha', icon: '🌤️' },
  { key: 'Dhuhr', name: 'Dzuhur', icon: '☀️' },
  { key: 'Asr', name: 'Ashar', icon: '🌥️' },
  { key: 'Maghrib', name: 'Maghrib', icon: '🌇' },
  { key: 'Isha', name: 'Isya', icon: '🌃' }
];

const IKHTIYAT = 2;

// Navigation Logic
document.querySelectorAll('.nav-tab').forEach(btn => {
    btn.onclick = () => {
        const targetView = btn.getAttribute('data-view');
        document.querySelectorAll('.nav-tab').forEach(b => b.classList.remove('active'));
        document.querySelectorAll('.main-feature-view').forEach(v => v.classList.remove('active'));
        
        btn.classList.add('active');
        document.getElementById(targetView).classList.add('active');
        
        if(targetView === 'qibla-section') {
            document.getElementById('mainArabicTitle').innerText = 'قبلة';
            document.getElementById('mainTitle').innerText = 'Penentu Arah Kiblat';
            initMap();
        } else {
            document.getElementById('mainArabicTitle').innerText = 'أوقات الصلاة';
            document.getElementById('mainTitle').innerText = 'Jadwal Waktu Sholat Pro';
        }
    };
});

function calculateDhuha(sunrise) {
    if (!sunrise) return "00:00:00";
    const parts = sunrise.split(':').map(Number);
    const date = new Date();
    // Use parts[2] (seconds) correctly
    date.setHours(parts[0], parts[1] + 20, parts[2] || 0);
    return date.getHours().toString().padStart(2, '0') + ':' + 
           date.getMinutes().toString().padStart(2, '0') + ':' + 
           date.getSeconds().toString().padStart(2, '0');
}

function getHijri(date) {
  const jd = Math.floor(date.getTime() / 86400000) + 2440588;
  const l = jd - 1948440 + 10632;
  const n = Math.floor((l - 1) / 10631);
  const l_new = l - 10631 * n + 354;
  const j = (Math.floor((10985 - l_new) / 5316)) * (Math.floor((50 * l_new) / 17719)) + (Math.floor(l_new / 5670)) * (Math.floor((43 * l_new) / 15238));
  const l_final = l_new - (Math.floor((30 - j) / 15)) * (Math.floor((17719 * j) / 50)) - (Math.floor(j / 16)) * (Math.floor((15238 * j) / 43)) + 29;
  const m = Math.floor((24 * l_final) / 709);
  const d = l_final - Math.floor((709 * m) / 24);
  const y = 30 * n + j - 30;
  const months = ["Muharram", "Safar", "Rabi'al-Awwal", "Rabi'ath-Thani", "Jumada al-Ula", "Jumada al-Akhira", "Rajab", "Sha'ban", "Ramadan", "Shawwal", "Dhu al-Qi'dah", "Dhu al-Hijjah"];
  return { day: d, month: months[Math.max(0, Math.min(11, m - 1))], year: y };
}

window.onload = async () => {
  const now = new Date();
  populateYears();
  populateRegionSelect();
  document.getElementById('monthSelect').value = now.getMonth() + 1;
  document.getElementById('yearInput').value = now.getFullYear();

  if (navigator.geolocation) {
    navigator.geolocation.getCurrentPosition(pos => {
      userCoords = { lat: pos.coords.latitude, lon: pos.coords.longitude };
      reverseGeocode(userCoords.lat, userCoords.lon);
      updateData();
    }, () => {
      updateData();
    });
  } else {
    updateData();
  }

  setTimeout(() => {
    const loader = document.getElementById('loadingOverlay');
    if (loader) {
      loader.style.opacity = '0';
      setTimeout(() => loader.style.display = 'none', 500);
    }
  }, 1500);

  setInterval(updateLiveClock, 1000);
  updateLiveClock();
};

function populateRegionSelect() {
    const selects = document.querySelectorAll('.regionSelect');
    selects.forEach(select => {
        select.innerHTML = '<option value="" disabled selected>-- Pilih Wilayah --</option>';
        INDONESIA_REGIONS.forEach((region, index) => {
            const opt = document.createElement('option');
            opt.value = index;
            opt.innerText = region.name;
            select.appendChild(opt);
        });

        select.onchange = (e) => {
            const region = INDONESIA_REGIONS[e.target.value];
            if (!region) return;
            
            userCoords = { lat: region.lat, lon: region.lon };
            currentCity = region.name;
            
            // Sync all region selects
            document.querySelectorAll('.regionSelect').forEach(s => s.value = e.target.value);
            
            document.querySelectorAll('.displayLoc').forEach(el => el.innerText = currentCity);
            document.querySelectorAll('.displayCoords').forEach(el => el.innerText = `${userCoords.lat.toFixed(4)}, ${userCoords.lon.toFixed(4)}`);
            
            updateData();
        };
    });
}

function updateLiveClock() {
  const now = new Date();
  const timeStr = now.getHours().toString().padStart(2, '0') + ':' + now.getMinutes().toString().padStart(2, '0') + ':' + now.getSeconds().toString().padStart(2, '0');
  document.querySelectorAll('.liveClock').forEach(el => el.innerText = timeStr);
}

function populateYears() {
  const yearSelect = document.getElementById('yearInput');
  const currentYear = new Date().getFullYear();
  for (let y = currentYear - 5; y <= currentYear + 10; y++) {
    const opt = document.createElement('option');
    opt.value = y; opt.innerText = y;
    yearSelect.appendChild(opt);
  }
}

// changeMonth function removed as buttons are gone

async function reverseGeocode(lat, lon) {
  try {
    const res = await fetch(`https://nominatim.openstreetmap.org/reverse?lat=${lat}&lon=${lon}&format=json`);
    const data = await res.json();
    currentCity = data.address.city || data.address.town || data.address.state || "Lokasi Anda";
    document.querySelectorAll('.displayLoc').forEach(el => el.innerText = currentCity);
    document.querySelectorAll('.displayCoords').forEach(el => el.innerText = `${lat.toFixed(4)}, ${lon.toFixed(4)}`);
    getQiblaBearing(lat, lon);
  } catch (e) { console.error(e); }
}

function switchView(e, view) {
  document.querySelectorAll('.view-content').forEach(v => v.classList.remove('active'));
  document.querySelectorAll('.tab-btn').forEach(b => { if(b.innerText.toLowerCase().includes('harian') || b.innerText.toLowerCase().includes('bulanan')) b.classList.remove('active'); });
  document.getElementById(view + 'View').classList.add('active');
  if (e && e.currentTarget) e.currentTarget.classList.add('active');
}

async function updateData() {
  const month = document.getElementById('monthSelect').value;
  const year = document.getElementById('yearInput').value;

  const cacheKey = `prayer_data_py_v4_${year}_${month}_${userCoords.lat.toFixed(4)}_${userCoords.lon.toFixed(4)}`;
  const cached = localStorage.getItem(cacheKey);

  if (cached) {
    currentData = JSON.parse(cached);
    renderDaily();
    renderMonthly();
    getQiblaBearing(userCoords.lat, userCoords.lon);
    return;
  }

  try {
    // Get timezone from INDONESIA_REGIONS if applicable, else auto
    const selectedRegionIdx = document.querySelector('.regionSelect').value;
    let tz;
    if (selectedRegionIdx !== "") {
        tz = INDONESIA_REGIONS[selectedRegionIdx].tz;
    } else {
        tz = (new Date().getTimezoneOffset() / -60);
    }

    const res = await fetch(`/prayer_times?lat=${userCoords.lat}&lng=${userCoords.lon}&year=${year}&month=${month}&tz=${tz}`);
    const data = await res.json();
    
    currentData = data.map(d => {
        const dateObj = new Date(parseInt(d.year), parseInt(d.month)-1, parseInt(d.day));
        const hj = getHijri(dateObj);
        return {
            ...d,
            date: {
                gregorian: { day: d.day, month: { number: d.month }, year: d.year, date: `${d.day}-${d.month}-${d.year}` },
                hijri: { day: hj.day.toString().padStart(2, '0'), month: { en: hj.month }, year: hj.year.toString() }
            }
        };
    });

    localStorage.setItem(cacheKey, JSON.stringify(currentData));
    renderDaily();
    renderMonthly();
    getQiblaBearing(userCoords.lat, userCoords.lon);
  } catch (e) { console.error("Error fetching prayer times from Python:", e); }
}

function renderDaily() {
  const now = new Date();
  const dayStr = now.getDate().toString().padStart(2, '0');
  const monthStr = (now.getMonth() + 1).toString().padStart(2, '0');
  const yearStr = now.getFullYear().toString();

  const todayData = currentData.find(d => d.day === dayStr && d.month === monthStr && d.year === yearStr) || currentData[0];
  if (!todayData) return;

  document.querySelectorAll('.displayHijri').forEach(el => el.innerText = `${todayData.date.hijri.day} ${todayData.date.hijri.month.en} ${todayData.date.hijri.year} H`);
  document.querySelectorAll('.displayMasehi').forEach(el => el.innerText = todayData.date.gregorian.date);

  const list = document.getElementById('dailyList');
  if(!list) return;
  list.innerHTML = '';
  prayersArr.forEach(p => {
    let time = (p.key === 'Dhuha') ? calculateDhuha(todayData.timings.Sunrise) : todayData.timings[p.key];
    const card = document.createElement('div');
    card.className = 'prayer-card';
    card.innerHTML = `<div class="prayer-info"><span class="p-icon">${p.icon}</span><span class="p-name">${p.name}</span></div><span class="p-time">${time}</span>`;
    list.appendChild(card);
  });
}

function renderMonthly() {
  const body = document.getElementById('monthlyBody');
  if(!body) return;
  body.innerHTML = '';
  const now = new Date();
  const todayDay = now.getDate().toString().padStart(2, '0');
  const todayMonth = (now.getMonth() + 1).toString().padStart(2, '0');
  const calendar = document.getElementById('calendarType').value;

  currentData.forEach(d => {
    const tr = document.createElement('tr');
    if (d.day === todayDay && d.month === todayMonth) tr.className = 'today-row';
    const sunrise = d.timings.Sunrise;
    tr.innerHTML = `
      <td>${(calendar === 'hijri') ? d.date.hijri.day : d.day}</td>
      <td>${d.timings.Imsak}</td>
      <td>${d.timings.Fajr}</td>
      <td>${sunrise}</td>
      <td>${calculateDhuha(sunrise)}</td>
      <td>${d.timings.Dhuhr}</td>
      <td>${d.timings.Asr}</td>
      <td>${d.timings.Maghrib}</td>
      <td>${d.timings.Isha}</td>
    `;
    body.appendChild(tr);
  });
}

// Search Logic
let searchTimer;
document.querySelectorAll('.cityInput').forEach(input => {
    input.addEventListener('input', (e) => {
        clearTimeout(searchTimer);
        const query = e.target.value;
        if (query.length < 3) return;
        searchTimer = setTimeout(() => searchCities(query, e.target.nextElementSibling), 500);
    });

    // Handle Enter key
    input.addEventListener('keydown', (e) => {
        if (e.key === 'Enter') {
            const sugg = e.target.nextElementSibling;
            const first = sugg.querySelector('.suggestion-item');
            if (first) first.click();
        }
    });
});

async function searchCities(query, sugg) {
  const res = await fetch(`https://nominatim.openstreetmap.org/search?q=${query}&format=json&limit=5`);
  const data = await res.json();
  sugg.innerHTML = '';
  sugg.style.display = 'block';
  data.forEach(item => {
    const div = document.createElement('div');
    div.className = 'suggestion-item';
    div.innerText = item.display_name;
    div.onclick = () => {
      userCoords = { lat: parseFloat(item.lat), lon: parseFloat(item.lon) };
      currentCity = item.display_name.split(',')[0];
      document.querySelectorAll('.displayLoc').forEach(el => el.innerText = currentCity);
      document.querySelectorAll('.displayCoords').forEach(el => el.innerText = `${userCoords.lat.toFixed(4)}, ${userCoords.lon.toFixed(4)}`);
      document.querySelectorAll('.regionSelect').forEach(s => s.value = ""); // Reset Indonesia regions dropdown
      sugg.style.display = 'none';
      updateData();
    };
    sugg.appendChild(div);
  });
}

function getLocation() {
  if (navigator.geolocation) {
    navigator.geolocation.getCurrentPosition(pos => {
      userCoords = { lat: pos.coords.latitude, lon: pos.coords.longitude };
      reverseGeocode(userCoords.lat, userCoords.lon);
      document.querySelectorAll('.regionSelect').forEach(s => s.value = "");
      updateData();
    });
  }
}

// QIBLA LOGIC
async function getQiblaBearing(lat, lng) {
    try {
        const response = await fetch(`/calculate?lat=${lat}&lng=${lng}`);
        const data = await response.json();
        qiblaBearing = data.qibla_bearing;
        const el = document.getElementById('qiblaValue');
        if(el) el.innerText = qiblaBearing.toFixed(2) + '°';
        updateCompass();
        if(map) updateMap();
    } catch (error) { console.error('Error fetching Qibla:', error); }
}

function updateCompass() {
    const pointer = document.getElementById('qiblaPointer');
    if (pointer) pointer.style.transform = `translate(-50%, -100%) rotate(${qiblaBearing}deg)`;
}

function initMap() {
    if (map) return;
    const el = document.getElementById('map');
    if(!el) return;
    map = L.map('map').setView([userCoords.lat, userCoords.lon], 3);
    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png').addTo(map);
    updateMap();
}

function updateMap() {
    if (!map) return;
    if (marker) map.removeLayer(marker);
    if (polyline) map.removeLayer(polyline);

    marker = L.marker([userCoords.lat, userCoords.lon]).addTo(map).bindPopup(currentCity).openPopup();
    const kaaba = [21.422487, 39.826206];
    polyline = L.polyline([[userCoords.lat, userCoords.lon], kaaba], { color: '#C9A84C', weight: 3, dashArray: '10, 10' }).addTo(map);
    map.flyTo([userCoords.lat, userCoords.lon], 13);
}

const btnCompass = document.getElementById('btnCompassTab');
if(btnCompass) btnCompass.onclick = (e) => {
    document.querySelectorAll('.qibla-view-tab').forEach(t => t.classList.remove('active'));
    document.getElementById('compassView').classList.add('active');
    document.querySelectorAll('#btnCompassTab, #btnMapTab').forEach(b => b.classList.remove('active'));
    e.target.classList.add('active');
};
const btnMap = document.getElementById('btnMapTab');
if(btnMap) btnMap.onclick = (e) => {
    document.querySelectorAll('.qibla-view-tab').forEach(t => t.classList.remove('active'));
    document.getElementById('qiblaMapView').classList.add('active');
    document.querySelectorAll('#btnCompassTab, #btnMapTab').forEach(b => b.classList.remove('active'));
    e.target.classList.add('active');
    setTimeout(() => { if(map) map.invalidateSize(); }, 100);
};

// EXPORTS
function sanitizeFilename(name) { return name.replace(/[^a-z0-9]/gi, '_').toLowerCase(); }
function exportToPDF() {
    const { jsPDF } = window.jspdf;
    const doc = new jsPDF('landscape');
    const monthName = document.getElementById('monthSelect').options[document.getElementById('monthSelect').selectedIndex].text;
    doc.text(`Jadwal Sholat - ${currentCity} (${monthName})`, 14, 20);
    const rows = currentData.map(d => [d.day, d.timings.Imsak, d.timings.Fajr, d.timings.Sunrise, calculateDhuha(d.timings.Sunrise), d.timings.Dhuhr, d.timings.Asr, d.timings.Maghrib, d.timings.Isha]);
    doc.autoTable({ head: [['Tgl', 'Imsak', 'Subuh', 'Terbit', 'Dhuha', 'Dzuhur', 'Ashar', 'Maghrib', 'Isya']], body: rows, startY: 30, theme: 'grid', headStyles: { fillColor: [201, 168, 76] } });
    doc.save(`Jadwal_${sanitizeFilename(currentCity)}.pdf`);
}
function exportToExcel() {
    const header = ["Tgl", "Imsak", "Subuh", "Terbit", "Dhuha", "Dzuhur", "Ashar", "Maghrib", "Isya"];
    const rows = currentData.map(d => [d.day, d.timings.Imsak, d.timings.Fajr, d.timings.Sunrise, calculateDhuha(d.timings.Sunrise), d.timings.Dhuhr, d.timings.Asr, d.timings.Maghrib, d.timings.Isha]);
    const ws = XLSX.utils.aoa_to_sheet([header, ...rows]);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, "Jadwal");
    XLSX.writeFile(wb, `Jadwal_${sanitizeFilename(currentCity)}.xlsx`);
}
function exportToTXT() {
    let content = `JADWAL SHOLAT - ${currentCity.toUpperCase()}\n`;
    currentData.forEach(d => { content += `${d.day} | ${d.timings.Imsak} | ${d.timings.Fajr} | ${d.timings.Dhuhr} | ${d.timings.Asr} | ${d.timings.Maghrib} | ${d.timings.Isha}\n`; });
    const blob = new Blob([content], { type: 'text/plain' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = `Jadwal_${sanitizeFilename(currentCity)}.txt`;
    a.click();
}
function exportDailyPDF() {
    const d = currentData.find(x => x.day === new Date().getDate().toString().padStart(2, '0')) || currentData[0];
    const { jsPDF } = window.jspdf;
    const doc = new jsPDF();
    doc.text(`Jadwal Harian - ${currentCity}`, 14, 20);
    doc.text(`Tanggal: ${d.day}-${d.month}-${d.year}`, 14, 30);
    const rows = prayersArr.map(p => [p.name, (p.key === 'Dhuha') ? calculateDhuha(d.timings.Sunrise) : d.timings[p.key]]);
    doc.autoTable({ head: [['Sholat', 'Waktu']], body: rows, startY: 40 });
    doc.save(`Harian_${d.day}-${d.month}-${d.year}.pdf`);
}
function exportDailyExcel() {
    const d = currentData.find(x => x.day === new Date().getDate().toString().padStart(2, '0')) || currentData[0];
    const rows = prayersArr.map(p => [p.name, (p.key === 'Dhuha') ? calculateDhuha(d.timings.Sunrise) : d.timings[p.key]]);
    const ws = XLSX.utils.aoa_to_sheet([["Sholat", "Waktu"], ...rows]);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, "Harian");
    XLSX.writeFile(wb, `Harian_${d.day}-${d.month}-${d.year}.xlsx`);
}
function exportDailyTXT() {
    const d = currentData.find(x => x.day === new Date().getDate().toString().padStart(2, '0')) || currentData[0];
    let content = `JADWAL HARIAN - ${currentCity}\nTanggal: ${d.day}-${d.month}-${d.year}\n`;
    prayersArr.forEach(p => { content += `${p.name}: ${(p.key === 'Dhuha') ? calculateDhuha(d.timings.Sunrise) : d.timings[p.key]}\n`; });
    const blob = new Blob([content], { type: 'text/plain' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = `Harian_${d.day}-${d.month}-${d.year}.txt`;
    a.click();
}
