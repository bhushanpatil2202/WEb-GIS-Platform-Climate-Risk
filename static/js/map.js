
const analysisLegend = document.getElementById("analysisLegend");
const legendTitle = document.getElementById('legendTitle');
const legendBar = document.getElementById('legendBar');
const labelMin = document.getElementById('labelMin');
const labelMax = document.getElementById('labelMax');
// =========================
// 🌍 INITIALIZE MAP
// =========================
var map = L.map('map').setView([21.5, 75.0], 8);

// Base map
L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
    maxZoom: 19
}).addTo(map);


// =========================
// 📦 GLOBAL VARIABLES
// =========================
var currentLayer = null;
var selectedFeature = null;

// Month mapping
var months = {
    "June": "6",
    "July": "7",
    "August": "8",
    "September": "9",
    "October": "10"
};

// Sidebar elements
var yearList = document.getElementById("yearList");
var selectedLayerDiv = document.getElementById("selectedLayer");


// =========================
// 📅 YEAR + MONTH UI
// =========================
for (let year = 2000; year <= 2025; year++) {

    let yearDiv = document.createElement("div");
    yearDiv.className = "year";
    yearDiv.innerHTML = year + " ▼";

    let monthContainer = document.createElement("div");
    monthContainer.className = "months";

    // Toggle months
    yearDiv.onclick = function () {
        document.querySelectorAll(".months").forEach(el => {
            if (el !== monthContainer) el.style.display = "none";
        });

        let isOpen = monthContainer.style.display === "block";
        monthContainer.style.display = isOpen ? "none" : "block";
    };

    // Create months
    for (let m in months) {
        let monthDiv = document.createElement("div");
        monthDiv.className = "month";
        monthDiv.innerText = m;

        monthDiv.onclick = function (e) {
            e.stopPropagation();

            let monthNum = months[m];
            let layerName = `spei:SPEI_D_${year}_${monthNum}`;

            console.log("📡 Loading WMS:", layerName);
// Inside monthDiv.onclick
document.querySelector(".spei-legend").style.display = "block";
document.getElementById("analysisLegend").style.display = "none";
            // Remove old layer
            if (currentLayer) {
                map.removeLayer(currentLayer);
            }

            // Add WMS layer
            currentLayer = L.tileLayer.wms(
                "http://localhost:8080/geoserver/spei/wms",
                {
                    layers: layerName,
                    format: "image/png",
                    transparent: true
                }
            ).addTo(map);

            selectedLayerDiv.innerText = `Showing: ${year} ${m}`;

            // Highlight active
            document.querySelectorAll(".month").forEach(el => el.classList.remove("active"));
            monthDiv.classList.add("active");

            // =========================
            // 📊 FETCH SPEI STATS
            // =========================
            fetch(`/get_stats?year=${year}&month=${monthNum}`)
                .then(res => res.json())
                .then(data => {

                    if (data.error) {
                        document.getElementById("analysisBox").innerHTML = data.error;
                        return;
                    }

                    let html = `
                        <b>📊 SPEI Analysis</b><br>
                        Year: ${data.year} | Month: ${data.month}<br><br>
                        Min: ${Number(data.min).toFixed(2)}<br>
                        Max: ${Number(data.max).toFixed(2)}<br>
                    `;

                    function addRow(label, value, color) {
                        if (value > 0) {
                            html += `<div style="color:${color}; font-weight:500;">
                                        ${label}: ${value}%
                                     </div>`;
                        }
                    }

                    addRow("🔴 Extreme Drought", data["Extreme Drought"], "#8B0000");
                    addRow("🟥 Severe Drought", data["Severe Drought"], "#e74c3c");
                    addRow("🟧 Moderate Drought", data["Moderate Drought"], "#e67e22");
                    addRow("🟨 Near Normal", data["Near Normal"], "#f1c40f");
                    addRow("🟩 Moderately Wet", data["Moderately Wet"], "#2ecc71");
                    addRow("🟦 Very Wet", data["Very Wet"], "#3498db");
                    addRow("🔵 Extremely Wet", data["Extremely Wet"], "#3700ff");

                    document.getElementById("analysisBox").innerHTML = html;
                })
                .catch(err => console.error("❌ Stats error:", err));
        };

        monthContainer.appendChild(monthDiv);
    }

    yearList.appendChild(yearDiv);
    yearList.appendChild(monthContainer);
}


// =========================
// 🔍 YEAR SEARCH
// =========================
document.getElementById("yearSearch").addEventListener("input", function () {

    let input = this.value.toLowerCase().trim();
    let years = document.querySelectorAll(".year");

    years.forEach(yearDiv => {
        let yearText = yearDiv.innerText.toLowerCase();
        let monthContainer = yearDiv.nextElementSibling;

        if (yearText.includes(input)) {
            yearDiv.style.display = "block";
            if (monthContainer) monthContainer.style.display = "none";
        } else {
            yearDiv.style.display = "none";
            if (monthContainer) monthContainer.style.display = "none";
        }
    });
});


// =========================
// 🌍 LOCATION FILTER
// =========================

// Load States
fetch("/get_states")
    .then(res => res.json())
    .then(states => {
        let stateSelect = document.getElementById("stateSelect");

        states.forEach(s => {
            let opt = document.createElement("option");
            opt.value = s;
            opt.text = s;
            stateSelect.appendChild(opt);
        });
    });


// State → District
document.getElementById("stateSelect").onchange = function () {

    let state = this.value;

    document.getElementById("districtSelect").innerHTML = "<option>Select District</option>";
    document.getElementById("tehsilSelect").innerHTML = "<option>Select Tehsil</option>";
    document.getElementById("villageSelect").innerHTML = "<option>Select Village</option>";

    fetch(`/get_districts?state=${state}`)
        .then(res => res.json())
        .then(data => {

            let districtSelect = document.getElementById("districtSelect");

            data.forEach(d => {
                let opt = document.createElement("option");
                opt.value = d;
                opt.text = d;
                districtSelect.appendChild(opt);
            });
        });
};


// District → Tehsil ✅ (FIXED)
document.getElementById("districtSelect").onchange = function () {

    let district = this.value;

    document.getElementById("tehsilSelect").innerHTML = "<option>Select Tehsil</option>";
    document.getElementById("villageSelect").innerHTML = "<option>Select Village</option>";

    fetch(`/get_tehsils?district=${district}`)
        .then(res => res.json())
        .then(data => {

            let tehsilSelect = document.getElementById("tehsilSelect");

            data.forEach(t => {
                let opt = document.createElement("option");
                opt.value = t;
                opt.text = t;
                tehsilSelect.appendChild(opt);
            });
        });
};


// Tehsil → Village
document.getElementById("tehsilSelect").onchange = function () {

    let tehsil = this.value;

    document.getElementById("villageSelect").innerHTML = "<option>Select Village</option>";

    fetch(`/get_villages?tehsil=${tehsil}`)
        .then(res => res.json())
        .then(data => {

            let villageSelect = document.getElementById("villageSelect");

            data.forEach(v => {
                let opt = document.createElement("option");
                opt.value = v;
                opt.text = v;
                villageSelect.appendChild(opt);
            });
        });
};


// Village → Zoom + Highlight
document.getElementById("villageSelect").onchange = function () {

    let village = this.value;

    fetch(`/get_geometry?village=${village}`)
        .then(res => res.json())
        .then(geojson => {

            if (geojson.error) {
                alert(geojson.error);
                return;
            }

            if (selectedFeature) {
                map.removeLayer(selectedFeature);
            }

            selectedFeature = L.geoJSON(geojson, {
                style: {
                    color: "red",
                    weight: 2,
                    fillOpacity: 0.1   // 🔥 transparent fill
                }
            }).addTo(map);

            map.fitBounds(selectedFeature.getBounds());
        });
};

document.getElementById("clearBtn").onclick = function () {

    document.getElementById("stateSelect").selectedIndex = 0;

    document.getElementById("districtSelect").innerHTML = "<option>Select District</option>";
    document.getElementById("tehsilSelect").innerHTML = "<option>Select Tehsil</option>";
    document.getElementById("villageSelect").innerHTML = "<option>Select Village</option>";

    // remove map highlight
    if (selectedFeature) {
        map.removeLayer(selectedFeature);
        selectedFeature = null;
    }
};
// =========================
// 📦 GLOBAL VARIABLES
// =========================
var currentLayer = null;    // Stores the Monthly SPEI layer
var analyticalLayer = null; // Stores the Frequency/Correlation layer
var selectedFeature = null; // Stores the red highlight for villages
// =========================
// 🌐 ANALYTICAL LAYERS LOGIC
// =========================
function setActiveAnalysis(mode) {
    const analysisLegend = document.getElementById('analysisLegend');
    const legendContent = document.getElementById('legend-content');
    const legendTitle = document.getElementById('legendTitle');
    const speiLegend = document.querySelector('.spei-legend');

    // 1. Clear monthly SPEI Layer & Legend
    if (currentLayer) map.removeLayer(currentLayer);
    if (speiLegend) speiLegend.style.display = "none";
    
    // 2. Show Analysis Legend
    analysisLegend.style.display = "block";

    // 3. Inject HTML based on Mode
    if (mode === 'frequency') {
        legendTitle.innerText = "Drought Frequency";
        legendContent.innerHTML = `
            <div class="legend-item"><i class="legend-box" style="background:#FFFF00;"></i> 21–23 Times </div>
            <div class="legend-item"><i class="legend-box" style="background:#FFCC00;"></i> 23–24 Times </div>
            <div class="legend-item"><i class="legend-box" style="background:#FF9900;"></i> 24–26 Times </div>
            <div class="legend-item"><i class="legend-box" style="background:#FF3300;"></i> 26–28 Times </div>
            <div class="legend-item"><i class="legend-box" style="background:#8B0000;"></i> 28–31 Times </div>
        `;
        loadAnalysisLayer("spei:Frequency_map");
    } else {
        legendTitle.innerText = "Correlation SPEI vs NDVI";
        legendContent.innerHTML = `
            <div class="legend-row-container">
                <div class="correlation-gradient"></div>
                <div class="label-column">
                    <div>Strong Negative (-0.62)</div>
                    <div>Low Negative</div>
                    <div>Neutral (0.03)</div>
                    <div>Low Positive</div>
                    <div>Strong Positive (0.71)</div>
                </div>
            </div>
        `;
        loadAnalysisLayer("spei:correlation_map");
    }
}

// Helper to handle the WMS adding/removing
function loadAnalysisLayer(layerName) {
    if (analyticalLayer) map.removeLayer(analyticalLayer);

    analyticalLayer = L.tileLayer.wms("http://localhost:8080/geoserver/spei/wms", {
        layers: layerName,
        format: 'image/png',
        transparent: true,
        version: '1.1.1'
    }).addTo(map);

    if (vectorLayer) vectorLayer.bringToFront();
}
document.getElementById('clearAnalysisBtn').onclick = function() {
    if (analyticalLayer) {
        map.removeLayer(analyticalLayer);
        analyticalLayer = null;
    }
    // Remove active styles
    document.getElementById('btnFreq').classList.remove('active');
    document.getElementById('btnCorr').classList.remove('active');
    
    // 🛑 HIDE LEGEND
    analysisLegend.style.display = "none";
    document.getElementById('modeDescription').innerHTML = "Select a map layer to visualize basin-wide trends.";
};
// =========================
// 🗺️ DISTRICT BOUNDARY LAYER
// =========================
var vectorLayer = L.tileLayer.wms(
    "http://localhost:8080/geoserver/spei/wms",
    {
        layers: "spei:district_boundary",
        format: "image/png",
        transparent: true
    }
).addTo(map);

vectorLayer.bringToFront();
// ✅ Connect the buttons to the function
document.getElementById('btnFreq').onclick = () => setActiveAnalysis('frequency');
document.getElementById('btnCorr').onclick = () => setActiveAnalysis('correlation');