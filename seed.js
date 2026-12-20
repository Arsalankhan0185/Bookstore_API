// Optional: fills the database with a few sample books
// run with: npm run seed
require('dotenv').config({ quiet: true });
const mongoose = require('mongoose');
const Book = require('./models/Book');

const books = [
  { title: 'The Alchemist', author: 'Paulo Coelho', genre: 'Fiction', price: 12.99, publishedDate: '1988-04-15', inStock: true },
  { title: 'Clean Code', author: 'Robert C. Martin', genre: 'Technology', price: 34.5, publishedDate: '2008-08-01', inStock: true },
  { title: 'Atomic Habits', author: 'James Clear', genre: 'Self-Help', price: 16.2, publishedDate: '2018-10-16', inStock: true },
  { title: 'The Pragmatic Programmer', author: 'Andrew Hunt', genre: 'Technology', price: 39.99, publishedDate: '1999-10-20', inStock: false },
  { title: 'Sapiens', author: 'Yuval Noah Harari', genre: 'History', price: 18.75, publishedDate: '2011-01-01', inStock: true }
];

const run = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI);
    await Book.deleteMany({});
    const created = await Book.insertMany(books);
    console.log(`${created.length} books added`);
  } catch (err) {
    console.error('Seeding failed:', err.message);
  } finally {
    await mongoose.disconnect();
  }
};

run();
