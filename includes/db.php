<?php
/**
 * COVID-19 Tracker - Database Configuration
 * 
 * This file handles the MySQL database connection.
 * Update the credentials below with your database details.
 */

// Database Configuration - UPDATE THESE VALUES
$host = 'localhost';
$username = 'root';
$password = '';  // Your MySQL password
$database = 'covid_tracker';

// Create connection
$conn = new mysqli($host, $username, $password, $database);

// Check connection
if ($conn->connect_error) {
    die("Connection failed: " . $conn->connect_error);
}

// Set charset to handle special characters
$conn->set_charset("utf8mb4");
?>
