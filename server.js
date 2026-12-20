require('dotenv').config({ quiet: true });

const express = require('express');
const cors = require('cors');
const mongoose = require('mongoose');

const logger = require('./middleware/logger');
const { notFound, errorHandler } = require('./middleware/errorHandler');
const bookRoutes = require('./routes/books');

const app = express();

// ---------- middleware ----------
app.use(cors());
app.use(express.json());
app.use(logger);

// ---------- database ----------
// The connection is cached so that on Vercel (serverless) we do not open
// a new connection on every single request.
let connectionPromise = null;

const connectDB = () => {
  if (mongoose.connection.readyState === 1) return Promise.resolve();

  if (!connectionPromise) {
    const uri = process.env.MONGODB_URI;
    if (!uri) {
      return Promise.reject(new Error('MONGODB_URI is not set in the environment variables'));
    }
    connectionPromise = mongoose.connect(uri).catch((err) => {
      connectionPromise = null; // allow a retry on the next request
      throw err;
    });
  }
  return connectionPromise;
};

app.use(async (req, res, next) => {
  try {
    await connectDB();
    next();
  } catch (err) {
    next(err);
  }
});

// ---------- routes ----------
app.get('/', (req, res) => {
  res.status(200).json({
    success: true,
    message: 'Online Bookstore Management API is running',
    endpoints: {
      getAllBooks: 'GET /api/books',
      getOneBook: 'GET /api/books/:id',
      addBook: 'POST /api/books',
      updateBook: 'PUT /api/books/:id',
      deleteBook: 'DELETE /api/books/:id'
    }
  });
});

app.use('/api/books', bookRoutes);

// unknown routes + global error handler (must stay at the bottom)
app.use(notFound);
app.use(errorHandler);

// ---------- start ----------
// When the file is run directly (node server.js) we start listening.
// On Vercel the app is simply exported and Vercel calls it.
if (require.main === module) {
  const PORT = process.env.PORT || 5000;

  connectDB()
    .then(() => {
      console.log('MongoDB connected');
      app.listen(PORT, () => {
        console.log(`Server running on port ${PORT}`);
      });
    })
    .catch((err) => {
      console.error('Could not connect to MongoDB:', err.message);
      process.exit(1);
    });
}

module.exports = app;
