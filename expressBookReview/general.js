const fs = require('fs');
const path = require('path');
const axios = require('axios');

const booksFile = path.join(__dirname, 'books.json');
const BASE_URL = 'http://localhost:5000';

// Helper function to read books
const readBooks = () => {
  return new Promise((resolve, reject) => {
    fs.readFile(booksFile, 'utf8', (err, data) => {
      if (err) reject(err);
      else resolve(JSON.parse(data));
    });
  });
};

// Helper function to write books
const writeBooks = (books) => {
  return new Promise((resolve, reject) => {
    fs.writeFile(booksFile, JSON.stringify(books, null, 2), (err) => {
      if (err) reject(err);
      else resolve();
    });
  });
};

// Task 2: Get all books
const getAllBooks = async () => {
  try {
    const books = await readBooks();
    return books;
  } catch (err) {
    throw err;
  }
};

// Task 3: Get book by ISBN
const getBookByISBN = async (isbn) => {
  try {
    const books = await readBooks();
    for (let key in books) {
      if (books[key].isbn === isbn) {
        return books[key];
      }
    }
    return null;
  } catch (err) {
    throw err;
  }
};

// Task 4: Get books by author (Axios + async/await)
const getBooksByAuthor = async (author) => {
  try {
    const response = await axios.get(`${BASE_URL}/`);
    const books = response.data || {};
    const results = Object.values(books).filter((book) =>
      book.author.toLowerCase().includes(author.toLowerCase())
    );

    if (results.length === 0) {
      throw new Error('Author not found');
    }

    return results;
  } catch (err) {
    if (err.message === 'Author not found') {
      throw err;
    }
    throw new Error(`Failed to fetch books by author: ${err.message}`);
  }
};

// Task 5: Get books by title (Axios + async/await)
const getBooksByTitle = async (title) => {
  try {
    const response = await axios.get(`${BASE_URL}/`);
    const books = response.data || {};
    const results = Object.values(books).filter((book) =>
      book.title.toLowerCase().includes(title.toLowerCase())
    );

    if (results.length === 0) {
      throw new Error('Title not found');
    }

    return results;
  } catch (err) {
    if (err.message === 'Title not found') {
      throw err;
    }
    throw new Error(`Failed to fetch books by title: ${err.message}`);
  }
};

// Task 6: Get reviews for a book
const getReviews = async (isbn) => {
  try {
    const book = await getBookByISBN(isbn);
    if (!book) throw new Error('Book not found');
    return book.reviews;
  } catch (err) {
    throw err;
  }
};

// Task 9: Add/Update review
const addReview = async (isbn, username, review) => {
  try {
    const books = await readBooks();
    let found = false;

    for (let key in books) {
      if (books[key].isbn === isbn) {
        books[key].reviews[username] = review;
        found = true;
        break;
      }
    }

    if (!found) throw new Error('Book not found');

    await writeBooks(books);
    const book = await getBookByISBN(isbn);
    return book.reviews;
  } catch (err) {
    throw err;
  }
};

// Task 10: Delete review
const deleteReview = async (isbn, username) => {
  try {
    const books = await readBooks();
    let found = false;

    for (let key in books) {
      if (books[key].isbn === isbn) {
        if (books[key].reviews[username]) {
          delete books[key].reviews[username];
          found = true;
        } else {
          throw new Error('Review not found');
        }
        break;
      }
    }

    if (!found) throw new Error('Book not found');

    await writeBooks(books);
  } catch (err) {
    throw err;
  }
};

module.exports = {
  getAllBooks,
  getBookByISBN,
  getBooksByAuthor,
  getBooksByTitle,
  getReviews,
  addReview,
  deleteReview,
};