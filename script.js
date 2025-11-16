// ===============================
// Initialize the map
// ===============================
var map = L.map('map').setView([12.9716, 77.5946], 12);

// Add OpenStreetMap tiles
L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
    maxZoom: 19,
}).addTo(map);


// ===============================
// 1. EV CHARGING STATION FINDER
// ===============================
document.getElementById("evButton").addEventListener("click", () => {
    if (!navigator.geolocation) {
        alert("Geolocation not supported.");
        return;
    }

    navigator.geolocation.getCurrentPosition(success, error);
});

function success(position) {
    const lat = position.coords.latitude;
    const lon = position.coords.longitude;

    // ⚠ REPLACE WITH YOUR API KEY
    const apiKey = "766ab172-c8ee-4343-9f32-12da51128140";

    fetch(`https://api.openchargemap.io/v3/poi/?output=json&latitude=${lat}&longitude=${lon}&distance=10&maxresults=20&key=${apiKey}`)
        .then(res => res.json())
        .then(data => showEVStations(data))
        .catch(err => console.error(err));
}

function error() {
    alert("Unable to retrieve your location");
}

function showEVStations(stations) {
    stations.forEach(station => {
        const lat = station.AddressInfo.Latitude;
        const lon = station.AddressInfo.Longitude;
        const title = station.AddressInfo.Title;

        L.marker([lat, lon])
            .addTo(map)
            .bindPopup(`<b>${title}</b><br>⚡ EV Charging Station`);
    });

    alert("EV Charging Stations added to the map!");
}



// ===============================
// 2. Custom Icons
// ===============================
var startIcon = L.icon({
    iconUrl: 'path/to/start-icon.png', // Replace
    iconSize: [25, 41],
    iconAnchor: [12, 41],
});

var endIcon = L.icon({
    iconUrl: 'path/to/end-icon.png', // Replace
    iconSize: [25, 41],
    iconAnchor: [12, 41],
});


// ===============================
// 3. Routing Control
// ===============================
var routingControl;

document.getElementById('routeForm').addEventListener('submit', function (e) {
    e.preventDefault();

    const start = document.getElementById('startDestination').value;
    const end = document.getElementById('endDestination').value;

    if (routingControl) {
        map.removeControl(routingControl);
    }

    Promise.all([getCoordinates(start), getCoordinates(end)]).then(([startCoords, endCoords]) => {
        if (startCoords && endCoords) {

            const startMarker = L.marker([startCoords.lat, startCoords.lng], { icon: startIcon }).addTo(map);
            const endMarker = L.marker([endCoords.lat, endCoords.lng], { icon: endIcon }).addTo(map);

            startMarker.bindPopup('Start: ' + start).openPopup();
            endMarker.bindPopup('End: ' + end).openPopup();


            routingControl = L.Routing.control({
                waypoints: [
                    L.latLng(startCoords.lat, startCoords.lng),
                    L.latLng(endCoords.lat, endCoords.lng),
                ],
                routeWhileDragging: true,
                showAlternatives: true,
                createMarker: () => null,
                lineOptions: {
                    styles: [{ color: 'blue', weight: 5 }]
                },
                altLineOptions: {
                    styles: [
                        { color: 'green', weight: 4, dashArray: '5,10' },
                        { color: 'orange', weight: 4, dashArray: '5,10' }
                    ]
                }
            }).addTo(map);


            routingControl.on('routesfound', function (e) {
                var distance = e.routes[0].summary.totalDistance / 1000;
                var totalCost = calculateTotalCost(distance);

                document.getElementById('distance').innerText = distance.toFixed(2) + ' km';
                document.getElementById('totalCost').innerText = '₹' + totalCost.toFixed(2);
            });

        } else {
            alert('Unable to find one or both locations.');
        }
    });
});


// ===============================
// 4. Geocoding (Nominatim)
// ===============================
function getCoordinates(address) {
    return new Promise((resolve) => {
        fetch(`https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(address)}`)
            .then(res => res.json())
            .then(data => {
                if (data.length > 0) {
                    resolve({ lat: data[0].lat, lng: data[0].lon });
                } else {
                    resolve(null);
                }
            });
    });
}


// ===============================
// 5. Cost Calculation
// ===============================
function calculateTotalCost(distance) {
    const costPerKm = 10;
    return distance * costPerKm;
}


// ===============================
// 6. Weather Popup
// ===============================
const weatherKey = '00f9200b705b883cbcc8420f8d8ab749';
const weatherCity = 'Mumbai';

async function fetchWeather() {
    try {
        const response = await fetch(
            `https://api.openweathermap.org/data/2.5/weather?q=${weatherCity}&appid=${weatherKey}&units=metric`
        );
        const data = await response.json();

        document.getElementById('temp').innerHTML = `${Math.round(data.main.temp)}&deg;`;
        document.getElementById('feelsLike').innerHTML = `Feels Like: ${Math.round(data.main.feels_like)}&deg;`;
        document.getElementById('description').innerText = data.weather[0].description;
        document.getElementById('humidity').innerText = data.main.humidity;
        document.getElementById('wind').innerText = (data.wind.speed * 3.6).toFixed(1);

        document.getElementById('cityHeader').innerText = `Weather in ${weatherCity}`;
        document.getElementById('weatherPopup').style.display = 'block';

    } catch (err) {
        console.error(err);
    }
}

document.addEventListener('DOMContentLoaded', () => {
    fetchWeather();
    setInterval(fetchWeather, 600000);
});


// ===============================
// 7. Sidebar Toggle
// ===============================
document.querySelector('.open-btn').addEventListener('click', () => {
    document.getElementById('side_nav').classList.toggle('active');
});

document.querySelector('.close-btn').addEventListener('click', () => {
    document.getElementById('side_nav').classList.remove('active');
});


// ===============================
// 8. Route Legend
// ===============================
var legend = L.control({ position: "bottomright" });

legend.onAdd = function () {
    var div = L.DomUtil.create("div", "legend");
    div.innerHTML = `
        <h4>Route Legend</h4>
        <div><span style="background:blue; width:20px; height:4px; display:inline-block;"></span> Main Route</div>
        <div><span style="background:green; width:20px; height:4px; display:inline-block;"></span> Alternative Route 1</div>
        <div><span style="background:orange; width:20px; height:4px; display:inline-block;"></span> Alternative Route 2</div>
    `;
    return div;
};

legend.addTo(map);
