const express = require('express');  // Import Express for the server
const fs = require('fs');            // Import fs for file operations
const path = require('path');        // Import path for file paths

const app = express();  // Create an Express app
app.use(express.json());  // Allow the app to parse JSON data from requests
app.use(express.static('public'));  // Serve static files (like HTML) from a 'public' folder

// Simulate blockchain: Store data in a local JSON file
const dataFile = 'healthData.json';  // Name of the file to store data
if (!fs.existsSync(dataFile)) {      // If the file doesn't exist, create it with an empty array
  fs.writeFileSync(dataFile, '[]');
}

// Endpoint to receive data (from BLE via frontend)
app.post('/data', (req, res) => {  // When the frontend sends a POST request to '/data'
  const data = req.body;           // Get the data from the request body
  let records = JSON.parse(fs.readFileSync(dataFile));  // Read existing data from the file
  records.push(data);              // Add new data to the array
  fs.writeFileSync(dataFile, JSON.stringify(records, null, 2));  // Save back to file (formatted nicely)
  console.log('Data stored:', data);  // Log to the terminal

  // Simple alerts: Check for abnormal values and log warnings
  if (data.device === 'heart_rate' && (data.heartRate < 60 || data.heartRate > 100)) {
    console.log('ALERT: Abnormal heart rate!');  // Heart rate should be 60-100 BPM
  }
  if (data.device === 'temperature' && (data.temperature < 36 || data.temperature > 38)) {
    console.log('ALERT: Abnormal temperature!');  // Normal body temp is 36-38°C
  }
  res.send('OK');  // Send a response back to the frontend
});

// Serve the HTML page when someone visits the root URL
app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'index.html'));  // Send the HTML file
});

// Start the server on port 3000
app.listen(3000, () => console.log('App running on http://localhost:3000'));