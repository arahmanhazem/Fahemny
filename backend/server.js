require('dotenv').config();

const express = require('express');
const cors = require('cors');

const authRoutes = require('./routes/authRoutes');
const userRoutes = require('./routes/userRoutes');
const connectDB = require('./config/db');
const categoryRoutes = require('./routes/categoryRoutes');
const courseRoutes = require('./routes/courseRoutes');
const enrollmentRoutes = require('./routes/enrollmentRoutes');
const reviewRoutes = require('./routes/reviewRoutes');
const liveSessionRoutes = require('./routes/liveSessionRoutes');
const app = express();

app.use(cors({ origin: [process.env.FRONTEND_URL, 'http://localhost:5173'] }));
app.use(express.json());

app.use('/api/users', userRoutes);
app.use('/api/auth', authRoutes);
app.use('/api/categories', categoryRoutes);
app.use('/api/courses', courseRoutes);
app.use('/api/enrollments', enrollmentRoutes);
app.use('/api/reviews', reviewRoutes);
app.use('/api/sessions', liveSessionRoutes);




const startServer = async () => {
    await connectDB();

    app.listen(process.env.PORT || 5000, '0.0.0.0', () => {
        console.log(`Backend running on port ${process.env.PORT || 5000}`);
    });
};




startServer();