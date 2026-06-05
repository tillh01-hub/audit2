let saved;

document.addEventListener("DOMContentLoaded", () => {

  saved = JSON.parse(localStorage.getItem("haccp_audit"));

  if (!saved) {
    document.getElementById("summary").innerHTML =
      "<p>No audit found</p>";
    return;
  }

  renderReview();
});

function renderReview() {

  const summary = document.getElementById("summary");

  const responses = saved.audit.responses;

  let total = Object.keys(responses).length;
  let complete = 0;

  let car = { Minor: 0, Major: 0, Critical: 0 };

  Object.values(responses).forEach(r => {

    if (r.status) complete++;

    if (r.car) car[r.car] = (car[r.car] || 0) + 1;
  });

  let percent = total ? Math.round((complete / total) * 100) : 0;

  summary.innerHTML = `
    <div class="card">
      <h2>Completion</h2>
      <p>${complete} / ${total} (${percent}%)</p>
    </div>

    <div class="card">
      <h2>CAR Breakdown</h2>
      <p>Minor: ${car.Minor || 0}</p>
      <p>Major: ${car.Major || 0}</p>
      <p>Critical: ${car.Critical || 0}</p>
    </div>
  `;
}