let audit = {
    meta: {},
    responses: {}
  };
  
  let questions = [];
  let sets = [];
  let currentTab = "fsms";
  
  /* =========================
     INIT
  ========================= */
  
  window.addEventListener("DOMContentLoaded", async () => {
  
    const saved = localStorage.getItem("audit");
    if (saved) audit = JSON.parse(saved);
  
    setupValidation();
    await loadData();
    render();
  });
  
  /* =========================
     SETUP VALIDATION
  ========================= */
  
  function setupValidation() {
  
    const fields = ["auditor", "store", "mod", "datetime"];
  
    fields.forEach(id => {
      document.getElementById(id).addEventListener("input", () => {
  
        const ok = fields.every(f =>
          document.getElementById(f).value.trim() !== ""
        );
  
        document.getElementById("startBtn").disabled = !ok;
      });
    });
  
    document.getElementById("startBtn").onclick = () => {
  
      audit.meta = {
        auditor: document.getElementById("auditor").value,
        store: document.getElementById("store").value,
        mod: document.getElementById("mod").value,
        datetime: document.getElementById("datetime").value
      };
  
      saveAudit();
  
      document.getElementById("setupCard").classList.add("hidden");
      document.getElementById("audit").classList.remove("hidden");
    };
  }
  
  /* =========================
     LOAD DATA (FIXED + FILTER NULLS)
  ========================= */
  
  async function loadData() {
  
    const [fsms, ph, prp, ops, setsRes] = await Promise.all([
      client.from("fsms").select("*"),
      client.from("ph").select("*"),
      client.from("prp").select("*"),
      client.from("ops").select("*"),
      client.from("sets").select("*")
    ]);
  
    const clean = (res, section) => {
      return (res.data || [])
        .filter(q =>
          q &&
          q.id !== null &&
          q.id !== "" &&
          q.question !== null &&
          q.question !== "" &&
          q.followup_bank !== null &&
          q.followup_bank !== ""
        )
        .map(q => ({
          ...q,
          section
        }));
    };
  
    questions = [
      ...clean(fsms, "fsms"),
      ...clean(ph, "ph"),
      ...clean(prp, "prp"),
      ...clean(ops, "ops")
    ];
  
    sets = (setsRes.data || []).filter(s =>
      s &&
      s.set_id &&
      s.followup_question
    );
  }
  
  /* =========================
     TAB SWITCH
  ========================= */
  
  window.setTab = (tab) => {
    currentTab = tab;
    render();
  };
  
  /* =========================
     RENDER QUESTIONS
  ========================= */
  
  function render() {
  
    const el = document.getElementById("questions");
    el.innerHTML = "";
  
    const filtered = questions.filter(q => q.section === currentTab);
  
    if (!filtered.length) {
      el.innerHTML = `<p style="padding:10px;">No questions in this section</p>`;
      return;
    }
  
    filtered.forEach(q => {
  
      const saved = audit.responses[q.id];
  
      const div = document.createElement("div");
      div.className = "question";
  
      div.innerHTML = `
        <h3>${q.question}</h3>
  
        <button class="status-btn compliant ${saved?.status === "compliant" ? "active" : ""}"
          onclick="setStatus('${q.id}','compliant')">Compliant</button>
  
        <button class="status-btn non ${saved?.status === "non-compliant" ? "active" : ""}"
          onclick="setStatus('${q.id}','non-compliant')">Non-Compliant</button>
  
        <button class="status-btn na ${saved?.status === "na" ? "active" : ""}"
          onclick="setStatus('${q.id}','na')">N/A</button>
  
        <div id="extra-${q.id}">
          ${renderFollowups(q)}
        </div>
      `;
  
      el.appendChild(div);
    });
  }
  
  /* =========================
     STATUS
  ========================= */
  
  window.setStatus = (id, status) => {
  
    audit.responses[id] = {
      status,
      followups: audit.responses[id]?.followups || {}
    };
  
    saveAudit();
    render();
  };
  
  /* =========================
     FOLLOWUPS
  ========================= */
  
  function renderFollowups(q) {
  
    const saved = audit.responses[q.id];
    if (!saved || saved.status !== "non-compliant") return "";
  
    const followups = sets.filter(s => s.set_id === q.followup_bank);
  
    return `
      <div class="followup-box">
  
        ${followups.map(f => {
  
          const fu = saved.followups?.[f.question_no] || {};
  
          return `
            <div class="followup-item">
  
              <label>
                <input type="checkbox"
                  ${fu.checked ? "checked" : ""}
                  onchange="toggleFollowup('${q.id}','${f.question_no}',this.checked)">
                ${f.followup_question}
              </label>
  
              ${fu.checked ? `
                <input type="file"
                  accept="image/*"
                  capture="environment"
                  onchange="uploadPhoto('${q.id}','${f.question_no}',this)">
              ` : ""}
  
            </div>
          `;
        }).join("")}
  
      </div>
    `;
  }
  
  /* =========================
     FOLLOWUP TOGGLE
  ========================= */
  
  window.toggleFollowup = (qid, fid, checked) => {
  
    audit.responses[qid].followups[fid] = {
      checked,
      photo: audit.responses[qid].followups[fid]?.photo || null
    };
  
    saveAudit();
    render();
  };
  
  /* =========================
     PHOTO UPLOAD
  ========================= */
  
  window.uploadPhoto = (qid, fid, input) => {
  
    const file = input.files[0];
    const reader = new FileReader();
  
    reader.onload = () => {
      audit.responses[qid].followups[fid].photo = reader.result;
      saveAudit();
    };
  
    reader.readAsDataURL(file);
  };
  
  /* =========================
     SAVE
  ========================= */
  
  function saveAudit() {
    localStorage.setItem("audit", JSON.stringify(audit));
  }
  
  /* =========================
     REVIEW
  ========================= */
  
  window.goReview = () => {
  
    document.getElementById("reviewStats").innerHTML =
      `<p>Total Questions: ${Object.keys(audit.responses).length}</p>`;
  
    document.getElementById("reviewModal").classList.remove("hidden");
  };
  
  window.closeReview = () => {
    document.getElementById("reviewModal").classList.add("hidden");
  };