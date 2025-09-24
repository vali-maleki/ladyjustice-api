const { Pool } = require('pg');

const pool = new Pool({
  connectionString: "postgresql://postgres:test1234@localhost:5432/ladyjustice"
});

console.log("PG Pool created with:", "postgresql://postgres:test1234@localhost:5432/ladyjustice");

module.exports = { pool };
