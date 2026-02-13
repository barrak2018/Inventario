function showTab(tabId) {
  document
    .querySelectorAll(".view, .tab-btn")
    .forEach((el) => el.classList.remove("active"));
  document.getElementById(tabId).classList.add("active");
  // Se usa event.currentTarget si se llama desde el HTML
  if (window.event) window.event.currentTarget.classList.add("active");
  renderAll();
}

function clearForms() {
  document.querySelectorAll("input, textarea").forEach((i) => (i.value = ""));
  document.getElementById("m-title").innerText = "Nuevo Modelo";
}

function renderAll() {
  // Render de Modelos
  document.getElementById("tbody-modelos").innerHTML = db.modelos
    .map(
      (m) => `
    <tr>
        <td>${m.id}</td>
        <td><b>${m.marca}</b><br>${m.modelo}</td>
        <td>${m.cat}</td>
        <td><small>${m.spec}</small></td>
        <td class="actions">
            <button class="edit-btn" onclick="editModelo(${m.id})">Editar</button>
            <button class="del-btn" onclick="deleteModelo(${m.id})">Borrar</button>
        </td>
    </tr>`,
    )
    .join("");

  // Render de Activos
  document.getElementById("tbody-activos").innerHTML = db.activos
    .map((a) => {
      const m = db.modelos.find((mod) => mod.id == a.modeloId);
      return `<tr>
        <td><code>${a.serial}</code></td>
        <td>${a.nombre}<br><small>${m ? m.marca + " " + m.modelo : "??"}</small></td>
        <td><span class="badge st-${a.estado.toLowerCase().replace(/\s/g, "")}">${a.estado}</span></td>
        <td>${a.fGarantia || "N/A"}</td>
        <td><small>${a.obs || "-"}</small></td>
        <td class="actions">
            <button class="edit-btn" onclick="editActivo(${a.id})">Editar</button>
            <button class="del-btn" onclick="deleteActivo(${a.id})">Borrar</button>
        </td>
    </tr>`;
    })
    .join("");

  // Actualizar Selects
  document.getElementById("a-modelo-ref").innerHTML = db.modelos
    .map((m) => `<option value="${m.id}">${m.marca} ${m.modelo}</option>`)
    .join("");

  const disp = db.activos.filter((a) => a.estado === "Disponible");
  document.getElementById("as-activo-ref").innerHTML = disp
    .map((a) => `<option value="${a.id}">${a.nombre} (${a.serial})</option>`)
    .join("");

  // Render de Asignaciones
  document.getElementById("tbody-asignaciones").innerHTML = db.asignaciones
    .map((as) => {
      const act = db.activos.find((x) => x.id == as.activoId);
      const mod = act ? db.modelos.find((m) => m.id == act.modeloId) : null;
      return `<tr>
        <td><b>${as.empleado}</b></td>
        <td>${act.nombre} <br><small>${mod.marca} ${mod.modelo} [${act.serial}]</small></td>
        <td>${as.fAsig}</td>
        <td>${as.fSoporte || "Sin soporte"}</td>
        <td class="actions">
            <button class="del-btn" onclick="deleteAsignacion(${as.id})">Finalizar Préstamo</button>
        </td>
    </tr>`;
    })
    .join("");
}

// Inicialización
renderAll();
setInterval(() => {
  const clockEl = document.getElementById("clock");
  if (clockEl) clockEl.innerText = new Date().toLocaleString();
}, 1000);
