const modal = document.getElementById("units")
const unitsBtn = document.querySelector(".unitsBtn")
const closeModal = document.getElementById("closeModal")
let isModalShown = false
unitsBtn.addEventListener("click", (e) => {
    e.preventDefault()
    if (!isModalShown) {
        modal.show()
    } else {
        modal.close()
    }
    isModalShown = !isModalShown
})