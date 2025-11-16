<?php
require 'vendor/autoload.php';

session_start();

$client = new MongoDB\Client("mongodb://localhost:27017");
$collection = $client->EcoFriendlyRoutePlanner->users;

$email = $_POST['email'];
$password = $_POST['password'];

$user = $collection->findOne(['email' => $email]);
if ($user && password_verify($password, $user['password'])) {
  $_SESSION['name'] = $user['name'];
  $_SESSION['email'] = $user['email'];
  header("Location: dashboard.html");
  exit();
} else {
  echo "Invalid credentials!";
  exit();
}
?>
