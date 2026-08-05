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

// Change Units
function getUnitSelected(groupName) {
    return document.querySelector(
        `input[name="${groupName}"]:checked`
    ).value
}

// Search city
const searchBar = document.getElementById("search-bar")

async function searchCity(city) {

    const res = await fetch(`https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(city)}&count=5`)

    const data = await res.json()
    // console.log(data.results)
    return data.results || []
}

// evento para dropdown spawnar aqui embaixo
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
        item.textContent = `${city.name}, ${city.country}`

        item.dataset.lon = city.longitude
        item.dataset.lat = city.latitude

        dropdown.append(item)
    });
}
searchBar.addEventListener("input", async () => {
    const city = searchBar.value.trim()
    const cities = await searchCity(city)
    renderCities(cities)
})

dropdown.addEventListener("click", async (e) => {
    const item = e.target
    if (!item) return
    dropdown.textContent = ""
    let object = await getWeather(item.dataset.lat, item.dataset.lon)
    updateData(object)
})
const searchBtn = document.getElementById("search-btn")



// API
async function getWeather(latitude, longitude) {
    const weatherParams = new URLSearchParams({
        latitude,
        longitude,
        hourly: "temperature_2m",
        current: "temperature_2m"
    })
    const res = await fetch(`https://api.open-meteo.com/v1/forecast?${weatherParams}`)

    const data = await res.json()
    console.log(data)
    return data || {}
}

const tempToday = document.querySelector(".weather-temperature--temp h2").lastChild

function updateData(data) {
    tempToday.textContent = data.current.temperature_2m
}
