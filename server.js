import express from 'express';
import cors from 'cors';
import felhasznaloRoutes from './routes/Felhasznalo.js';
import 'dotenv/config';
import dbConfig from './dbconfig.js';

const app = express();
const PORT = process.env.PORT || 4000;

app.use(cors());
app.use(express.json());

app.set('dbConfig', dbConfig);

app.use('/felhasznalo', felhasznaloRoutes);

app.listen(PORT, () => {
    console.log(`Server is running on port ${PORT}`);
});