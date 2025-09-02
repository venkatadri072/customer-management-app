const express = require('express');
const cors = require('cors');
const db = require('./db'); // Your SQLite setup (db.js)
const app = express();

app.use(cors());
app.use(express.json());

// --- Customer Routes ---

// Create a new customer
app.post('/api/customers', (req, res) => {
  const { first_name, last_name, phone_number } = req.body;
  const sql = 'INSERT INTO customers (first_name, last_name, phone_number) VALUES (?, ?, ?)';
  const params = [first_name, last_name, phone_number];
  db.run(sql, params, function(err) {
    if (err) {
      res.status(400).json({ error: err.message });
      return;
    }
    res.json({ id: this.lastID });
  });
});

// Get all customers with optional search, sort, pagination
app.get('/api/customers', (req, res) => {
  let { search, sort = 'id', order = 'ASC', page = 1, limit = 10 } = req.query;
  page = parseInt(page);
  limit = parseInt(limit);
  const offset = (page - 1) * limit;

  let baseSql = 'SELECT * FROM customers';
  let countSql = 'SELECT COUNT(*) as count FROM customers';
  let params = [];

  if (search) {
    search = `%${search}%`;
    baseSql += ' WHERE first_name LIKE ? OR last_name LIKE ? OR phone_number LIKE ?';
    countSql += ' WHERE first_name LIKE ? OR last_name LIKE ? OR phone_number LIKE ?';
    params.push(search, search, search);
  }

  baseSql += ` ORDER BY ${sort} ${order} LIMIT ? OFFSET ?`;
  params.push(limit, offset);

  db.all(countSql, params.slice(0, search ? 3 : 0), (err, countResult) => {
    if (err) {
      res.status(400).json({ error: err.message });
      return;
    }
    db.all(baseSql, params, (err, rows) => {
      if (err) {
        res.status(400).json({ error: err.message });
        return;
      }
      res.json({
        message: 'success',
        data: rows,
        total: countResult[0].count,
        page,
        limit,
      });
    });
  });
});

// Get single customer by ID
app.get('/api/customers/:id', (req, res) => {
  const sql = 'SELECT * FROM customers WHERE id = ?';
  const params = [req.params.id];
  db.get(sql, params, (err, row) => {
    if (err) {
      res.status(400).json({ error: err.message });
      return;
    }
    if (!row) {
      res.status(404).json({ error: 'Customer not found' });
      return;
    }
    res.json({ message: 'success', data: row });
  });
});

// Update a customer by ID
app.put('/api/customers/:id', (req, res) => {
  const { first_name, last_name, phone_number } = req.body;
  const sql = 'UPDATE customers SET first_name = ?, last_name = ?, phone_number = ? WHERE id = ?';
  const params = [first_name, last_name, phone_number, req.params.id];
  db.run(sql, params, function(err) {
    if (err) {
      res.status(400).json({ error: err.message });
      return;
    }
    if (this.changes === 0) {
      res.status(404).json({ error: 'Customer not found' });
      return;
    }
    res.json({ message: 'updated', changes: this.changes });
  });
});

// Delete a customer by ID
app.delete('/api/customers/:id', (req, res) => {
  const sql = 'DELETE FROM customers WHERE id = ?';
  const params = [req.params.id];
  db.run(sql, params, function(err) {
    if (err) {
      res.status(400).json({ error: err.message });
      return;
    }
    if (this.changes === 0) {
      res.status(404).json({ error: 'Customer not found' });
      return;
    }
    res.json({ message: 'deleted', changes: this.changes });
  });
});

// --- Address Routes ---

// Add new address for a specific customer
app.post('/api/customers/:id/addresses', (req, res) => {
  const customer_id = req.params.id;
  const { address_details, city, state, pin_code } = req.body;
  const sql = `
    INSERT INTO addresses (customer_id, address_details, city, state, pin_code)
    VALUES (?, ?, ?, ?, ?)`;
  const params = [customer_id, address_details, city, state, pin_code];
  db.run(sql, params, function(err) {
    if (err) {
      res.status(400).json({ error: err.message });
      return;
    }
    res.json({ id: this.lastID });
  });
});

// Get all addresses for a specific customer
app.get('/api/customers/:id/addresses', (req, res) => {
  const sql = 'SELECT * FROM addresses WHERE customer_id = ?';
  const params = [req.params.id];
  db.all(sql, params, (err, rows) => {
    if (err) {
      res.status(400).json({ error: err.message });
      return;
    }
    res.json({ message: 'success', data: rows });
  });
});

// Update a specific address by address ID
app.put('/api/addresses/:addressId', (req, res) => {
  const { address_details, city, state, pin_code } = req.body;
  const sql = `
    UPDATE addresses
    SET address_details = ?, city = ?, state = ?, pin_code = ?
    WHERE id = ?`;
  const params = [address_details, city, state, pin_code, req.params.addressId];
  db.run(sql, params, function(err) {
    if (err) {
      res.status(400).json({ error: err.message });
      return;
    }
    if (this.changes === 0) {
      res.status(404).json({ error: 'Address not found' });
      return;
    }
    res.json({ message: 'updated', changes: this.changes });
  });
});

// Delete a specific address by address ID
app.delete('/api/addresses/:addressId', (req, res) => {
  const sql = 'DELETE FROM addresses WHERE id = ?';
  const params = [req.params.addressId];
  db.run(sql, params, function(err) {
    if (err) {
      res.status(400).json({ error: err.message });
      return;
    }
    if (this.changes === 0) {
      res.status(404).json({ error: 'Address not found' });
      return;
    }
    res.json({ message: 'deleted', changes: this.changes });
  });
});

const PORT = 3000;
app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});
