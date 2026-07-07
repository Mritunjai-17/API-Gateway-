const express = require('express');
const morgan = require('morgan');
const rateLimit = require('express-rate-limit');
const { createProxyMiddleware } = require('http-proxy-middleware');
const axios = require('axios');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 3005;

// Rate limiting
const limiter = rateLimit({
    windowMs: 2 * 60 * 1000, // 2 minutes
    max: 100, // limit each IP to 100 requests per windowMs
});

app.use(morgan('combined'));
app.use(limiter);

// Auth Middleware for protected routes
const checkAuth = async (req, res, next) => {
    try {
        const token = req.headers['x-access-token'];
        if (!token) {
            return res.status(401).json({
                success: false,
                message: 'No token provided',
                err: 'Missing token'
            });
        }
        const response = await axios.get(`${process.env.AUTH_SERVICE_URL}/api/v1/isAuthenticated`, {
            headers: {
                'x-access-token': token
            }
        });
        if (response.data.success) {
            // Attach userId to request headers so downstream service knows who is calling
            req.headers['x-user-id'] = response.data.data;
            next();
        } else {
            return res.status(401).json({
                success: false,
                message: 'Unauthorized',
                err: 'Invalid token'
            });
        }
    } catch (error) {
        return res.status(401).json({
            success: false,
            message: 'Unauthorized',
            err: error.response ? error.response.data.err : error.message
        });
    }
};

// Route definitions using http-proxy-middleware
// 1. Flights & Search Service
app.use('/flightsService', createProxyMiddleware({
    target: process.env.FLIGHT_SEARCH_SERVICE_URL,
    changeOrigin: true,
    pathRewrite: {
        '^/flightsService': '' // remove /flightsService prefix
    }
}));

// 2. Auth Service
app.use('/authService', createProxyMiddleware({
    target: process.env.AUTH_SERVICE_URL,
    changeOrigin: true,
    pathRewrite: {
        '^/authService': '' // remove /authService prefix
    }
}));

// 3. Booking Service (Protected by checkAuth)
app.use('/bookingService', checkAuth, createProxyMiddleware({
    target: process.env.BOOKING_SERVICE_URL,
    changeOrigin: true,
    pathRewrite: {
        '^/bookingService': '' // remove /bookingService prefix
    }
}));

app.listen(PORT, () => {
    console.log(`API Gateway server started on port ${PORT}`);
});
