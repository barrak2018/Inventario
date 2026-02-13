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

function editActivo(id) {
  const a = db.activos.find((x) => x.id == id);
  const tieneAsig = db.asignaciones.some((as) => as.activoId == id);
  document.getElementById("a-id").value = a.id;
  document.getElementById("a-nombre").value = a.nombre;
  document.getElementById("a-serial").value = a.serial;
  document.getElementById("a-modelo-ref").value = a.modeloId;
  document.getElementById("a-estado").value = a.estado;
  document.getElementById("a-estado").disabled = tieneAsig;
  document.getElementById("a-f-compra").value = a.fCompra;
  document.getElementById("a-obs").value = a.obs;
  showTab("activos");
}

function updateStatus(id, status) {
  const idx = db.activos.findIndex((a) => a.id == id);
  if (idx !== -1) db.activos[idx].estado = status;
}
