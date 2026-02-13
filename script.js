// BASE DE DATOS SIMULADA
let db = {
  modelos: [
    {
      id: 1,
      marca: "Apple",
      modelo: "MacBook Air M2",
      cat: "Laptop",
      spec: "8GB RAM, 256GB SSD, Space Gray",
    },
  ],
  activos: [],
  asignaciones: [],
};

// --- CONTROL DE NAVEGACIÓN ---
function showTab(tabId) {
  document
    .querySelectorAll(".view, .tab-btn")
    .forEach((el) => el.classList.remove("active"));
  document.getElementById(tabId).classList.add("active");
  event.currentTarget.classList.add("active");
  renderAll();
}

// --- LÓGICA MODELOS ---
function saveModelo() {
  const id = document.getElementById("m-id").value;
  const data = {
    id: id ? parseInt(id) : Date.now(),
    marca: document.getElementById("m-marca").value,
    modelo: document.getElementById("m-modelo").value,
    cat: document.getElementById("m-cat").value,
    spec: document.getElementById("m-spec").value,
  };

  if (id) {
    if (
      confirm(
        "REGLA: Requiere doble confirmación para editar especificaciones.",
      ) &&
      confirm("¿Confirmar cambios finales?")
    ) {
      const idx = db.modelos.findIndex((m) => m.id == id);
      db.modelos[idx] = data;
    }
  } else {
    db.modelos.push(data);
  }
  clearForms();
  renderAll();
}

function deleteModelo(id) {
  if (db.activos.some((a) => a.modeloId == id)) {
    return alert(
      "REGLA 1.2: No se puede eliminar un modelo con activos vinculados.",
    );
  }
  db.modelos = db.modelos.filter((m) => m.id != id);
  renderAll();
}

// --- LÓGICA ACTIVOS ---
function saveActivo() {
  const id = document.getElementById("a-id").value;
  const data = {
    id: id ? parseInt(id) : Date.now(),
    nombre: document.getElementById("a-nombre").value,
    serial: document.getElementById("a-serial").value,
    modeloId: parseInt(document.getElementById("a-modelo-ref").value),
    estado: document.getElementById("a-estado").value,
    fCompra: document.getElementById("a-f-compra").value,
    fGarantia: document.getElementById("a-f-garantia").value,
    modificado: document.getElementById("a-modificado").value === "true",
    obs: document.getElementById("a-obs").value,
  };

  if (!data.modeloId) return alert("Debe seleccionar un modelo del catálogo.");

  if (id) {
    const idx = db.activos.findIndex((a) => a.id == id);
    db.activos[idx] = data;
  } else {
    db.activos.push(data);
  }
  clearForms();
  renderAll();
}

function deleteActivo(id) {
  if (db.asignaciones.some((as) => as.activoId == id)) {
    return alert(
      "REGLA 2.2: Prohibido eliminar un activo con una asignación vigente.",
    );
  }
  db.activos = db.activos.filter((a) => a.id != id);
  renderAll();
}

// --- LÓGICA ASIGNACIONES ---
function saveAsignacion() {
  const id = document.getElementById("as-id").value;
  const nuevoActivoId = parseInt(
    document.getElementById("as-activo-ref").value,
  );
  const data = {
    id: id ? parseInt(id) : Date.now(),
    empleado: document.getElementById("as-emp").value,
    activoId: nuevoActivoId,
    fAsig: document.getElementById("as-f-asig").value,
    fSoporte: document.getElementById("as-f-soporte").value,
  };

  if (id) {
    const idx = db.asignaciones.findIndex((as) => as.id == id);
    const viejoActivoId = db.asignaciones[idx].activoId;
    if (viejoActivoId !== nuevoActivoId) {
      updateStatus(viejoActivoId, "En espera"); // REGLA 3.Mod
      updateStatus(nuevoActivoId, "Asignado");
    }
    db.asignaciones[idx] = data;
  } else {
    db.asignaciones.push(data);
    updateStatus(nuevoActivoId, "Asignado"); // REGLA 3.Auto
  }
  clearForms();
  renderAll();
}

function deleteAsignacion(id) {
  const asig = db.asignaciones.find((a) => a.id == id);
  updateStatus(asig.activoId, "Disponible"); // REGLA 3.Eliminación
  db.asignaciones = db.asignaciones.filter((a) => a.id != id);
  renderAll();
}

// --- UTILS ---
function updateStatus(id, status) {
  const idx = db.activos.findIndex((a) => a.id == id);
  if (idx !== -1) db.activos[idx].estado = status;
}

function clearForms() {
  document.querySelectorAll("input, textarea").forEach((i) => (i.value = ""));
  document.getElementById("m-title").innerText = "Nuevo Modelo";
}

function editModelo(id) {
  const m = db.modelos.find((x) => x.id == id);
  document.getElementById("m-id").value = m.id;
  document.getElementById("m-marca").value = m.marca;
  document.getElementById("m-modelo").value = m.modelo;
  document.getElementById("m-spec").value = m.spec;
  document.getElementById("m-title").innerText = "Editando Modelo...";
  showTab("modelos");
}

function editActivo(id) {
  const a = db.activos.find((x) => x.id == id);
  const tieneAsig = db.asignaciones.some((as) => as.activoId == id);
  document.getElementById("a-id").value = a.id;
  document.getElementById("a-nombre").value = a.nombre;
  document.getElementById("a-serial").value = a.serial;
  document.getElementById("a-modelo-ref").value = a.modeloId;
  document.getElementById("a-estado").value = a.estado;
  document.getElementById("a-estado").disabled = tieneAsig; // REGLA 2.Edición
  document.getElementById("a-f-compra").value = a.fCompra;
  document.getElementById("a-obs").value = a.obs;
  showTab("activos");
}

function renderAll() {
  // Tbody Modelos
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

  // Tbody Activos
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

  // Selects
  document.getElementById("a-modelo-ref").innerHTML = db.modelos
    .map((m) => `<option value="${m.id}">${m.marca} ${m.modelo}</option>`)
    .join("");

  const disp = db.activos.filter((a) => a.estado === "Disponible");
  document.getElementById("as-activo-ref").innerHTML = disp
    .map((a) => `<option value="${a.id}">${a.nombre} (${a.serial})</option>`)
    .join("");

  // Tbody Asignaciones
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

// --- INICIALIZACIÓN ---
renderAll();
setInterval(() => {
  document.getElementById("clock").innerText = new Date().toLocaleString();
}, 1000);
