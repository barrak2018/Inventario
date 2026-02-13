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

function editModelo(id) {
  const m = db.modelos.find((x) => x.id == id);
  document.getElementById("m-id").value = m.id;
  document.getElementById("m-marca").value = m.marca;
  document.getElementById("m-modelo").value = m.modelo;
  document.getElementById("m-spec").value = m.spec;
  document.getElementById("m-title").innerText = "Editando Modelo...";
  showTab("modelos");
}
