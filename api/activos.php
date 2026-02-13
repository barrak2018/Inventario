<?php
include 'db_config.php';
header('Content-Type: application/json');

$method = $_SERVER['REQUEST_METHOD'];

switch($method) {
    case 'GET':
        $stmt = $pdo->query("SELECT a.*, m.Marca, m.Modelo FROM Activos a JOIN Modelos m ON a.ID_Modelo = m.ID_Modelo");
        echo json_encode($stmt->fetchAll(PDO::FETCH_ASSOC));
        break;

    case 'POST': // CREACIÓN (Norma 2.1)
        $data = json_decode(file_get_contents("php://input"), true);
        $stmt = $pdo->prepare("INSERT INTO Activos (N_Serial, ID_Modelo, Nombre, Fecha_compra, Garantia, Modificado, Observaciones) VALUES (?, ?, ?, ?, ?, ?, ?)");
        $stmt->execute([$data['N_Serial'], $data['ID_Modelo'], $data['Nombre'], $data['Fecha_compra'], $data['Garantia'], $data['Modificado'], $data['Observaciones']]);
        echo json_encode(["success" => true]);
        break;

    case 'DELETE': // ELIMINACIÓN (Norma 2.2)
        $id = $_GET['id'];
        $check = $pdo->prepare("SELECT COUNT(*) FROM Asignaciones WHERE ID_Activo = ?");
        $check->execute([$id]);
        if ($check->fetchColumn() > 0) {
            http_response_code(400);
            echo json_encode(["error" => "Prohibido eliminar: el activo tiene una asignación vigente."]);
        } else {
            $stmt = $pdo->prepare("DELETE FROM Activos WHERE ID_Activo = ?");
            $stmt->execute([$id]);
            echo json_encode(["success" => true]);
        }
        break;
}
?>