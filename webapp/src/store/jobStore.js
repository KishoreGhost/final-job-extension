import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import db from '../utils/db';

const STATUSES = ['saved', 'applied', 'interview', 'offer', 'rejected'];

export const useJobStore = create(
  persist(
    (set, get) => ({
      jobs: [],
      loading: false,

      loadJobs: async () => {
        set({ loading: true });
        try {
          const jobs = await db.jobs.orderBy('appliedAt').reverse().toArray();
          set({ jobs, loading: false });
        } catch {
          set({ loading: false });
        }
      },

      addJob: async (jobData) => {
        const id = await db.jobs.add({
          company: jobData.company || '',
          role: jobData.role || '',
          location: jobData.location || '',
          salary: jobData.salary || '',
          url: jobData.url || '',
          status: jobData.status || 'saved',
          notes: jobData.notes || '',
          appliedAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
          tags: jobData.tags || [],
        });
        const job = await db.jobs.get(id);
        set(state => ({ jobs: [job, ...state.jobs] }));
        return job;
      },

      updateJob: async (id, updates) => {
        const withTimestamp = { ...updates, updatedAt: new Date().toISOString() };
        await db.jobs.update(id, withTimestamp);
        set(state => ({
          jobs: state.jobs.map(j => j.id === id ? { ...j, ...withTimestamp } : j),
        }));
      },

      moveJob: async (id, newStatus) => {
        await get().updateJob(id, { status: newStatus });
      },

      deleteJob: async (id) => {
        await db.jobs.delete(id);
        set(state => ({ jobs: state.jobs.filter(j => j.id !== id) }));
      },

      getByStatus: (status) => {
        return get().jobs.filter(j => j.status === status);
      },

      getStats: () => {
        const jobs = get().jobs;
        return {
          total: jobs.length,
          applied: jobs.filter(j => j.status === 'applied').length,
          interviews: jobs.filter(j => j.status === 'interview').length,
          offers: jobs.filter(j => j.status === 'offer').length,
          saved: jobs.filter(j => j.status === 'saved').length,
        };
      },
    }),
    { name: 'jobfill-jobs-meta' }
  )
);

export { STATUSES };
