import express from 'express';
import {
  createQueryLog,
  getAllLogs,
  getLogStats
} from '../controllers/logController.js';

const router = express.Router();

// POST /api/logs - Registrar una consulta de usuario
router.post('/', createQueryLog);

// GET /api/logs - Obtener todos los registros de consulta con nombre de fruta
router.get('/', getAllLogs);

// GET /api/logs/stats - Obtener estadísticas de uso y preferencias
router.get('/stats', getLogStats);

export default router;
