require('dotenv').config();

const express = require('express');
const cors = require('cors');

const authRoutes = require('./routes/authRoutes');
const userRoutes = require('./routes/userRoutes');
const connectDB = require('./config/db');
const authMiddleware = require('./middleware/authMiddleware');
const app = express();

app.use(cors());
app.use(express.json());

app.use('/api/users', userRoutes);
app.use('/api/auth', authRoutes);
app.get('/api/hello', (req, res) => {
    res.json({ message: 'Hello from the backend!' });
});



const startServer = async () => {
    await connectDB();

    app.listen(process.env.PORT || 5000, () => {
        console.log(`Backend running on port ${process.env.PORT || 5000}`);
    });
};




startServer();