const unitsModal = document.getElementById("units")
const daysModal = document.getElementById("days")
const unitsBtn = document.getElementById("unitsBtn")
const openDay = document.getElementById("dayBtn")

let isUnitModalShown = false
let isDaysModalShown = false

unitsBtn.addEventListener("click", (e) => {
    e.preventDefault()
    if (!isUnitModalShown) {
        unitsModal.show()
    } else {
        unitsModal.close()
    }
    isUnitModalShown = !isUnitModalShown
})

openDay.addEventListener("click", (e) => {
    e.preventDefault()
    if (!isDaysModalShown) {
        daysModal.show()
    } else {
        daysModal.close()
    }
    isDaysModalShown = !isDaysModalShown
})