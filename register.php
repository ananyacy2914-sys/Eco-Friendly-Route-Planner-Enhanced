<?php
require 'vendor/autoload.php';

session_start();

$client = new MongoDB\Client("mongodb://localhost:27017");
$collection = $client->EcoFriendlyRoutePlanner->users;

$name = $_POST['name'];
$email = $_POST['email'];
$password = password_hash($_POST['password'], PASSWORD_DEFAULT);

if ($collection->findOne(['email' => $email])) {
  echo "User already exists!";
  exit();
}

$collection->insertOne([
  'name' => $name,
  'email' => $email,
  'password' => $password
]);

header("Location: login1.html");
exit();
?>
