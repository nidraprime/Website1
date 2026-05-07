const express = require("express");
const session = require("express-session");
const bodyParser = require("body-parser");
const sqlite3 = require("sqlite3").verbose();

const app = express();


app.use(bodyParser.urlencoded({ extended: true }));
app.use(express.static("public"));

app.use(session({
  secret: "nidraprime_secret",
  resave: false,
  saveUninitialized: true
}));
const db = new sqlite3.Database("./database.db");
// ================= DATABASE =================
db.run(`
CREATE TABLE IF NOT EXISTS products (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  modelname TEXT,
  size TEXT,
  thickness TEXT,
  price INTEGER,
  overview TEXT,
  category TEXT,
  image TEXT
)
`);

db.get("SELECT COUNT(*) AS count FROM products", (err, row) => {
  if (row.count === 0) {
const products = [
 ["Apex","35x72","5","3000","Medium Support Ortho mattress","Ortho Series","/images/mattress1.png"],
 ["Prime","35x72","5","4000","Medium Support BondoFoam","Ortho Series","/images/mattress2.png"],
 ["Varito","35x72","6","4500","Medium Support BondoFoam","Ortho Series","/images/mattress3.png"],
 ["Royal","35x72","5","6200","Heavy Support BondoHR","Ortho Series","/images/mattress1.png"],
 ["Delux","35x72","6","6800","Heavy Support BondoHR","Ortho Series","/images/mattress2.png"],
 ["Diamond","35x72","5","5500","Soft Feel Mattress","Comfort Series","/images/mattress3.png"],
 ["Super Diamond","35x72","6","6500","Soft Feel Mattress","Comfort Series","/images/mattress1.png"],
 ["Glory","35x72","6","5500","Dual Feel Mattress","Premium Series","/images/mattress2.png"]
];

products.forEach(p => {
  db.run(`INSERT INTO products 
  (modelname,size,thickness,price,overview,category,image)
  VALUES (?,?,?,?,?,?,?)`, p);
});
 console.log("✅ Default products inserted");
  } else {
    console.log("ℹ️ Products already exist, skipping insert");
  }
});
app.get("/api/products", (req, res) => {
  db.all("SELECT * FROM products", (err, rows) => {
    if (err) return res.json([]);
    res.json(rows);
  });
});



db.serialize(() => {
  db.run(`CREATE TABLE IF NOT EXISTS admins (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    username TEXT,
    password TEXT
  )`);

  db.run(`CREATE TABLE IF NOT EXISTS customers (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT,
    mobile TEXT,
    password TEXT
  )`);

  db.run(`CREATE TABLE IF NOT EXISTS purchases (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    customer_id INTEGER,
    product TEXT,
    price TEXT,
    purchase_date TEXT,
    warranty TEXT
  )`);
  db.run(`CREATE TABLE IF NOT EXISTS service_requests (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    purchase_id INTEGER,
    status TEXT DEFAULT 'Pending'
  )`);
  // create default admin
  db.run(`INSERT OR IGNORE INTO admins (id, username, password) VALUES (1, 'admin', 'admin123')`);

});
// Insert test customer (only if not exists)
db.run(`
  INSERT OR IGNORE INTO customers (id, name, mobile, password)
  VALUES (1, 'Test User', '9999999999', '1234')
`);
app.post("/request-service", express.json(), (req, res) => {
  const { purchaseId } = req.body;

  db.run("INSERT INTO service_requests (purchase_id) VALUES (?)",
    [purchaseId],
    () => res.sendStatus(200)
  );
});



// ================= ADMIN LOGIN =================

app.post("/admin-login", (req, res) => {
  const { username, password } = req.body;

  db.get("SELECT * FROM admins WHERE username=? AND password=?", [username, password], (err, row) => {
    if (row) {
      req.session.admin = true;
      res.redirect("/admin.html");
    } else {
      res.send("Login failed");
    }
  });
});

// ================= CUSTOMER LOGIN =================

app.post("/customer-login", (req, res) => {
  const { mobile, password } = req.body;

  db.get("SELECT * FROM customers WHERE mobile=? AND password=?", [mobile, password], (err, row) => {
    if (row) {
      req.session.customer = row;
      res.redirect("/customer.html");
    } else {
      res.send("Login failed");
    }
  });
});

// ================= ADMIN ACTIONS =================

app.post("/add-customer", (req, res) => {
  if (!req.session.admin) return res.send("Not authorized");

  const { name, mobile, password } = req.body;
  db.run("INSERT INTO customers (name, mobile, password) VALUES (?,?,?)",
    [name, mobile, password],
    () => res.redirect("/admin.html")
  );
});

app.post("/add-purchase", (req, res) => {
  if (!req.session.admin) return res.send("Not authorized");

  const { mobile, name, product, price, date, warranty } = req.body;

  db.get("SELECT id FROM customers WHERE mobile=?", [mobile], (err, row) => {

    if (row) {
      insertPurchase(row.id);
    } else {
      db.run("INSERT INTO customers (name, mobile, password) VALUES (?,?,?)",
        [name || "Customer", mobile, "1234"], function () {
          insertPurchase(this.lastID);
        });
    }
  });

  function insertPurchase(customerId) {
    db.run(
      `INSERT INTO purchases (customer_id, product, price, purchase_date, warranty)
       VALUES (?,?,?,?,?)`,
      [customerId, product, price, date, warranty],
      () => res.redirect("/admin.html")
    );
  }
});
// ================= VIEW DATA =================

app.get("/all-customers", (req, res) => {
  db.all("SELECT * FROM customers", (err, rows) => {
    res.json(rows);
  });
});

app.get("/customer-purchases", (req, res) => {
  if (!req.session.customer) return res.json([]);

  db.all("SELECT * FROM purchases WHERE customer_id = ?", [req.session.customer.id], (err, rows) => {
    res.json(rows);
  });
});

// ================= START =================
// ========== PRODUCTS ==========

// Add product (admin)
/* app.post("/add-product", (req, res) => {
  if (!req.session.admin) return res.send("Not authorized");

  const { name, price, specs, warranty } = req.body;

  db.run(
    "INSERT INTO products (name, price, specs, warranty) VALUES (?,?,?,?)",
    [name, price, specs, warranty],
    () => res.redirect("/admin.html")
  );
});
 */
// Get all products (public)
/* app.get("/all-products", (req, res) => {
  db.all("SELECT * FROM products", (err, rows) => {
    res.json(rows);
  });
}); */
// Get all purchases with customer name
app.get("/all-purchases", (req, res) => {
  const sql = `
    SELECT purchases.*, customers.name AS customer_name
    FROM purchases
    JOIN customers ON purchases.customer_id = customers.id
    ORDER BY purchases.id DESC
  `;

  db.all(sql, (err, rows) => {
    res.json(rows);
  });
});
app.get("/all-requests", (req, res) => {
  const sql = `
    SELECT service_requests.status, purchases.product, customers.name AS customer_name
    FROM service_requests
    JOIN purchases ON service_requests.purchase_id = purchases.id
    JOIN customers ON purchases.customer_id = customers.id
  `;

  db.all(sql, (err, rows) => res.json(rows));
});

app.listen(3000, () => {
  console.log("Running on http://localhost:3000");
});
