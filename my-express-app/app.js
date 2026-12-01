require('dotenv').config();

var createError = require('http-errors');
var express = require('express');
var path = require('path');
var cookieParser = require('cookie-parser');
var logger = require('morgan');
const cors = require('cors');



var indexRouter = require('./routes/index');
var usersRouter = require('./routes/users');
var usersApiRouter = require('./routes/users.api');
var productsRouter = require('./routes/products');
var filesRouter = require('./routes/files');
var contactsRouter = require('./routes/contacts');
var contactsApiRouter = require('./routes/contacts.api');
const { apiNotFound, apiErrorHandler } = require('./middleware/api-error-handler');




// Middleware
var app = express();

// view engine setup
app.set('views', path.join(__dirname, 'views'));
app.set('view engine', 'jade');


app.use(cors());

app.use(logger('dev'));
app.use(express.json());
app.use(express.urlencoded({ extended: false }));
app.use(cookieParser());
app.use(express.static(path.join(__dirname, 'public')));


//file upload
app.use(
  '/uploads',
  express.static(
    path.join(__dirname, 'uploads')
  )
);

app.use('/', indexRouter);
app.use('/users', usersRouter);
app.use('/products', productsRouter);
app.use('/files', filesRouter);
app.use('/contacts', contactsRouter);

// JSON API (errors under /api are always JSON, never the Jade error page)
app.use('/api/users', usersApiRouter);
app.use('/api/contacts', contactsApiRouter);

app.use('/api', apiNotFound);
app.use('/api', apiErrorHandler);

// catch 404 and forward to error handler
app.use(function (req, res, next) {
  next(createError(404));
});

// error handler
app.use(function (err, req, res, next) {
  // set locals, only providing error in development
  res.locals.message = err.message;
  res.locals.error = req.app.get('env') === 'development' ? err : {};

  // render the error page
  res.status(err.status || 500);
  res.render('error');
});




module.exports = app;
