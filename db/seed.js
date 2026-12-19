const { query }  = require('./query');

const createOperators = async () => {
    await query( 
        `
            CREATE TABLE IF NOT EXISTS operators (
                id INTEGER PRIMARY KEY NOT NULL
                , "firstName" TEXT
                , "lastName" TEXT NOT NULL
                , "createdAt" DATE DEFAULT CURRENT_TIMESTAMP
            );
        `
    );
}

async function seed() {
  await query('PRAGMA foreign_keys = ON');
  const [settings] = await query('PRAGMA foreign_keys');
  if (settings.foreign_keys !== 1) throw new Error('Foreign keys unavailable');

  await createOperators();
  await query(`
    CREATE TABLE IF NOT EXISTS businesses (
      id INTEGER PRIMARY KEY,
      name TEXT NOT NULL,
      addressLine1 TEXT NOT NULL,
      addressLine2 TEXT,
      city TEXT NOT NULL,
      state TEXT NOT NULL,
      zip TEXT NOT NULL,
      createdAt DATE NOT NULL DEFAULT CURRENT_TIMESTAMP
    );
  `);
  await query(`
    CREATE TABLE IF NOT EXISTS ops (
      id INTEGER PRIMARY KEY,
      operatorId INTEGER NOT NULL REFERENCES operators(id),
      businessId INTEGER NOT NULL REFERENCES businesses(id),
      title TEXT NOT NULL,
      payCents INTEGER NOT NULL
        CHECK (typeof(payCents) = 'integer' AND payCents >= 0),
      startTime TEXT NOT NULL,
      endTime TEXT NOT NULL,
      createdAt DATE NOT NULL DEFAULT CURRENT_TIMESTAMP,
      CHECK (endTime > startTime),
      CHECK (substr(startTime, 1, 10) = substr(endTime, 1, 10))
    );
  `);
  await query(`
    CREATE INDEX IF NOT EXISTS idx_ops_operator_start
      ON ops (operatorId, startTime);
  `);
}

module.exports = { seed };
