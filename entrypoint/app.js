var createError = require('http-errors');
var express = require('express');
var path = require('path');
var cookieParser = require('cookie-parser');
var logger = require('morgan');
var axios = require('axios');

var app = express();

// Configuration
const GATEWAY_URL = process.env.GATEWAY_URL || 'http://localhost:5000';
const DISCOVERY_URL = process.env.DISCOVERY_URL || 'http://localhost:4000';

// view engine setup
app.set('views', path.join(__dirname, 'views'));
app.set('view engine', 'twig');

app.use(logger('dev'));
app.use(express.json());
app.use(express.urlencoded({ extended: false }));
app.use(cookieParser());
app.use(express.static(path.join(__dirname, 'public')));

// Redirect all API routes to gateway
app.all('/api/*', async (req, res) => {
    try {
        const url = `${GATEWAY_URL}${req.originalUrl}`;
        const response = await axios({
            method: req.method,
            url: url,
            data: req.body,
            headers: {
                ...req.headers,
                'X-Forwarded-For': req.ip
            }
        });
        res.status(response.status).json(response.data);
    } catch (error) {
        if (error.response) {
            res.status(error.response.status).json(error.response.data);
        } else {
            res.status(503).json({
                success: false,
                message: 'Gateway unavailable',
                error: error.message
            });
        }
    }
});

// Health check endpoint
app.get('/health', (req, res) => {
    res.json({
        success: true,
        service: 'entrypoint',
        status: 'healthy',
        gateway: GATEWAY_URL,
        discovery: DISCOVERY_URL,
        timestamp: new Date()
    });
});

// Service status endpoint - get all services from discovery
app.get('/services', async (req, res) => {
    try {
        const response = await axios.get(`${DISCOVERY_URL}/services`);
        res.json(response.data);
    } catch (error) {
        res.status(503).json({
            success: false,
            message: 'Service discovery unavailable',
            error: error.message
        });
    }
});

// Home page
var indexRouter = require('./routes/index');
app.use('/', indexRouter);

// Catch 404 and forward to error handler
app.use(function(req, res, next) {
  next(createError(404));
});

// error handler
app.use(function(err, req, res, next) {
  // set locals, only providing error in development
  res.locals.message = err.message;
  res.locals.error = req.app.get('env') === 'development' ? err : {};

  // render the error page
  res.status(err.status || 500);
  res.render('error');
});

module.exports = app;
