import express from 'express';
import cors from 'cors';
import felhasznaloRoutes from './routes/Felhasznalo.js';
import 'dotenv/config';
import dbConfig from './dbconfig.js';
import teendoRoutes from './routes/Teendo.js';

const app = express();
const PORT = process.env.PORT || 4000;

app.use(cors());
app.use(express.json());

app.set('dbConfig', dbConfig);

app.use('/felhasznalo', felhasznaloRoutes);
app.use('/todo', teendoRoutes);

app.listen(PORT, () => {
    console.log(`Server is running on port ${PORT}`);
});