<?php
ob_start(); error_reporting(0); ini_set('display_errors', 0); header("Access-Control-Allow-Origin: *"); header("Content-Type: application/json; charset=UTF-8");
echo json_encode(["status" => "success", "message" => "API Placeholder for Vercel"]);
?>
