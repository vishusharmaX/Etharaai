const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');
const cookieParser = require('cookie-parser');
const morgan = require('morgan');
const connectDB = require('../utils/db');
const { notFound, errorHandler } = require('../middleware/errorMiddleware');

// Load env vars
dotenv.config();

// Connect to DB immediately
connectDB();

const app = express();

// Middleware
const corsOptions = {
    origin: process.env.CLIENT_URL || 'http://localhost:5173',
    credentials: true,
    optionsSuccessStatus: 200 // some legacy browsers (IE11, various SmartTVs) choke on 204
};
app.use(cors(corsOptions));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());
if (process.env.NODE_ENV === 'development') {
    app.use(morgan('dev'));
}

// Route files
const authRoutes = require('../routes/authRoutes');
const projectRoutes = require('../routes/projectRoutes');
const taskRoutes = require('../routes/taskRoutes');
const userRoutes = require('../routes/userRoutes');

// Mount routers
app.get('/', (req, res) => res.send('API is running...'));
app.use('/api/auth', authRoutes);
app.use('/api/projects', projectRoutes);
// We also need base task routes for direct access (update/delete)
app.use('/api/tasks', taskRoutes);
app.use('/api/users', userRoutes);

// Nest tasks under projects
app.use('/api/projects/:id/tasks', taskRoutes);

// Error handlers
app.use(notFound);
app.use(errorHandler);

// Only listen locally if not on Vercel
if (process.env.NODE_ENV !== 'production' || process.env.LOCAL_SERVER === 'true') {
    const PORT = process.env.PORT || 5000;
    app.listen(PORT, () => console.log(`Server running in ${process.env.NODE_ENV} mode on port ${PORT}`));
}

module.exports = app;
