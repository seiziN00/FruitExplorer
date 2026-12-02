import pool from '../config/database.js';

// Registrar una nueva consulta de usuario (escaneo TFLite o búsqueda manual)
export const createQueryLog = async (req, res) => {
  try {
    const { fruit_id, detection_method, used_tts, location_zone } = req.body;

    if (!fruit_id || !detection_method) {
      return res.status(400).json({
        error: 'Faltan campos obligatorios (fruit_id, detection_method)'
      });
    }

    const query = `
      INSERT INTO query_logs (fruit_id, metodo_deteccion, tts_usado, ubicacion_zona) 
      VALUES (?, ?, ?, ?)
    `;

    const [result] = await pool.execute(query, [
      fruit_id,
      detection_method,
      used_tts || false,
      location_zone || 'Desconocida'
    ]);

    res.status(201).json({
      message: 'Consulta registrada exitosamente',
      logId: result.insertId
    });
  } catch (error) {
    console.error('Error al registrar la consulta:', error);
    res.status(500).json({ error: 'Error interno del servidor' });
  }
};

// Obtener todos los registros de consulta con el nombre de la fruta
export const getAllLogs = async (req, res) => {
  try {
    const [rows] = await pool.query(`
      SELECT ql.id, ql.timestamp, ql.metodo_deteccion, ql.tts_usado, ql.ubicacion_zona,
             f.id as fruit_id, f.nombre as fruit_name
      FROM query_logs ql
      JOIN frutas f ON ql.fruit_id = f.id
      ORDER BY ql.timestamp DESC
    `);
    res.json(rows);
  } catch (error) {
    console.error('Error al obtener los registros de consulta:', error);
    res.status(500).json({ error: 'Error interno del servidor' });
  }
};

// Obtener estadísticas de uso (frutas más consultadas, preferencias de los usuarios)
export const getLogStats = async (req, res) => {
  try {
    const [fruitStats] = await pool.query(`
      SELECT f.id as fruit_id, f.nombre as fruit_name, COUNT(ql.id) as total_consultas
      FROM query_logs ql
      JOIN frutas f ON ql.fruit_id = f.id
      GROUP BY f.id, f.nombre
      ORDER BY total_consultas DESC
    `);

    const [methodStats] = await pool.query(`
      SELECT metodo_deteccion, COUNT(*) as total
      FROM query_logs
      GROUP BY metodo_deteccion
      ORDER BY total DESC
    `);

    const [ttsStats] = await pool.query(`
      SELECT tts_usado, COUNT(*) as total
      FROM query_logs
      GROUP BY tts_usado
    `);

    const [locationStats] = await pool.query(`
      SELECT ubicacion_zona, COUNT(*) as total
      FROM query_logs
      GROUP BY ubicacion_zona
      ORDER BY total DESC
    `);

    res.json({
      frutas_mas_consultadas: fruitStats,
      metodos_deteccion: methodStats,
      uso_tts: ttsStats,
      ubicaciones: locationStats
    });
  } catch (error) {
    console.error('Error al obtener estadísticas de consulta:', error);
    res.status(500).json({ error: 'Error interno del servidor' });
  }
};
