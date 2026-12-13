PRAGMA journal_mode=WAL;
CREATE TABLE IF NOT EXISTS users(id TEXT PRIMARY KEY,email TEXT UNIQUE NOT NULL,salt TEXT NOT NULL,password TEXT NOT NULL);
CREATE TABLE IF NOT EXISTS sessions(hash TEXT PRIMARY KEY,user_id TEXT REFERENCES users(id),expires INTEGER NOT NULL);
CREATE TABLE IF NOT EXISTS orders(id TEXT PRIMARY KEY,user_id TEXT REFERENCES users(id),subtotal INTEGER NOT NULL,discount INTEGER NOT NULL,total INTEGER NOT NULL,status TEXT CHECK(status IN ('pending','paid','revoked')),created INTEGER NOT NULL,coupon TEXT NOT NULL);
CREATE TABLE IF NOT EXISTS lines(order_id TEXT REFERENCES orders(id),slug TEXT,price INTEGER NOT NULL,PRIMARY KEY(order_id,slug));
CREATE TABLE IF NOT EXISTS grants(hash TEXT PRIMARY KEY,order_id TEXT REFERENCES orders(id),slug TEXT NOT NULL,expires INTEGER NOT NULL,remaining INTEGER NOT NULL);
CREATE TABLE IF NOT EXISTS audit(id INTEGER PRIMARY KEY,actor TEXT,action TEXT,subject TEXT,at INTEGER);

CREATE TABLE IF NOT EXISTS products(slug TEXT PRIMARY KEY,price_cents INTEGER NOT NULL CHECK(price_cents>0),metadata TEXT NOT NULL);

CREATE TABLE IF NOT EXISTS checkout_keys(user_id TEXT NOT NULL REFERENCES users(id),key TEXT NOT NULL,request_hash TEXT NOT NULL,order_id TEXT NOT NULL REFERENCES orders(id),PRIMARY KEY(user_id,key));
CREATE INDEX IF NOT EXISTS orders_by_user ON orders(user_id,created);
CREATE INDEX IF NOT EXISTS grants_by_order ON grants(order_id,slug);
CREATE INDEX IF NOT EXISTS sessions_by_expiry ON sessions(expires);
