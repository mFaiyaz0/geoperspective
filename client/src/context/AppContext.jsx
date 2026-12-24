import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import api from '../services/api.js';

export const WEIGHT_META = [
  { key: 'emergingTrends', label: 'Emerging Trends', hint: 'Velocity and novelty of a developing cluster' },
  { key: 'expertImpact', label: 'Expert Impact Ratings', hint: 'Severity and breadth of expert-assessed consequences' },
  { key: 'historicalPrecedent', label: 'Historical Precedent', hint: 'Strength of historical analogy and recurring patterns' },
  { key: 'regionalProximity', label: 'Regional Proximity', hint: 'Salience for the persona’s priority regions' },
  { key: 'humanitarianImpact', label: 'Humanitarian Impact', hint: 'Human cost, displacement and civilian exposure' },
];

const NEUTRAL_WEIGHTS = { emergingTrends: 50, expertImpact: 50, historicalPrecedent: 50, regionalProximity: 50, humanitarianImpact: 50 };

const DEFAULT_PERSONA_WEIGHTS = {
  'International Relations Scholar': { emergingTrends: 60, expertImpact: 78, historicalPrecedent: 85, regionalProximity: 60, humanitarianImpact: 55 },
  'Climate Change Researcher': { emergingTrends: 75, expertImpact: 72, historicalPrecedent: 55, regionalProximity: 55, humanitarianImpact: 82 },
  'Peace Advocate': { emergingTrends: 55, expertImpact: 50, historicalPrecedent: 70, regionalProximity: 50, humanitarianImpact: 95 },
  Economist: { emergingTrends: 65, expertImpact: 70, historicalPrecedent: 60, regionalProximity: 60, humanitarianImpact: 40 },
  'National Security Analyst': { emergingTrends: 82, expertImpact: 85, historicalPrecedent: 80, regionalProximity: 82, humanitarianImpact: 45 },
};

const AppContext = createContext(null);

const readStored = (key) => {
  try {
    return window.localStorage.getItem(key);
  } catch {
    return null;
  }
};
const writeStored = (key, value) => {
  try {
    if (value === null || value === undefined) window.localStorage.removeItem(key);
    else window.localStorage.setItem(key, value);
  } catch {
    /* storage is optional */
  }
};

export function AppProvider({ children }) {
  const [theme, setTheme] = useState(() => readStored('gp-theme') || 'light');
  const [personas, setPersonas] = useState([]);
  const [personasLoading, setPersonasLoading] = useState(true);
  const [personasError, setPersonasError] = useState(null);
  const [currentPersonaId, setCurrentPersonaId] = useState(() => readStored('gp-persona'));
  const [weights, setWeights] = useState(NEUTRAL_WEIGHTS);
  const [savingState, setSavingState] = useState('idle');
  const [personalizationEnabled, setPersonalizationEnabledState] = useState(() => readStored('gp-personalization') !== 'off');
  const [events, setEvents] = useState([]);
  const [eventMeta, setEventMeta] = useState(null);
  const [eventsLoading, setEventsLoading] = useState(true);
  const [eventsError, setEventsError] = useState(null);
  const [refreshNonce, setRefreshNonce] = useState(0);
  const saveTimer = useRef(null);
  const savedStateTimer = useRef(null);

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    writeStored('gp-theme', theme);
    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute('content', theme === 'light' ? '#FFFFFF' : '#1C1D1A');
  }, [theme]);

  const currentPersona = useMemo(
    () => personas.find((persona) => persona.id === currentPersonaId) || null,
    [personas, currentPersonaId]
  );

  const loadPersonas = useCallback(async (preferredId) => {
    setPersonasLoading(true);
    setPersonasError(null);
    try {
      const res = await api.getPersonas();
      const list = res.personas || [];
      setPersonas(list);
      const stored = preferredId || readStored('gp-persona');
      const chosen = list.find((p) => p.id === stored) || list.find((p) => p.isPredefined) || list[0];
      if (chosen) {
        setCurrentPersonaId(chosen.id);
        writeStored('gp-persona', chosen.id);
        setWeights({ ...NEUTRAL_WEIGHTS, ...chosen.weights });
      }
      return list;
    } catch (error) {
      setPersonasError(error.message);
      return [];
    } finally {
      setPersonasLoading(false);
    }
  }, []);

  useEffect(() => {
    loadPersonas();
  }, [loadPersonas]);

  const persistWeights = useCallback(
    (personaId, nextWeights) => {
      if (!personaId) return;
      if (saveTimer.current) clearTimeout(saveTimer.current);
      setSavingState('saving');
      saveTimer.current = setTimeout(async () => {
        try {
          const res = await api.updatePersona(personaId, { weights: nextWeights });
          setPersonas((prev) => prev.map((p) => (p.id === res.persona.id ? res.persona : p)));
          setSavingState('saved');
          if (savedStateTimer.current) clearTimeout(savedStateTimer.current);
          savedStateTimer.current = setTimeout(() => setSavingState('idle'), 2200);
        } catch {
          setSavingState('error');
        }
      }, 450);
    },
    []
  );

  const selectPersona = useCallback(
    (id) => {
      const persona = personas.find((p) => p.id === id);
      if (!persona) return;
      if (saveTimer.current) clearTimeout(saveTimer.current);
      setCurrentPersonaId(persona.id);
      writeStored('gp-persona', persona.id);
      setWeights({ ...NEUTRAL_WEIGHTS, ...persona.weights });
      setSavingState('idle');
    },
    [personas]
  );

  const setWeight = useCallback(
    (key, value) => {
      const next = { ...weights, [key]: Number(value) };
      setWeights(next);
      persistWeights(currentPersonaId, next);
    },
    [weights, currentPersonaId, persistWeights]
  );

  const resetWeights = useCallback(() => {
    if (!currentPersona) return;
    const next = DEFAULT_PERSONA_WEIGHTS[currentPersona.name] || currentPersona.weights || NEUTRAL_WEIGHTS;
    const clean = { ...NEUTRAL_WEIGHTS, ...next };
    setWeights(clean);
    persistWeights(currentPersona.id, clean);
  }, [currentPersona, persistWeights]);

  const setPersonalizationEnabled = useCallback((enabled) => {
    setPersonalizationEnabledState(Boolean(enabled));
    writeStored('gp-personalization', enabled ? 'on' : 'off');
  }, []);

  const createPersona = useCallback(async (payload) => {
    const res = await api.createPersona(payload);
    const persona = res.persona;
    setPersonas((prev) => [...prev, persona]);
    setCurrentPersonaId(persona.id);
    writeStored('gp-persona', persona.id);
    setWeights({ ...NEUTRAL_WEIGHTS, ...persona.weights });
    return persona;
  }, []);

  const deletePersona = useCallback(
    async (id) => {
      await api.deletePersona(id);
      setPersonas((prev) => {
        const remaining = prev.filter((p) => p.id !== id);
        if (id === currentPersonaId) {
          const fallback = remaining.find((p) => p.isPredefined) || remaining[0];
          if (fallback) {
            setCurrentPersonaId(fallback.id);
            writeStored('gp-persona', fallback.id);
            setWeights({ ...NEUTRAL_WEIGHTS, ...fallback.weights });
          }
        }
        return remaining;
      });
    },
    [currentPersonaId]
  );

  const toggleSavedScenario = useCallback(
    async (scenarioId) => {
      if (!currentPersona) return false;
      const saved = currentPersona.savedScenarios || [];
      const exists = saved.includes(scenarioId);
      const next = exists ? saved.filter((id) => id !== scenarioId) : [...saved, scenarioId];
      const res = await api.updatePersona(currentPersona.id, { savedScenarios: next });
      setPersonas((prev) => prev.map((p) => (p.id === res.persona.id ? res.persona : p)));
      return !exists;
    },
    [currentPersona]
  );

  const resetDataVector = useCallback(async () => {
    if (!currentPersona) return null;
    const res = await api.updatePersona(currentPersona.id, {
      dataVector: { topics: [], regions: [], readingDepth: 'brief', preferredLanguages: [], interactionSignals: 0 },
    });
    setPersonas((prev) => prev.map((p) => (p.id === res.persona.id ? res.persona : p)));
    return res.persona;
  }, [currentPersona]);

  useEffect(() => {
    let cancelled = false;
    const timer = setTimeout(async () => {
      setEventsLoading(true);
      setEventsError(null);
      try {
        const params =
          personalizationEnabled && currentPersonaId
            ? { personaId: currentPersonaId, weights: JSON.stringify(weights) }
            : { personalization: 'false' };
        const res = await api.getEvents(params);
        if (!cancelled) {
          setEvents(res.events || []);
          setEventMeta(res.meta || null);
        }
      } catch (error) {
        if (!cancelled) setEventsError(error.message);
      } finally {
        if (!cancelled) setEventsLoading(false);
      }
    }, 260);
    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [currentPersonaId, weights, personalizationEnabled, refreshNonce]);

  const refreshEvents = useCallback(() => setRefreshNonce((n) => n + 1), []);
  const toggleTheme = useCallback(() => setTheme((t) => (t === 'dark' ? 'light' : 'dark')), []);

  const value = useMemo(
    () => ({
      theme,
      toggleTheme,
      personas,
      personasLoading,
      personasError,
      reloadPersonas: loadPersonas,
      currentPersona,
      currentPersonaId,
      selectPersona,
      weights,
      setWeight,
      resetWeights,
      savingState,
      personalizationEnabled,
      setPersonalizationEnabled,
      events,
      eventMeta,
      eventsLoading,
      eventsError,
      refreshEvents,
      createPersona,
      deletePersona,
      toggleSavedScenario,
      resetDataVector,
    }),
    [
      theme, toggleTheme, personas, personasLoading, personasError, loadPersonas, currentPersona, currentPersonaId,
      selectPersona, weights, setWeight, resetWeights, savingState, personalizationEnabled, setPersonalizationEnabled,
      events, eventMeta, eventsLoading, eventsError, refreshEvents, createPersona, deletePersona, toggleSavedScenario, resetDataVector,
    ]
  );

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used inside AppProvider');
  return ctx;
}
