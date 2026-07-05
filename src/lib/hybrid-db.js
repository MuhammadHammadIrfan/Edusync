// Hybrid database client - tries Supabase if Prisma fails
import { supabase } from './supabase';

// Since your production app works, the issue is just with local development
// Let's create a fallback system that uses Supabase when Prisma is blocked

export class HybridDB {
  constructor() {
    this.usePrisma = process.env.NODE_ENV === 'production'; // Use Prisma in production
    this.prismaClient = null;

    // Try to initialize Prisma, but don't fail if it's blocked
    try {
      if (this.usePrisma) {
        const { PrismaClient } = require('@prisma/client');
        this.prismaClient = new PrismaClient();
      }
    } catch (error) {
      console.log('Prisma blocked, using Supabase fallback');
      this.usePrisma = false;
    }
  }

  // Admin operations
  admin = {
    findUnique: async ({ where }) => {
      if (this.usePrisma && this.prismaClient) {
        try {
          return await this.prismaClient.admin.findUnique({ where });
        } catch (error) {
          console.log('Prisma failed, falling back to Supabase');
        }
      }

      // Supabase fallback
      const { data, error } = await supabase
        .from('Admin')
        .select('*')
        .eq(Object.keys(where)[0], Object.values(where)[0])
        .single();

      return error ? null : data;
    },

    findMany: async (options = {}) => {
      if (this.usePrisma && this.prismaClient) {
        try {
          return await this.prismaClient.admin.findMany(options);
        } catch (error) {
          console.log('Prisma failed, falling back to Supabase');
        }
      }

      // Supabase fallback
      const { data, error } = await supabase.from('Admin').select('*');

      return error ? [] : data;
    },

    create: async ({ data }) => {
      if (this.usePrisma && this.prismaClient) {
        try {
          return await this.prismaClient.admin.create({ data });
        } catch (error) {
          console.log('Prisma failed, falling back to Supabase');
        }
      }

      // Supabase fallback
      const { data: result, error } = await supabase
        .from('Admin')
        .insert(data)
        .select()
        .single();

      if (error) throw error;
      return result;
    },
  };

  // Faculty operations
  faculty = {
    findUnique: async ({ where, include }) => {
      if (this.usePrisma && this.prismaClient) {
        try {
          return await this.prismaClient.faculty.findUnique({ where, include });
        } catch (error) {
          console.log('Prisma failed, falling back to Supabase');
        }
      }

      // Supabase fallback with relationship handling
      const facultyId = where.id;

      // First, get the basic faculty info with department
      let selectClause = '*';
      if (include?.department) {
        selectClause = '*, department:Department(*)';
      }

      const { data: faculty, error } = await supabase
        .from('Faculty')
        .select(selectClause)
        .eq('id', facultyId)
        .single();

      if (error) return null;

      // Then, get related data if requested
      if (include?.courses) {
        // Get faculty courses with course details
        const { data: facultyCourses, error: coursesError } = await supabase
          .from('FacultyCourse')
          .select(
            `
            id,
            course:Course(
              id,
              name,
              course_code,
              credit_hours,
              departmentId
            )
          `
          )
          .eq('facultyId', facultyId);

        faculty.courses = coursesError ? [] : facultyCourses;
      }

      if (include?.sections) {
        // Get sections where this faculty is advisor
        const { data: sections, error: sectionsError } = await supabase
          .from('Section')
          .select(
            `
            id,
            name,
            class:Class(
              name
            )
          `
          )
          .eq('advisorId', facultyId);

        faculty.sections = sectionsError ? [] : sections;
      }

      return faculty;
    },

    findMany: async (options = {}) => {
      if (this.usePrisma && this.prismaClient) {
        try {
          return await this.prismaClient.faculty.findMany(options);
        } catch (error) {
          console.log('Prisma failed, falling back to Supabase');
        }
      }

      // Supabase fallback
      let selectClause = '*';
      if (options.include?.department) {
        selectClause = '*, department:Department(*)';
      }

      const { data, error } = await supabase
        .from('Faculty')
        .select(selectClause);

      return error ? [] : data;
    },
  };

  // Student operations
  student = {
    findUnique: async ({ where, include }) => {
      if (this.usePrisma && this.prismaClient) {
        try {
          return await this.prismaClient.student.findUnique({ where, include });
        } catch (error) {
          console.log('Prisma failed, falling back to Supabase');
        }
      }

      // Supabase fallback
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
      if (this.usePrisma && this.prismaClient) {
        try {
          return await this.prismaClient.student.findMany(options);
        } catch (error) {
          console.log('Prisma failed, falling back to Supabase');
        }
      }

      // Supabase fallback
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
  };

  // ClassSchedule operations
  classSchedule = {
    findMany: async (options = {}) => {
      if (this.usePrisma && this.prismaClient) {
        try {
          return await this.prismaClient.classSchedule.findMany(options);
        } catch (error) {
          console.log('Prisma failed, falling back to Supabase');
        }
      }

      // Supabase fallback
      let query = supabase.from('ClassSchedule').select('*');
      
      if (options.where) {
        Object.keys(options.where).forEach(key => {
          query = query.eq(key, options.where[key]);
        });
      }
      
      if (options.select) {
        const selectFields = Object.keys(options.select).filter(key => options.select[key]).join(',');
        query = supabase.from('ClassSchedule').select(selectFields);
      }
      
      const { data, error } = await query;
      return error ? [] : data;
    }
  };

  // LeaveRequest operations
  leaveRequest = {
    findMany: async (options = {}) => {
      if (this.usePrisma && this.prismaClient) {
        try {
          return await this.prismaClient.leaveRequest.findMany(options);
        } catch (error) {
          console.log('Prisma failed, falling back to Supabase');
        }
      }

      // Supabase fallback
      let query = supabase.from('LeaveRequest').select('*');
      
      if (options.where) {
        Object.keys(options.where).forEach(key => {
          query = query.eq(key, options.where[key]);
        });
      }
      
      const { data, error } = await query;
      return error ? [] : data;
    },

    create: async ({ data }) => {
      if (this.usePrisma && this.prismaClient) {
        try {
          return await this.prismaClient.leaveRequest.create({ data });
        } catch (error) {
          console.log('Prisma failed, falling back to Supabase');
        }
      }

      // Supabase fallback
      const { data: result, error } = await supabase
        .from('LeaveRequest')
        .insert(data)
        .select()
        .single();
      
      if (error) throw error;
      return result;
    }
  };

  // Event operations
  event = {
    findMany: async (options = {}) => {
      if (this.usePrisma && this.prismaClient) {
        try {
          return await this.prismaClient.event.findMany(options);
        } catch (error) {
          console.log('Prisma failed, falling back to Supabase');
        }
      }

      // Supabase fallback
      const { data, error } = await supabase
        .from('Event')
        .select('*')
        .order('event_date', { ascending: false });
      
      return error ? [] : data;
    }
  };

  $disconnect = async () => {
    if (this.prismaClient) {
      await this.prismaClient.$disconnect();
    }
    return Promise.resolve();
  };
}

// Export singleton instance
export const db = new HybridDB();
export default db;
