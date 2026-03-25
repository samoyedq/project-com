const express = require('express');
const bodyParser = require('body-parser');
const jwt = require('jsonwebtoken');
const general = require('./general');
const fs = require('fs');
const path = require('path');

const app = express();
app.use(bodyParser.json());

const SECRET_KEY = 'your-secret-key-here';
const usersFile = path.join(__dirname, 'users.json');

// Initialize users.json if it doesn't exist
if (!fs.existsSync(usersFile)) {
  fs.writeFileSync(usersFile, JSON.stringify({}));
}

// Middleware to verify JWT token
const authenticateToken = (req, res, next) => {
  const token = req.headers['authorization']?.split(' ')[1];
  if (!token) return res.status(401).json({ message: 'Access token required' });
  
  jwt.verify(token, SECRET_KEY, (err, user) => {
    if (err) return res.status(403).json({ message: 'Invalid token' });
    req.user = user;
    next();
  });
};

// Task 2: Get all books
app.get('/', (req, res) => {
  general.getAllBooks()
    .then(books => res.status(200).json(books))
    .catch(err => res.status(500).json({ message: 'Error retrieving books' }));
});

// Task 3: Get books by ISBN
app.get('/isbn/:isbn', (req, res) => {
  general.getBookByISBN(req.params.isbn)
    .then(book => {
      if (book) res.status(200).json(book);
      else res.status(404).json({ message: 'Book not found' });
    })
    .catch(err => res.status(500).json({ message: 'Error retrieving book' }));
});

// Task 4: Get books by author
app.get('/author/:author', (req, res) => {
  general.getBooksByAuthor(req.params.author)
    .then(books => res.status(200).json(books))
    .catch(err => res.status(500).json({ message: 'Error retrieving books' }));
});

// Task 5: Get books by title
app.get('/title/:title', (req, res) => {
  general.getBooksByTitle(req.params.title)
    .then(books => res.status(200).json(books))
    .catch(err => res.status(500).json({ message: 'Error retrieving books' }));
});

// Task 6: Get book reviews
app.get('/review/:isbn', (req, res) => {
  general.getReviews(req.params.isbn)
    .then(reviews => res.status(200).json(reviews))
    .catch(err => res.status(500).json({ message: 'Book not found' }));
});

// Task 7: Register user
app.post('/register', (req, res) => {
  const { username, password } = req.body;
  
  if (!username || !password) {
    return res.status(400).json({ message: 'Username and password required' });
  }
  
  try {
    const users = JSON.parse(fs.readFileSync(usersFile, 'utf8'));
    
    if (users[username]) {
      return res.status(409).json({ message: 'User already exists' });
    }
    
    users[username] = { password };
    fs.writeFileSync(usersFile, JSON.stringify(users, null, 2));
    res.status(201).json({ message: 'User successfully registered' });
  } catch (err) {
    res.status(500).json({ message: 'Error registering user' });
  }
});

// Task 8: Login user
app.post('/login', (req, res) => {
  const { username, password } = req.body;
  
  if (!username || !password) {
    return res.status(400).json({ message: 'Username and password required' });
  }
  
  try {
    const users = JSON.parse(fs.readFileSync(usersFile, 'utf8'));
    
    if (!users[username] || users[username].password !== password) {
      return res.status(401).json({ message: 'Invalid credentials' });
    }
    
    const token = jwt.sign({ username }, SECRET_KEY);
    res.status(200).json({ message: 'Login successful', token });
  } catch (err) {
    res.status(500).json({ message: 'Error logging in' });
  }
});

// Task 9: Add/Update review
app.post('/review/:isbn', authenticateToken, (req, res) => {
  const { review } = req.body;
  
  if (!review) {
    return res.status(400).json({ message: 'Review text required' });
  }
  
  general.addReview(req.params.isbn, req.user.username, review)
    .then(reviews => res.status(200).json({ 
      message: 'Review added/updated successfully',
      reviews 
    }))
    .catch(err => res.status(404).json({ message: 'Book not found' }));
});

// Task 10: Delete review
app.delete('/review/:isbn', authenticateToken, (req, res) => {
  general.deleteReview(req.params.isbn, req.user.username)
    .then(() => res.status(200).json({ message: 'Review successfully deleted' }))
    .catch(err => res.status(404).json({ message: 'Book or review not found' }));
});

const PORT = 5000;
app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});