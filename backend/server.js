const express = require('express');
const cors = require('cors');
require('dotenv').config();

const studentRoutes = require('./routes/studentRoutes');

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors());
app.use(express.json());

// Prefix endpoints with /students
app.use('/students', studentRoutes);

app.get('/', (req, res) => {
    res.json({ message: "Student Management API is running smooth." });
});

app.listen(PORT, () => {
    console.log(`🚀 Server safely listening on http://localhost:${PORT}`);
});