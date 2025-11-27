const apiKey = "c11f97cc5344ea1d1f2806f26f11fd9f";
const searchBtn = document.getElementById("search-btn");
const cityInput = document.getElementById("city-input");
const weatherBackground = document.getElementById("weather-background");
const sunMoon = document.getElementById("sun-moon");

// Search button
searchBtn.addEventListener("click", () => {
    const city = cityInput.value.trim();
    if (!city) return alert("Please enter a city name");
    getWeather(city);
});

// Fetch weather
async function getWeather(city) {
    const weatherInfo = document.getElementById("weather-info");
    const errorMsg = document.getElementById("error-msg");
    const forecastDiv = document.getElementById("forecast");
    weatherInfo.style.display = "none";
    errorMsg.textContent = "";
    forecastDiv.innerHTML = "";
    clearBackground();
    cancelSunMoonAnimation();

    try {
        const resCurrent = await fetch(`https://api.openweathermap.org/data/2.5/weather?q=${city}&units=metric&appid=${apiKey}`);
        if (!resCurrent.ok) throw new Error("City not found");
        const data = await resCurrent.json();

        const { name, sys, main, weather, wind, dt, timezone } = data;

        document.getElementById("city-name").textContent = `${name}, ${sys.country}`;
        document.getElementById("description").textContent = weather[0].description;
        document.getElementById("temp").textContent = Math.round(main.temp);
        document.getElementById("humidity").textContent = main.humidity;
        document.getElementById("wind").textContent = wind.speed;
        document.getElementById("weather-icon").src = `https://openweathermap.org/img/wn/${weather[0].icon}@2x.png`;

        weatherInfo.style.display = "block";

        setBackground(weather[0].main);
        animateSunMoon(dt, timezone); // arc movement

        // 5-day forecast
        const resForecast = await fetch(`https://api.openweathermap.org/data/2.5/forecast?q=${city}&units=metric&appid=${apiKey}`);
        const forecastData = await resForecast.json();
        const dailyForecast = forecastData.list.filter(item => item.dt_txt.includes("12:00:00")).slice(0, 5);

        dailyForecast.forEach(day => {
            const date = new Date(day.dt_txt);
            const dayName = date.toLocaleDateString('en-US', { weekday: 'short' });

            const div = document.createElement("div");
            div.classList.add("forecast-day");
            div.innerHTML = `
                <p>${dayName}</p>
                <img src="https://openweathermap.org/img/wn/${day.weather[0].icon}@2x.png" alt="icon">
                <p>${Math.round(day.main.temp)}°C</p>
            `;
            forecastDiv.appendChild(div);
        });

    } catch (error) {
        errorMsg.textContent = "City not found. Please try again.";
    }
}

// Background effects
function setBackground(condition) {
    if (condition === "Rain") {
        for (let i = 0; i < 100; i++) {
            const drop = document.createElement("div");
            drop.classList.add("rain-drop");
            drop.style.left = Math.random() * window.innerWidth + "px";
            drop.style.animationDuration = (0.5 + Math.random()) + "s";
            drop.style.opacity = Math.random();
            weatherBackground.appendChild(drop);
        }
    } else if (condition === "Clear") {
        weatherBackground.style.background = "radial-gradient(circle at center, #fefcea, #f1da36)";
    } else if (condition === "Clouds") {
        weatherBackground.style.background = "linear-gradient(to bottom, #bdc3c7, #2c3e50)";
    } else if (condition === "Snow") {
        weatherBackground.style.background = "linear-gradient(to bottom, #e0f7fa, #80deea)";
    } else {
        weatherBackground.style.background = "linear-gradient(to right, #6dd5fa, #2980b9)";
    }
}

// Sun/Moon arc animation
let sunMoonAnim;

function animateSunMoon(dt, timezone) {
    const localHour = new Date((dt + timezone) * 1000).getUTCHours();

    // Set initial sun or moon color
    sunMoon.style.background = (localHour >= 6 && localHour <= 18) ? "yellow" : "white";
    sunMoon.style.width = "80px";
    sunMoon.style.height = "80px";

    const containerWidth = window.innerWidth;
    const radius = 150; // arc radius
    let start = performance.now();

    sunMoonAnim = requestAnimationFrame(function move(timestamp) {
        let progress = ((timestamp - start) / 10000) % 1; // full cycle every 10s
        let angle = progress * Math.PI; // 0 to 180 degrees for arc

        // x moves from left to right
        let x = progress * (containerWidth - 80);
        // y moves in arc
        let y = radius - Math.sin(angle) * radius;

        sunMoon.style.left = `${x}px`;
        sunMoon.style.top = `${y}px`;

        sunMoonAnim = requestAnimationFrame(move);
    });
}

// Stop animation when searching new city
function cancelSunMoonAnimation() {
    cancelAnimationFrame(sunMoonAnim);
}

// Clear background
function clearBackground() {
    weatherBackground.innerHTML = "";
    weatherBackground.style.background = "";
}
