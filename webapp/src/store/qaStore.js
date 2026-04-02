import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import db from '../utils/db';

export const useQAStore = create(
  persist(
    (set, get) => ({
      pairs: [],
      loading: false,
      searchQuery: '',
      activeCategory: 'all',

      // Load from IndexedDB
      loadPairs: async () => {
        set({ loading: true });
        try {
          const pairs = await db.qa_pairs.orderBy('createdAt').reverse().toArray();
          set({ pairs, loading: false });
        } catch {
          set({ loading: false });
        }
      },

      addPair: async (question, answer, category = 'custom', keywords = []) => {
        const autoKeywords = keywords.length ? keywords : extractKeywords(question);
        const id = await db.qa_pairs.add({
          question,
          answer,
          category,
          keywords: autoKeywords,
          createdAt: new Date().toISOString(),
          usedCount: 0,
        });
        const pair = await db.qa_pairs.get(id);
        set(state => ({ pairs: [pair, ...state.pairs] }));
        return pair;
      },

      updatePair: async (id, updates) => {
        await db.qa_pairs.update(id, updates);
        set(state => ({
          pairs: state.pairs.map(p => p.id === id ? { ...p, ...updates } : p),
        }));
      },

      deletePair: async (id) => {
        await db.qa_pairs.delete(id);
        set(state => ({ pairs: state.pairs.filter(p => p.id !== id) }));
      },

      incrementUsed: async (id) => {
        const pair = await db.qa_pairs.get(id);
        if (pair) {
          await db.qa_pairs.update(id, { usedCount: (pair.usedCount || 0) + 1 });
          set(state => ({
            pairs: state.pairs.map(p => p.id === id ? { ...p, usedCount: (p.usedCount || 0) + 1 } : p),
          }));
        }
      },

      setSearch: (q) => set({ searchQuery: q }),
      setCategory: (cat) => set({ activeCategory: cat }),

      getFiltered: () => {
        const { pairs, searchQuery, activeCategory } = get();
        return pairs.filter(p => {
          const matchCat = activeCategory === 'all' || p.category === activeCategory;
          const q = searchQuery.toLowerCase();
          const matchSearch = !q
            || p.question.toLowerCase().includes(q)
            || p.answer.toLowerCase().includes(q)
            || (p.keywords || []).some(k => k.includes(q));
          return matchCat && matchSearch;
        });
      },

      importBulk: async (pairs) => {
        const rows = pairs.map(p => ({
          question: p.question || '',
          answer: p.answer || '',
          category: p.category || 'custom',
          keywords: p.keywords || extractKeywords(p.question || ''),
          createdAt: new Date().toISOString(),
          usedCount: 0,
        }));
        await db.qa_pairs.bulkAdd(rows);
        await get().loadPairs();
      },
    }),
    { name: 'jobfill-qa-meta' }
  )
);

function extractKeywords(text) {
  const stopWords = new Set(['a','an','the','is','are','was','were','be','been','being',
    'have','has','had','do','does','did','will','would','could','should','may','might',
    'shall','can','need','dare','ought','used','and','or','but','if','in','on','at',
    'to','for','of','with','by','from','about','as','into','through','during','before',
    'after','above','below','between','out','off','over','under','again','then','once',
    'here','there','why','how','all','both','each','few','more','most','other','some',
    'such','no','nor','not','only','own','same','so','than','too','very','just','what',
    'which','who','whom','this','that','these','those','i','me','my','we','our','you',
    'your','he','she','it','they','them','their','its']);

  return text
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, '')
    .split(/\s+/)
    .filter(w => w.length > 2 && !stopWords.has(w))
    .slice(0, 8);
}
