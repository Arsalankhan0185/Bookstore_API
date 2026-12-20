const express = require('express');
const mongoose = require('mongoose');
const Book = require('../models/Book');

const router = express.Router();

// ---------- helpers ----------

// escape special characters so user input is safe inside a RegExp
const escapeRegex = (text) => text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

const isValidId = (id) => mongoose.Types.ObjectId.isValid(id);

const badRequest = (message) => {
  const err = new Error(message);
  err.status = 400;
  return err;
};

const notFound = (message) => {
  const err = new Error(message);
  err.status = 404;
  return err;
};

// Checks the body of POST / PUT requests. Returns a list of problems.
// (title, author and price are required, everything else is optional)
const validateBook = (body) => {
  const errors = [];

  if (!body || typeof body !== 'object') {
    return ['Request body is missing'];
  }

  if (typeof body.title !== 'string' || !body.title.trim()) {
    errors.push('Title is required');
  }
  if (typeof body.author !== 'string' || !body.author.trim()) {
    errors.push('Author is required');
  }

  if (body.price === undefined || body.price === null || body.price === '') {
    errors.push('Price is required');
  } else if (typeof body.price !== 'number' || Number.isNaN(body.price)) {
    errors.push('Price must be a number');
  } else if (body.price < 0) {
    errors.push('Price cannot be negative');
  }

  if (body.genre !== undefined && typeof body.genre !== 'string') {
    errors.push('Genre must be a string');
  }
  if (body.inStock !== undefined && typeof body.inStock !== 'boolean') {
    errors.push('inStock must be true or false');
  }
  if (body.publishedDate !== undefined && Number.isNaN(Date.parse(body.publishedDate))) {
    errors.push('publishedDate must be a valid date');
  }

  return errors;
};

// only take the fields we know about from the request body
const pickBookFields = (body) => {
  const fields = {};
  ['title', 'author', 'genre', 'price', 'publishedDate', 'inStock'].forEach((key) => {
    if (body[key] !== undefined) fields[key] = body[key];
  });
  return fields;
};

// ---------- routes ----------

// GET /api/books
// supports: ?author=  ?genre=  ?title=  ?inStock=true  ?page=1  ?limit=10
router.get('/', async (req, res, next) => {
  try {
    const { author, genre, title, inStock } = req.query;
    const filter = {};

    if (author) filter.author = new RegExp(escapeRegex(author), 'i');
    if (genre) filter.genre = new RegExp(escapeRegex(genre), 'i');
    if (title) filter.title = new RegExp(escapeRegex(title), 'i');
    if (inStock === 'true' || inStock === 'false') filter.inStock = inStock === 'true';

    // pagination (defaults: page 1, 10 books per page, max 100)
    const page = parseInt(req.query.page, 10);
    const limit = parseInt(req.query.limit, 10);

    if (req.query.page !== undefined && (Number.isNaN(page) || page < 1)) {
      throw badRequest('page must be a positive number');
    }
    if (req.query.limit !== undefined && (Number.isNaN(limit) || limit < 1)) {
      throw badRequest('limit must be a positive number');
    }

    const currentPage = page || 1;
    const perPage = Math.min(limit || 10, 100);
    const skip = (currentPage - 1) * perPage;

    const [books, total] = await Promise.all([
      Book.find(filter).sort({ createdAt: -1, _id: -1 }).skip(skip).limit(perPage),
      Book.countDocuments(filter)
    ]);

    res.status(200).json({
      success: true,
      total,
      page: currentPage,
      limit: perPage,
      totalPages: Math.ceil(total / perPage),
      count: books.length,
      data: books
    });
  } catch (err) {
    next(err);
  }
});

// GET /api/books/:id
router.get('/:id', async (req, res, next) => {
  try {
    if (!isValidId(req.params.id)) {
      throw badRequest('Invalid book ID');
    }

    const book = await Book.findById(req.params.id);
    if (!book) {
      throw notFound('Book not found');
    }

    res.status(200).json({ success: true, data: book });
  } catch (err) {
    next(err);
  }
});

// POST /api/books
router.post('/', async (req, res, next) => {
  try {
    const errors = validateBook(req.body);
    if (errors.length > 0) {
      throw badRequest(errors.join(', '));
    }

    const book = await Book.create(pickBookFields(req.body));
    res.status(201).json({ success: true, message: 'Book added successfully', data: book });
  } catch (err) {
    next(err);
  }
});

// PUT /api/books/:id
router.put('/:id', async (req, res, next) => {
  try {
    if (!isValidId(req.params.id)) {
      throw badRequest('Invalid book ID');
    }

    const errors = validateBook(req.body);
    if (errors.length > 0) {
      throw badRequest(errors.join(', '));
    }

    const book = await Book.findByIdAndUpdate(req.params.id, pickBookFields(req.body), {
      returnDocument: 'after',
      runValidators: true
    });
    if (!book) {
      throw notFound('Book not found');
    }

    res.status(200).json({ success: true, message: 'Book updated successfully', data: book });
  } catch (err) {
    next(err);
  }
});

// DELETE /api/books/:id
router.delete('/:id', async (req, res, next) => {
  try {
    if (!isValidId(req.params.id)) {
      throw badRequest('Invalid book ID');
    }

    const book = await Book.findByIdAndDelete(req.params.id);
    if (!book) {
      throw notFound('Book not found');
    }

    res.status(200).json({ success: true, message: 'Book deleted successfully', data: book });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
