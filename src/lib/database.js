import { supabase } from './supabase';

// Database helper functions that mimic Prisma's interface
// This makes the migration easier by keeping similar syntax

export const db = {
  // Admin operations
  admin: {
    findUnique: async ({ where }) => {
      const { data, error } = await supabase
        .from('Admin')
        .select('*')
        .eq('email', where.email)
        .single();

      if (error) return null;
      return data;
    },

    findMany: async (options = {}) => {
      let query = supabase.from('Admin').select('*');

      if (options.include?.department) {
        query = supabase.from('Admin').select(`
          *,
          department:Department(*)
        `);
      }

      const { data, error } = await query;
      return error ? [] : data;
    },

    create: async ({ data }) => {
      const { data: result, error } = await supabase
        .from('Admin')
        .insert(data)
        .select()
        .single();

      if (error) throw error;
      return result;
    },

    update: async ({ where, data }) => {
      const { data: result, error } = await supabase
        .from('Admin')
        .update(data)
        .eq('id', where.id)
        .select()
        .single();

      if (error) throw error;
      return result;
    },

    delete: async ({ where }) => {
      const { data, error } = await supabase
        .from('Admin')
        .delete()
        .eq('id', where.id)
        .select()
        .single();

      if (error) throw error;
      return data;
    },
  },

  // Faculty operations
  faculty: {
    findUnique: async ({ where, include }) => {
      let query = supabase.from('Faculty').select('*');

      if (include?.department) {
        query = supabase.from('Faculty').select(`
          *,
          department:Department(*)
        `);
      }

      if (where.email) {
        query = query.eq('email', where.email);
      } else if (where.id) {
        query = query.eq('id', where.id);
      }

      const { data, error } = await query.single();
      return error ? null : data;
    },

    findMany: async (options = {}) => {
      let query = supabase.from('Faculty').select('*');

      if (options.include?.department) {
        query = supabase.from('Faculty').select(`
          *,
          department:Department(*)
        `);
      }

      const { data, error } = await query;
      return error ? [] : data;
    },

    create: async ({ data }) => {
      const { data: result, error } = await supabase
        .from('Faculty')
        .insert(data)
        .select()
        .single();

      if (error) throw error;
      return result;
    },

    update: async ({ where, data }) => {
      const { data: result, error } = await supabase
        .from('Faculty')
        .update(data)
        .eq('id', where.id)
        .select()
        .single();

      if (error) throw error;
      return result;
    },
  },

  // Student operations
  student: {
    findUnique: async ({ where, include }) => {
      let selectClause = '*';

      if (include) {
        const includes = [];
        if (include.department) includes.push('department:Department(*)');
        if (include.class) includes.push('class:Class(*)');
        if (include.section) includes.push('section:Section(*)');
        selectClause = `*, ${includes.join(', ')}`;
      }

      let query = supabase.from('Student').select(selectClause);

      if (where.email) {
        query = query.eq('email', where.email);
      } else if (where.id) {
        query = query.eq('id', where.id);
      }

      const { data, error } = await query.single();
      return error ? null : data;
    },

    findMany: async (options = {}) => {
      let selectClause = '*';

      if (options.include) {
        const includes = [];
        if (options.include.department)
          includes.push('department:Department(*)');
        if (options.include.class) includes.push('class:Class(*)');
        if (options.include.section) includes.push('section:Section(*)');
        selectClause = `*, ${includes.join(', ')}`;
      }

      let query = supabase.from('Student').select(selectClause);

      if (options.where) {
        Object.keys(options.where).forEach((key) => {
          query = query.eq(key, options.where[key]);
        });
      }

      const { data, error } = await query;
      return error ? [] : data;
    },

    create: async ({ data }) => {
      const { data: result, error } = await supabase
        .from('Student')
        .insert(data)
        .select()
        .single();

      if (error) throw error;
      return result;
    },
  },

  // Department operations
  department: {
    findMany: async () => {
      const { data, error } = await supabase
        .from('Department')
        .select('*')
        .order('name');

      return error ? [] : data;
    },

    create: async ({ data }) => {
      const { data: result, error } = await supabase
        .from('Department')
        .insert(data)
        .select()
        .single();

      if (error) throw error;
      return result;
    },
  },

  // Class operations
  class: {
    findMany: async (options = {}) => {
      let query = supabase.from('Class').select('*');

      if (options.include?.department) {
        query = supabase.from('Class').select(`
          *,
          department:Department(*)
        `);
      }

      const { data, error } = await query;
      return error ? [] : data;
    },
  },

  // Section operations
  section: {
    findMany: async (options = {}) => {
      let selectClause = '*';

      if (options.include) {
        const includes = [];
        if (options.include.class) includes.push('class:Class(*)');
        if (options.include.advisor) includes.push('advisor:Faculty(*)');
        selectClause = `*, ${includes.join(', ')}`;
      }

      const { data, error } = await supabase
        .from('Section')
        .select(selectClause);

      return error ? [] : data;
    },
  },

  // Course operations
  course: {
    findMany: async (options = {}) => {
      let query = supabase.from('Course').select('*');

      if (options.include?.department) {
        query = supabase.from('Course').select(`
          *,
          department:Department(*)
        `);
      }

      const { data, error } = await query;
      return error ? [] : data;
    },
  },

  // Attendance operations
  attendance: {
    findMany: async (options = {}) => {
      let selectClause = '*';

      if (options.include) {
        const includes = [];
        if (options.include.student) includes.push('student:Student(*)');
        if (options.include.schedule)
          includes.push('schedule:ClassSchedule(*)');
        selectClause = `*, ${includes.join(', ')}`;
      }

      let query = supabase.from('Attendance').select(selectClause);

      if (options.where) {
        Object.keys(options.where).forEach((key) => {
          query = query.eq(key, options.where[key]);
        });
      }

      const { data, error } = await query;
      return error ? [] : data;
    },

    create: async ({ data }) => {
      const { data: result, error } = await supabase
        .from('Attendance')
        .insert(data)
        .select()
        .single();

      if (error) throw error;
      return result;
    },
  },

  // Messages operations
  message: {
    findMany: async (options = {}) => {
      let query = supabase.from('Message').select('*');

      if (options.where) {
        Object.keys(options.where).forEach((key) => {
          if (key === 'OR') {
            // Handle OR conditions for recipient/sender
            // This would need more complex logic in Supabase
            return;
          }
          query = query.eq(key, options.where[key]);
        });
      }

      if (options.orderBy) {
        const orderField = Object.keys(options.orderBy)[0];
        const orderDirection = options.orderBy[orderField];
        query = query.order(orderField, {
          ascending: orderDirection === 'asc',
        });
      }

      const { data, error } = await query;
      return error ? [] : data;
    },

    create: async ({ data }) => {
      const { data: result, error } = await supabase
        .from('Message')
        .insert(data)
        .select()
        .single();

      if (error) throw error;
      return result;
    },
  },

  // LeaveRequest operations
  leaveRequest: {
    findMany: async (options = {}) => {
      let selectClause = '*';

      if (options.include) {
        const includes = [];
        if (options.include.faculty) includes.push('faculty:Faculty(*)');
        selectClause = `*, ${includes.join(', ')}`;
      }

      let query = supabase.from('LeaveRequest').select(selectClause);

      if (options.where) {
        Object.keys(options.where).forEach((key) => {
          query = query.eq(key, options.where[key]);
        });
      }

      const { data, error } = await query;
      return error ? [] : data;
    },

    create: async ({ data }) => {
      const { data: result, error } = await supabase
        .from('LeaveRequest')
        .insert(data)
        .select()
        .single();

      if (error) throw error;
      return result;
    },

    update: async ({ where, data }) => {
      const { data: result, error } = await supabase
        .from('LeaveRequest')
        .update(data)
        .eq('id', where.id)
        .select()
        .single();

      if (error) throw error;
      return result;
    },
  },

  // Utility functions for counts and aggregations
  $queryRaw: async (query) => {
    // For raw SQL queries if needed
    const { data, error } = await supabase.rpc('execute_sql', { query });
    if (error) throw error;
    return data;
  },

  // Disconnect function (not needed for Supabase but keeping for compatibility)
  $disconnect: async () => {
    // Supabase doesn't need explicit disconnection
    return Promise.resolve();
  },
};

export default db;
