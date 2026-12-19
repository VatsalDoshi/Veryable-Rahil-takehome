const { Database } = require('sqlite3');

let db;

function open() {
  return new Promise((resolve, reject) => {
    db = new Database(process.env.DB_PATH || './store.db', error => {
      if (error) {
        db = undefined;
        reject(error);
      } else {
        resolve();
      }
    });
  });
}

function query(sql, values = []) {
  return new Promise((resolve, reject) => {
    db.all(sql, values, (error, rows) => error ? reject(error) : resolve(rows));
  });
}

// The driver binds this callback to the statement that performed the insert.
const insert = (sql, values = []) =>
  new Promise((resolve, reject) => {
    db.run(sql, values, function (error) {
      if (error) return reject(error);
      resolve(this.lastID);
    });
  });

async function close() {
  if (!db) return;
  await new Promise((resolve, reject) => {
    db.close(error => error ? reject(error) : resolve());
  });
  db = undefined;
}

module.exports = { open, query, insert, close };
