const tasks = require("./routes/tasks");
const connection = require("./db");
const cors = require("cors");
const express = require("express");
const app = express();
const mongoose = require('mongoose');
const os = require("os");

connection();

app.use(express.json());
app.use(cors());

// Get nodes address/name
app.get("/host", (req, res) => {
  console.log("Inside /host route");
  const hostname = os.hostname();

  // To get local IP address
  const networkInterfaces = os.networkInterfaces();
  let ipAddress = "Not found";

  for (const iface of Object.values(networkInterfaces)) {
    for (const details of iface) {
      if (details.family === "IPv4" && !details.internal) {
        ipAddress = details.address;
        break;
      }
    }
  }

  res.json(`Hello Host name: ${hostname}, Host addr: ${ipAddress}`);
});

// Health check endpoints

// Basic health check to see if the server is running
app.get('/healthz', (req, res) => {
  console.log('Health check endpoint /healthz called');
    res.status(200).send('Healthy');
});

let lastReadyState = null;  
// Readiness check to see if the server is ready to serve requests
app.get('/ready', (req, res) => {
  console.log('Readiness check endpoint /ready called');
  // Here you can add logic to check database connection or other dependencies
  const isDbConnected = mongoose.connection.readyState === 1;
  if (isDbConnected !== lastReadyState) {
    console.log(`Database readyState: ${mongoose.connection.readyState}`);
    lastReadyState = isDbConnected;
  }
  
  if (isDbConnected) {
    res.status(200).send('Ready');
  } else {
    res.status(503).send('Not Ready');
  }
});

// Startup check to ensure the server has started correctly
app.get('/started', (req, res) => {
  console.log('Startup check endpoint /started called');
  // Assuming the server has started correctly if this endpoint is reachable
    res.status(200).send('Started');
});

app.use("/api/tasks", tasks);

const port = process.env.PORT || 8000;
const host = '0.0.0.0';
app.listen(port, host,() => console.log(`Listening on port ${port}... and ${host}`));
