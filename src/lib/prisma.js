// Hybrid Prisma/Supabase client for university WiFi compatibility
// Uses Prisma in production, Supabase locally when ports are blocked

import { db } from './hybrid-db';

// Export the hybrid database client as prisma for backward compatibility
export const prisma = db;

// Alternative: If you want to keep the old interface, use this:
export const prismaLegacy = {
  // Admin model
  admin: {
    findUnique: async ({ where }) => {
      const { data, error } = await supabase
        .from('Admin')
        .select('*')
        .eq(Object.keys(where)[0], Object.values(where)[0])
        .single();
      return error ? null : data;
    },
    findMany: async (options = {}) => {
      let query = supabase.from('Admin').select('*');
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
  },

  // Faculty model
  faculty: {
    findUnique: async ({ where, include }) => {
      let selectClause = '*';
      if (include?.department) {
        selectClause = '*, department:Department(*)';
      }

      const { data, error } = await supabase
        .from('Faculty')
        .select(selectClause)
        .eq(Object.keys(where)[0], Object.values(where)[0])
        .single();
      return error ? null : data;
    },
    findMany: async (options = {}) => {
      let selectClause = '*';
      if (options.include?.department) {
        selectClause = '*, department:Department(*)';
      }

      const { data, error } = await supabase
        .from('Faculty')
        .select(selectClause);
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
  },

  // Student model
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

      const { data, error } = await supabase
        .from('Student')
        .select(selectClause)
        .eq(Object.keys(where)[0], Object.values(where)[0])
        .single();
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

  // Department model
  department: {
    findMany: async (options = {}) => {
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

  // Class model
  class: {
    findMany: async (options = {}) => {
      let selectClause = '*';
      if (options.include?.department) {
        selectClause = '*, department:Department(*)';
      }
      const { data, error } = await supabase.from('Class').select(selectClause);
      return error ? [] : data;
    },
  },

  // Section model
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

  // Course model
  course: {
    findMany: async (options = {}) => {
      let selectClause = '*';
      if (options.include?.department) {
        selectClause = '*, department:Department(*)';
      }
      const { data, error } = await supabase
        .from('Course')
        .select(selectClause);
      return error ? [] : data;
    },
    create: async ({ data }) => {
      const { data: result, error } = await supabase
        .from('Course')
        .insert(data)
        .select()
        .single();
      if (error) throw error;
      return result;
    },
  },

  // Attendance model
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
    createMany: async ({ data }) => {
      const { data: result, error } = await supabase
        .from('Attendance')
        .insert(data)
        .select();
      if (error) throw error;
      return { count: result.length };
    },
  },

  // Message model
  message: {
    findMany: async (options = {}) => {
      let query = supabase.from('Message').select('*');

      if (options.where) {
        Object.keys(options.where).forEach((key) => {
          if (key === 'OR') {
            // Handle OR conditions - this needs special handling in Supabase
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

  // LeaveRequest model
  leaveRequest: {
    findMany: async (options = {}) => {
      let selectClause = '*';
      if (options.include?.faculty) {
        selectClause = '*, faculty:Faculty(*)';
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

  // Event model
  event: {
    findMany: async (options = {}) => {
      const { data, error } = await supabase
        .from('Event')
        .select('*')
        .order('date', { ascending: false });
      return error ? [] : data;
    },
    create: async ({ data }) => {
      const { data: result, error } = await supabase
        .from('Event')
        .insert(data)
        .select()
        .single();
      if (error) throw error;
      return result;
    },
  },

  // Invoice model
  invoice: {
    findMany: async (options = {}) => {
      let query = supabase.from('Invoice').select('*');

      if (options.where) {
        Object.keys(options.where).forEach((key) => {
          query = query.eq(key, options.where[key]);
        });
      }

      const { data, error } = await query;
      return error ? [] : data;
    },
  },

  // Utility functions
  $disconnect: async () => {
    // Supabase doesn't need explicit disconnection
    return Promise.resolve();
  },
};

// Keep the old export for backward compatibility
export const disconnectPrisma = async () => {
  return Promise.resolve();
};
