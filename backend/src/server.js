import express from 'express';
import cors from 'cors';
import { env } from './config/env.js';
import fruitRoutes from './routes/fruitRoutes.js';
import logRoutes from './routes/logRoutes.js';

const app = express();
const PORT = env.port;

// Middlewares
app.use(cors());
app.use(express.json());

// Montaje de Rutas
app.use('/api/fruits', fruitRoutes);
app.use('/api/logs', logRoutes);

// Ruta de comprobación de estado
app.get('/', (req, res) => {
  res.json({ message: 'API de FruitExplorer funcionando correctamente 🚀' });
});

app.listen(PORT, () => {
  console.log(`Servidor Express corriendo en el puerto ${PORT}`);
});