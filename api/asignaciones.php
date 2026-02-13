<?php
include 'db_config.php';
header('Content-Type: application/json');

$method = $_SERVER['REQUEST_METHOD'];

switch($method) {
    case 'POST': // CREACIÓN (Norma 3.1 y 3.2)
        $data = json_decode(file_get_contents("php://input"), true);
        
        try {
            $pdo->beginTransaction();

            // 1. Crear la asignación
            $stmt = $pdo->prepare("INSERT INTO Asignaciones (ID_empleado, Fecha_Asignacion, Ultimo_Soporte, ID_Activo) VALUES (?, ?, ?, ?)");
            $stmt->execute([$data['ID_empleado'], $data['Fecha_Asignacion'], $data['Ultimo_Soporte'], $data['ID_Activo']]);

            // 2. Actualizar estado del activo automáticamente (Norma 3.1.3)
            $update = $pdo->prepare("UPDATE Activos SET Estado = 'Asignado' WHERE ID_Activo = ?");
            $update->execute([$data['ID_Activo']]);

            $pdo->commit();
            echo json_encode(["success" => true]);
        } catch (Exception $e) {
            $pdo->rollBack();
            http_response_code(500);
            echo json_encode(["error" => "Error en la transacción: " . $e->getMessage()]);
        }
        break;

    case 'DELETE': // ELIMINACIÓN (Norma 3.2)
        $id = $_GET['id']; // ID de la asignación
        $activoId = $_GET['activo_id'];

        try {
            $pdo->beginTransaction();

            // 1. Borrar asignación
            $stmt = $pdo->prepare("DELETE FROM Asignaciones WHERE ID_Asignacion = ?");
            $stmt->execute([$id]);

            // 2. Revertir estado a Disponible (Norma 3.2)
            $update = $pdo->prepare("UPDATE Activos SET Estado = 'Disponible' WHERE ID_Activo = ?");
            $update->execute([$activoId]);

            $pdo->commit();
            echo json_encode(["success" => true]);
        } catch (Exception $e) {
            $pdo->rollBack();
            echo json_encode(["error" => $e->getMessage()]);
        }
        break;

    case 'PUT': // MODIFICACIÓN DE ACTIVO (Norma 3.Mod)
        $data = json_decode(file_get_contents("php://input"), true);
        
        try {
            $pdo->beginTransaction();

            // 1. Activo anterior a "En espera"
            $old = $pdo->prepare("UPDATE Activos SET Estado = 'En espera' WHERE ID_Activo = ?");
            $old->execute([$data['ID_Activo_Anterior']]);

            // 2. Nuevo activo a "Asignado"
            $new = $pdo->prepare("UPDATE Activos SET Estado = 'Asignado' WHERE ID_Activo = ?");
            $new->execute([$data['ID_Activo_Nuevo']]);

            // 3. Actualizar la asignación
            $upd = $pdo->prepare("UPDATE Asignaciones SET ID_Activo = ? WHERE ID_Asignacion = ?");
            $upd->execute([$data['ID_Activo_Nuevo'], $data['ID_Asignacion']]);

            $pdo->commit();
            echo json_encode(["success" => true]);
        } catch (Exception $e) {
            $pdo->rollBack();
            echo json_encode(["error" => $e->getMessage()]);
        }
        break;
}
?>