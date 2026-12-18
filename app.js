
const search = document.getElementById("search");
const entries = document.querySelectorAll("article");
const resultCount = document.getElementById("result-count");

search.addEventListener("input", function () {

    const query = search.value.toLowerCase();
    let count = 0;

    entries.forEach(function (entry) {

        const text = entry.textContent.toLowerCase();

        if (text.includes(query)) {
            entry.style.display = "";
            count++;
        } else {
            entry.style.display = "none";
        }

    });

    resultCount.textContent = count + " entries found";

});
