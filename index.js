require('dotenv').config();
const express = require('express');
const cors = require('cors');
const bodyParser = require('body-parser');
const dns = require('dns');
const app = express();

// Basic Configuration
const port = process.env.PORT || 3000;

// In-memory "database"
let urls = [];
let counter = 1;

app.use(cors());
app.use(bodyParser.urlencoded({ extended: false }));
app.use('/public', express.static(`${process.cwd()}/public`));

// Root route
app.get('/', function (req, res) {
  res.sendFile(process.cwd() + '/views/index.html');
});

// First API endpoint
app.get('/api/hello', function (req, res) {
  res.json({ greeting: 'hello API' });
});

// POST endpoint to shorten URLs
app.post('/api/shorturl', (req, res) => {
  const originalUrl = req.body.url;
  let hostname;

  // Check for valid URL format
  try {
    hostname = new URL(originalUrl).hostname;
  } catch (err) {
    return res.json({ error: 'invalid url' });
  }

  // Validate the domain using DNS lookup
  dns.lookup(hostname, (err) => {
    if (err) return res.json({ error: 'invalid url' });

    // Check if already exists
    const existing = urls.find((u) => u.original_url === originalUrl);
    if (existing) return res.json(existing);

    // Otherwise, create new entry
    const newEntry = {
      original_url: originalUrl,
      short_url: counter,
    };
    urls.push(newEntry);
    counter++;

    res.json(newEntry);
  });
});

// GET endpoint to redirect short URLs
app.get('/api/shorturl/:short_url', (req, res) => {
  const id = parseInt(req.params.short_url);
  const found = urls.find((u) => u.short_url === id);

  if (found) {
    return res.redirect(found.original_url);
  } else {
    res.json({ error: 'No short URL found' });
  }
});

app.listen(port, function () {
  console.log(`Listening on port ${port}`);
});
