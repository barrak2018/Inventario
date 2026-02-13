<?php
include 'db_config.php';
header('Content-Type: application/json');

$method = $_SERVER['REQUEST_METHOD'];

switch($method) {
    case 'GET':
        $stmt = $pdo->query("SELECT * FROM Modelos");
        echo json_encode($stmt->fetchAll(PDO::FETCH_ASSOC));
        break;

    case 'POST': // CREACIÓN
        $data = json_decode(file_get_contents("php://input"), true);
        $stmt = $pdo->prepare("INSERT INTO Modelos (Marca, Modelo, Categoria, Especificaciones) VALUES (?, ?, ?, ?)");
        $stmt->execute([$data['Marca'], $data['Modelo'], $data['Categoria'], $data['Especificaciones']]);
        echo json_encode(["success" => true]);
        break;

    case 'DELETE': // ELIMINACIÓN (Norma 1.2)
        $id = $_GET['id'];
        // Verificar si hay activos vinculados
        $check = $pdo->prepare("SELECT COUNT(*) FROM Activos WHERE ID_Modelo = ?");
        $check->execute([$id]);
        if ($check->fetchColumn() > 0) {
            http_response_code(400);
            echo json_encode(["error" => "No se puede eliminar: existen activos vinculados a este modelo."]);
        } else {
            $stmt = $pdo->prepare("DELETE FROM Modelos WHERE ID_Modelo = ?");
            $stmt->execute([$id]);
            echo json_encode(["success" => true]);
        }
        break;
}
?>