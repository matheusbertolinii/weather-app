"use strict";
const unitsModal = document.getElementById("units")
const unitsBtn = document.getElementById("unitsBtn")

// Modal
unitsBtn.addEventListener("click", (e) => {
    e.preventDefault()
    if (unitsModal.open) {
        unitsModal.close()
    } else {
        unitsModal.show()
    }
})
document.addEventListener("click", (e) => {
    if (
        unitsModal.open &&
        !unitsModal.contains(e.target) &&
        !unitsBtn.contains(e.target)
    ) {
        unitsModal.close();
    }
});

//Add weather icons
const weatherGroups = {
    "icon-sunny": [0],
    "icon-drizzle": [51, 53, 55],
    "icon-fog": [45],
    "icon-overcast": [3],
    "icon-rain": [61, 63, 65],
    "icon-snow": [71, 73, 75],
    "icon-storm": [95],
    "icon-partly-cloudy": [2]
}
const weatherIcons = Object.fromEntries(
    Object.entries(weatherGroups).flatMap(([icon, codes]) => codes.map(code => [code, `assets/images/${icon}.webp`]))
);

// Search city
const searchBar = document.getElementById("search-bar")

async function searchCity(city) {
    const res = await fetch(`https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(city)}&count=5`)

    const data = await res.json()
    // console.log(data)
    return data.results || []
}

//Dropdown cities
const dropdown = document.getElementById("dropdown")
function renderCities(cities, number) {
    if (cities.length < 2) {
        dropdown.textContent = ""
        const item = document.createElement("div")
        item.classList.add("dropdown-city")
        item.textContent = `City not found`
        dropdown.append(item)
        return
    }
    dropdown.textContent = ""
    cities.forEach(city => {
        const item = document.createElement("div")

        item.classList.add("dropdown-city")
        item.textContent = `${city.name}, ${city.admin1}, ${city.country}`

        item.dataset.lon = city.longitude
        item.dataset.lat = city.latitude
        item.dataset.city = city.name
        item.dataset.admin1 = city.admin1
        item.dataset.country = city.country

        dropdown.append(item)
    });
}

searchBar.addEventListener("input", async () => {
    const city = searchBar.value.trim()
    const cities = await searchCity(city)
    renderCities(cities)
})

const cityData = {
    name: "",
    country: "",
    lat: "",
    lon: ""
}

//select place
async function selectPlace(e) {
    const item = e.target
    console.log(e.target)
    if (!item) return
    dropdown.textContent = ""
    searchBar.value = `${item.dataset.city}, ${item.dataset.admin1}, ${item.dataset.country}`
    let weather = await getWeather(item.dataset.lat, item.dataset.lon)
    cityData.lat = item.dataset.lat
    cityData.lon = item.dataset.lon
    cityData.name = item.dataset.city
    cityData.country = item.dataset.country
    updateData(weather, item.dataset.city, item.dataset.country)
}

dropdown.addEventListener("click", (e) => selectPlace(e))

// API
async function getWeather(latitude, longitude) {
    const weatherParams = new URLSearchParams({
        latitude: latitude || -27.592268,
        longitude: longitude || -48.531403,
        hourly: "temperature_2m,weather_code",
        daily: "temperature_2m_max,temperature_2m_min,weather_code",
        current: "temperature_2m,precipitation,wind_speed_10m,relative_humidity_2m,apparent_temperature,weather_code"
    })
    const res = await fetch(`https://api.open-meteo.com/v1/forecast?${weatherParams}&${unitsParam}&forecast_days=9&timezone=auto`)

    const data = await res.json()
    console.log(data)
    return data || {}
}

//Render data
const tempToday = document.querySelector(".weather-temperature--temp span").firstChild
const dayToday = document.querySelector(".weather-day")
const weatherCity = document.querySelector(".weather-city")

const [feelTemp, humi, wind, prec] = document.querySelectorAll("span[weather-data]")
const currentIcon = document.querySelector("#current-icon")

function updateData(weather, city, country) {
    weatherCity.textContent = `${city}, ${country}`
    tempToday.textContent = `${weather.current.temperature_2m} ${weather.current_units.temperature_2m}`
    feelTemp.textContent = `${weather.current.apparent_temperature} ${weather.current_units.temperature_2m}`
    humi.textContent = `${weather.current.relative_humidity_2m} ${weather.current_units.relative_humidity_2m}`
    wind.textContent = `${weather.current.wind_speed_10m} ${weather.current_units.wind_speed_10m}`
    prec.textContent = `${weather.current.precipitation} ${weather.current_units.precipitation}`
    currentIcon.src = weatherIcons[weather.current.weather_code] || "assets/images/icon-sunny.webp"
    renderDailyForecast(weather)
    renderHourlyForecast(weather, startIndex)
}

//Change units
const unitsParam = new URLSearchParams({
    temperature_unit: "celsius",
    wind_speed_unit: "kmh",
    precipitation_unit: "mm"
});

const form = document.getElementById("unit-form")
const btnSwitch = document.getElementById("btn-switch")

const unitInputImp = document.querySelectorAll("input[data-system='imperial']")
const unitInputMet = document.querySelectorAll("input[data-system='metric']");

btnSwitch.addEventListener("click", async (e) => {
    e.preventDefault()
    if (btnSwitch.textContent === "Switch to Imperial") {
        btnSwitch.textContent = "Switch to Metric"
        unitsParam.set("temperature_unit", "fahrenheit");
        unitsParam.set("wind_speed_unit", "mph");
        unitsParam.set("precipitation_unit", "inch");
    } else {
        btnSwitch.textContent = "Switch to Imperial"
        unitsParam.set("temperature_unit", "celsius");
        unitsParam.set("wind_speed_unit", "kmh");
        unitsParam.set("precipitation_unit", "mm");
    }
    const weather = await getWeather(cityData.lat, cityData.lon)
    updateData(weather, cityData.name, cityData.country)
});

//render daily
const dailyForecast = document.querySelector(".daily-forecast")

function renderDailyForecast(weather) {
    dailyForecast.innerHTML = "<h3 class='daily-h3'>7-Day Forecast</h3>"
    for (let i = 0; i < 7; ++i) {
        const article = document.createElement("article")
        article.classList.add("daily-card")

        const dayP = document.createElement("p")
        dayP.textContent = new Date(weather.daily.time[i + 2]).toLocaleDateString("en-US", {
            weekday: "short"
        })
        article.appendChild(dayP)

        const dailyIcon = document.createElement("img")
        dailyIcon.src = weatherIcons[weather.daily.weather_code[i]] || "assets/images/icon-sunny.webp"
        article.appendChild(dailyIcon)

        const div = document.createElement("div")

        const maxP = document.createElement("p")
        maxP.textContent = `${weather.daily.temperature_2m_max[i]} ${weather.current_units.temperature_2m}`

        const minP = document.createElement("p")
        minP.textContent = `${weather.daily.temperature_2m_min[i]} ${weather.current_units.temperature_2m}`

        div.appendChild(maxP)
        div.appendChild(minP)

        article.appendChild(div)
        dailyForecast.appendChild(article)
    }
}

//render hourly forecast
// const hourlyForecast = document.querySelector(".hourly-forecast")
const divTeste = document.getElementById("divteste")

const selectHourly = document.getElementById("days")
selectHourly.options[new Date().getDay() - 1].selected = true

const selectedDay = selectHourly.options[selectHourly.selectedIndex].value
const startIndex = selectedDay * 24 + 15

function renderHourlyForecast(weather, startIndex) {
    divTeste.innerHTML = ""
    for (let i = startIndex; i < startIndex + 9; ++i) {
        const divCard = document.createElement("div")
        divCard.classList.add("hourly-card")
        const divContent = document.createElement("div")
        divContent.classList.add("hourly-content")
        divCard.appendChild(divContent)

        const img = document.createElement("img")
        img.src = weatherIcons[weather.hourly.weather_code[i]] || "assets/images/icon-sunny.webp"
        divContent.appendChild(img)

        const hourP = document.createElement("p")
        hourP.textContent = new Date(weather.hourly.time[i]).toLocaleTimeString("en-US", {
            hour: "numeric",
            hour12: true
        })
        divContent.appendChild(hourP)

        const tempP = document.createElement("p")
        tempP.textContent = `${weather.hourly.temperature_2m[i]} ${weather.current_units.temperature_2m}`
        divCard.appendChild(tempP)


        divTeste.appendChild(divCard)
    }
}

selectHourly.addEventListener("change", async () => {
    const selectedDay = selectHourly.options[selectHourly.selectedIndex].value
    const startIndex = selectedDay * 24 + 15
    const weather = await getWeather(cityData.lat, cityData.lon)
    renderHourlyForecast(weather, startIndex)
})


form.addEventListener("change", async (e) => {
    const input = e.target
    if (!input.matches("input[data-system]")) return
    switch (input.name) {
        case "unit-temperature":
            unitsParam.set("temperature_unit", unitsParam.get("temperature_unit") === "fahrenheit" ? "celsius" : "fahrenheit");
            break;
        case "unit-wind":
            unitsParam.set("wind_speed_unit", unitsParam.get("wind_speed_unit") === "mph" ? "kmh" : "mph");
            break;
        case "unit-precipitation":
            unitsParam.set("precipitation_unit", unitsParam.get("precipitation_unit") === "inch" ? "mm" : "inch");
            break;
    }
    const weather = await getWeather(cityData.lat, cityData.lon)
    updateData(weather, cityData.name, cityData.country)
});

//initialize
(async () => {
    const defaultWeather = await getWeather()
    const defaultCity = ["Florianópolis", "Brazil"]
    const date = new Date()
    dayToday.textContent = date.toLocaleDateString("en-US", {
        weekday: "long",
        month: "short",
        day: "numeric",
        year: "numeric"
    })
    cityData.name = defaultCity[0]
    cityData.country = defaultCity[1]
    updateData(defaultWeather, defaultCity[0], defaultCity[1])
})()


