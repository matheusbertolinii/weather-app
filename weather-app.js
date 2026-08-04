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

// const [temp, humi, wind, prec] = document.querySelectorAll(".weather-data")
// wind.textContent = `18 ${getUnitSelected("unit-wind")}`

// Search city
const searchBar = document.getElementById("search-bar")

async function searchCity() {
    const city = searchBar.value

    const res = await fetch(`https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(city)}&count=5`)

    const data = await res.json()

    if (!data.results) {
        // console.log("city not yet found")
        return
    }
    // console.log(data.results)
    let cities = data.results
    return cities
}


searchCity().array.forEach(city => {

});
// Para o menu de cidades listadas
searchBar.addEventListener("input", () => {

})

// API
//não sei ainda o que vai receber de parametros :[
async function getWeather(latitude, longitude) {
    const res = await fetch(`https://api.open-meteo.com/v1/forecast?latitude=${latitude}&longitude=${longitude}`)

    const data = await res.json()
}


