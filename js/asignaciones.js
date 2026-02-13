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
      updateStatus(viejoActivoId, "En espera");
      updateStatus(nuevoActivoId, "Asignado");
    }
    db.asignaciones[idx] = data;
  } else {
    db.asignaciones.push(data);
    updateStatus(nuevoActivoId, "Asignado");
  }
  clearForms();
  renderAll();
}

function deleteAsignacion(id) {
  const asig = db.asignaciones.find((a) => a.id == id);
  updateStatus(asig.activoId, "Disponible");
  db.asignaciones = db.asignaciones.filter((a) => a.id != id);
  renderAll();
}
