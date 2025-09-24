const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');
const authRoutes = require('./src/auth.routes');


const path = require("path");


dotenv.config({ 
  path: path.resolve(__dirname, ".env"), 
  override: true 
});

console.log("Loaded from dotenv:", process.env.PG_URI);




const app = express();
app.use(cors({ origin: true, credentials: true }));
app.use(express.json());

app.use('/api/auth', authRoutes);

app.get('/', (_req, res) => res.json({ ok: true }));

const port = process.env.PORT || 4000;
app.listen(port, () => console.log(`API running on http://localhost:${port}`));
