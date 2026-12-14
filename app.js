(function () {
  const ALL_KALAS = [
    ...(window.KALAS_PART_1 || []),
    ...(window.KALAS_PART_2 || []),
    ...(window.KALAS_PART_3 || [])
  ];

  const DOMAIN_COLORS = {
    "Performing Arts": "#b83b5e",
    "Visual & Decorative": "#c68b2c",
    "Culinary & Fragrance": "#2e8b57",
    "Literary & Linguistic": "#3b5998",
    "Craft & Architecture": "#8b5a2b",
    "Science & Alchemy": "#0f766e",
    "Strategy & Mind Games": "#6d28d9",
    "Etiquette & Warfare": "#334155"
  };

  let activeDomain = "All";
  let searchQuery = "";
  let currentModalIndex = 0;

  const domainDonut = document.getElementById("domainDonut");
  const donutLegend = document.getElementById("donutLegend");
  const donutCenterNum = document.getElementById("donutCenterNum");
  const donutCenterLabel = document.getElementById("donutCenterLabel");
  const domainBars = document.getElementById("domainBars");
  const domainFilters = document.getElementById("domainFilters");
  const searchInput = document.getElementById("searchInput");
  const clearSearch = document.getElementById("clearSearch");
  const visibleCount = document.getElementById("visibleCount");
  const skillsGrid = document.getElementById("skillsGrid");

  const modal = document.getElementById("skillModal");
  const modalClose = document.getElementById("modalClose");
  const modalNumber = document.getElementById("modalNumber");
  const modalDomain = document.getElementById("modalDomain");
  const modalTitle = document.getElementById("modalTitle");
  const modalSubtitle = document.getElementById("modalSubtitle");
  const modalExplanation = document.getElementById("modalExplanation");
  const modalTools = document.getElementById("modalTools");
  const skillRadar = document.getElementById("skillRadar");
  const skillFlow = document.getElementById("skillFlow");
  const prevSkillBtn = document.getElementById("prevSkillBtn");
  const nextSkillBtn = document.getElementById("nextSkillBtn");

  function getDomainStats() {
    const map = {};
    ALL_KALAS.forEach((k) => {
      if (!map[k.domain]) {
        map[k.domain] = { count: 0, creativity: 0, discipline: 0, precision: 0, culturalImpact: 0 };
      }
      map[k.domain].count += 1;
      map[k.domain].creativity += k.metrics.creativity;
      map[k.domain].discipline += k.metrics.discipline;
      map[k.domain].precision += k.metrics.precision;
      map[k.domain].culturalImpact += k.metrics.culturalImpact;
    });
    return Object.entries(map).map(([domain, s]) => ({
      domain,
      count: s.count,
      avgScore: Math.round((s.creativity + s.discipline + s.precision + s.culturalImpact) / (4 * s.count)),
      color: DOMAIN_COLORS[domain] || "#555"
    }));
  }

  function renderOverviewInfographics() {
    const stats = getDomainStats();
    const total = ALL_KALAS.length;
    const radius = 92;
    const circumference = 2 * Math.PI * radius;
    let offset = 0;

    domainDonut.innerHTML = "";
    donutLegend.innerHTML = "";
    domainBars.innerHTML = "";

    stats.forEach((st) => {
      const sliceLen = (st.count / total) * circumference;
      const circle = document.createElementNS("http://www.w3.org/2000/svg", "circle");
      circle.setAttribute("cx", "130");
      circle.setAttribute("cy", "130");
      circle.setAttribute("r", String(radius));
      circle.setAttribute("fill", "transparent");
      circle.setAttribute("stroke", st.color);
      circle.setAttribute("stroke-width", "36");
      circle.setAttribute("stroke-dasharray", `${sliceLen} ${circumference - sliceLen}`);
      circle.setAttribute("stroke-dashoffset", String(-offset));
      circle.classList.add("donut-slice");
      circle.addEventListener("click", () => setDomainFilter(st.domain));
      circle.addEventListener("mouseenter", () => {
        donutCenterNum.textContent = st.count;
        donutCenterLabel.textContent = st.domain;
      });
      circle.addEventListener("mouseleave", () => {
        donutCenterNum.textContent = activeDomain === "All" ? total : stats.find(x => x.domain === activeDomain)?.count || total;
        donutCenterLabel.textContent = activeDomain === "All" ? "All Kalas" : activeDomain;
      });
      domainDonut.appendChild(circle);
      offset += sliceLen;

      const leg = document.createElement("div");
      leg.className = "legend-item";
      leg.innerHTML = `<span class="legend-dot" style="background:${st.color}"></span><span>${st.domain}</span><span class="legend-count">${st.count}</span>`;
      leg.addEventListener("click", () => setDomainFilter(st.domain));
      donutLegend.appendChild(leg);

      const bar = document.createElement("div");
      bar.className = "bar-row";
      bar.innerHTML = `
        <div class="bar-label-row">
          <span>${st.domain} (${st.count})</span>
          <span>${st.avgScore}% avg</span>
        </div>
        <div class="bar-track">
          <div class="bar-fill" style="width:${st.avgScore}%;background:${st.color}"></div>
        </div>
      `;
      bar.addEventListener("click", () => setDomainFilter(st.domain));
      domainBars.appendChild(bar);
    });
  }

  function renderFilterPills() {
    const domains = ["All", ...Object.keys(DOMAIN_COLORS)];
    domainFilters.innerHTML = "";
    domains.forEach((d) => {
      const btn = document.createElement("button");
      btn.className = `filter-pill ${activeDomain === d ? "active" : ""}`;
      btn.textContent = d;
      btn.addEventListener("click", () => setDomainFilter(d));
      domainFilters.appendChild(btn);
    });
  }

  function setDomainFilter(domain) {
    activeDomain = activeDomain === domain && domain !== "All" ? "All" : domain;
    const stats = getDomainStats();
    donutCenterNum.textContent = activeDomain === "All" ? ALL_KALAS.length : stats.find(x => x.domain === activeDomain)?.count || 0;
    donutCenterLabel.textContent = activeDomain === "All" ? "All Kalas" : activeDomain;
    renderFilterPills();
    renderGrid();
  }

  function getFilteredKalas() {
    const q = searchQuery.trim().toLowerCase();
    return ALL_KALAS.filter((k) => {
      const matchesDomain = activeDomain === "All" || k.domain === activeDomain;
      if (!matchesDomain) return false;
      if (!q) return true;
      return (
        String(k.id) === q ||
        k.name.toLowerCase().includes(q) ||
        k.subtitle.toLowerCase().includes(q) ||
        k.explanation.toLowerCase().includes(q) ||
        k.domain.toLowerCase().includes(q)
      );
    });
  }

  function renderGrid() {
    const list = getFilteredKalas();
    visibleCount.textContent = list.length;
    skillsGrid.innerHTML = "";

    list.forEach((k) => {
      const card = document.createElement("article");
      card.className = "skill-card";
      const color = DOMAIN_COLORS[k.domain] || "#333";
      card.innerHTML = `
        <div class="card-top">
          <span class="card-num">#${String(k.id).padStart(2, "0")}</span>
          <span class="card-domain" style="background:${color}">${k.domain}</span>
        </div>
        <h3 class="card-title">${k.name}</h3>
        <p class="card-subtitle">${k.subtitle}</p>
        <p class="card-excerpt">${k.explanation}</p>
        <div class="card-mini-bars">
          <div class="mini-stat"><span class="mini-stat-label">Creat.</span><span class="mini-stat-val">${k.metrics.creativity}</span></div>
          <div class="mini-stat"><span class="mini-stat-label">Discip.</span><span class="mini-stat-val">${k.metrics.discipline}</span></div>
          <div class="mini-stat"><span class="mini-stat-label">Precis.</span><span class="mini-stat-val">${k.metrics.precision}</span></div>
          <div class="mini-stat"><span class="mini-stat-label">Impact</span><span class="mini-stat-val">${k.metrics.culturalImpact}</span></div>
        </div>
      `;
      card.addEventListener("click", () => openModal(k.id));
      skillsGrid.appendChild(card);
    });
  }

  function renderRadarSVG(metrics, color) {
    const cx = 160;
    const cy = 115;
    const maxR = 64;
    const axes = [
      { label: "Creativity", val: metrics.creativity, angle: -Math.PI / 2, anchor: "middle", dx: 0, dy: -12 },
      { label: "Discipline", val: metrics.discipline, angle: 0, anchor: "start", dx: 10, dy: 4 },
      { label: "Precision", val: metrics.precision, angle: Math.PI / 2, anchor: "middle", dx: 0, dy: 18 },
      { label: "Impact", val: metrics.culturalImpact, angle: Math.PI, anchor: "end", dx: -10, dy: 4 }
    ];

    let svg = "";
    [0.25, 0.5, 0.75, 1].forEach((scale) => {
      const r = maxR * scale;
      const pts = axes.map((a) => `${cx + r * Math.cos(a.angle)},${cy + r * Math.sin(a.angle)}`).join(" ");
      svg += `<polygon points="${pts}" fill="none" stroke="#dcd5c3" stroke-width="1"/>`;
    });

    axes.forEach((a) => {
      const x2 = cx + maxR * Math.cos(a.angle);
      const y2 = cy + maxR * Math.sin(a.angle);
      svg += `<line x1="${cx}" y1="${cy}" x2="${x2}" y2="${y2}" stroke="#dcd5c3" stroke-width="1"/>`;
      const lx = x2 + a.dx;
      const ly = y2 + a.dy;
      svg += `<text x="${lx}" y="${ly}" text-anchor="${a.anchor}" font-size="10.5" font-weight="600" fill="#232042">${a.label} (${a.val})</text>`;
    });

    const dataPts = axes
      .map((a) => {
        const r = (a.val / 100) * maxR;
        return `${cx + r * Math.cos(a.angle)},${cy + r * Math.sin(a.angle)}`;
      })
      .join(" ");

    svg += `<polygon points="${dataPts}" fill="${color}" fill-opacity="0.28" stroke="${color}" stroke-width="2.5"/>`;
    skillRadar.innerHTML = svg;
  }

  function openModal(skillId) {
    const idx = ALL_KALAS.findIndex((k) => k.id === skillId);
    if (idx === -1) return;
    currentModalIndex = idx;
    const k = ALL_KALAS[idx];
    const color = DOMAIN_COLORS[k.domain] || "#232042";

    modalNumber.textContent = `KALA #${String(k.id).padStart(2, "0")}`;
    modalDomain.textContent = k.domain;
    modalDomain.style.background = color;
    modalTitle.textContent = k.name;
    modalSubtitle.textContent = k.subtitle;
    modalExplanation.textContent = k.explanation;

    modalTools.innerHTML = k.tools.map((t) => `<span class="tool-pill">${t}</span>`).join("");
    skillFlow.innerHTML = k.steps
      .map((s, i) => `<div class="flow-step"><span class="flow-idx">${i + 1}</span><span>${s}</span></div>`)
      .join("");

    renderRadarSVG(k.metrics, color);
    modal.hidden = false;
    document.body.style.overflow = "hidden";
  }

  function closeModal() {
    modal.hidden = true;
    document.body.style.overflow = "";
  }

  modalClose.addEventListener("click", closeModal);
  modal.addEventListener("click", (e) => {
    if (e.target === modal) closeModal();
  });
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && !modal.hidden) closeModal();
  });

  prevSkillBtn.addEventListener("click", () => {
    const prevIdx = (currentModalIndex - 1 + ALL_KALAS.length) % ALL_KALAS.length;
    openModal(ALL_KALAS[prevIdx].id);
  });

  nextSkillBtn.addEventListener("click", () => {
    const nextIdx = (currentModalIndex + 1) % ALL_KALAS.length;
    openModal(ALL_KALAS[nextIdx].id);
  });

  searchInput.addEventListener("input", (e) => {
    searchQuery = e.target.value;
    clearSearch.hidden = !searchQuery;
    renderGrid();
  });

  clearSearch.addEventListener("click", () => {
    searchQuery = "";
    searchInput.value = "";
    clearSearch.hidden = true;
    renderGrid();
  });

  renderOverviewInfographics();
  renderFilterPills();
  renderGrid();
})();
