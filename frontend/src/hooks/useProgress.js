import { useState, useEffect, useCallback } from 'react';
import { progressService } from '../services/api';

export function useProgress() {
  const [progress, setProgress] = useState([]);
  const [summary, setSummary] = useState(null);
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    try {
      const [all, sum] = await Promise.all([
        progressService.getAll(),
        progressService.getSummary(),
      ]);
      setProgress(all);
      setSummary(sum);
    } catch (e) {
      console.error('Error cargando progreso:', e);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { load(); }, [load]);

  // Devuelve el status de una lección específica por su id
  const getStatus = (lessonId) => {
    const found = progress.find(p => p.lesson_id === lessonId);
    return found?.status || 'not_started';
  };

  const update = async (lessonId, status, score = null, timeMinutes = null) => {
    await progressService.update(lessonId, status, score, timeMinutes);
    await load(); // recargar
  };

  return { progress, summary, loading, getStatus, update, reload: load };
}
