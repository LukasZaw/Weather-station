function populateTable(data, tableId) {
  const tableBody = document.querySelector(`#${tableId} tbody`);
  tableBody.innerHTML = "";

  data.forEach((row) => {
    const tr = document.createElement("tr");
    tr.innerHTML = `
        <td>${row.id}</td>
        <td>${row.temperature}</td>
        <td>${row.humidity}</td>
        <td>${row.pressure}</td>
        <td>${new Date(row.timestamp).toLocaleString("pl-PL")}</td>
      `;
    tableBody.appendChild(tr);
  });
}

function fetchData(endpoint, tableId) {
  fetch(endpoint)
    .then((response) => {
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      return response.json();
    })
    .then((data) => populateTable(data, tableId))
    .catch((error) => console.error("Error fetching data:", error));
}
const timestamp = new Date();
console.log(timestamp.toISOString()); // Zwróci czas w UTC

console.log(timestamp);
document.addEventListener("DOMContentLoaded", () => {
  const page = document.body.dataset.page;
  if (page === "latest") {
    fetchData("/data/latest", "latest-table");
  } else if (page === "all") {
    fetchData("/data/all", "all-table");
  }
});
