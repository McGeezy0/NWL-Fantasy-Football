"use strict";
// Synthetic data only. Replace via a reviewed data adapter, never with credentials.
const demo = Object.freeze([
  {name:"Example A",wins:8,losses:3,points:1250.5},
  {name:"Example B",wins:7,losses:4,points:1284.2},
  {name:"Example C",wins:6,losses:5,points:1178.9},
  {name:"Example D",wins:6,losses:5,points:1201.3}
]);
const sort = document.getElementById("sort");
const rows = document.getElementById("rows");
function render() {
  const byPoints = sort.value === "points";
  const sorted = [...demo].sort((a,b) => byPoints
    ? b.points-a.points || b.wins-a.wins || a.name.localeCompare(b.name)
    : b.wins-a.wins || b.points-a.points || a.name.localeCompare(b.name));
  const fragment = document.createDocumentFragment();
  sorted.forEach((team,index) => {
    const tr = document.createElement("tr");
    [index+1, team.name, team.wins+"–"+team.losses, team.points.toFixed(1)].forEach(value => {
      const td = document.createElement("td");
      td.textContent = String(value);
      tr.append(td);
    });
    fragment.append(tr);
  });
  rows.replaceChildren(fragment);
}
sort.addEventListener("change",render);
render();
