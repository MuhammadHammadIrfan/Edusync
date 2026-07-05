// Simple solution: Keep using your existing setup, just bypass port blocking locally
import { supabase } from './supabase';

// Environment check
const isProduction = process.env.NODE_ENV === 'production';
const useSupabaseForced = process.env.FORCE_SUPABASE === 'true';

let prismaClient = null;

// Try to initialize Prisma
if (isProduction && !useSupabaseForced) {
  try {
    const { PrismaClient } = require('@prisma/client');
    prismaClient = new PrismaClient();
    console.log('✅ Using Prisma for database operations');
  } catch (error) {
    console.log('⚠️ Prisma failed, falling back to Supabase');
  }
}

// Wrapper function that tries Prisma first, then Supabase
async function queryWithFallback(operation) {
  // In production, try Prisma first
  if (prismaClient && isProduction) {
    try {
      return await operation(prismaClient);
    } catch (error) {
      console.log('Prisma query failed, trying Supabase fallback');
    }
  }

  // For local development or if Prisma fails, use Supabase
  return await operation({ isSupabase: true });
}

// Create the prisma interface
export const prisma = {
  admin: {
    findUnique: async ({ where }) => {
      return await queryWithFallback(async (client) => {
        if (client.isSupabase) {
          const { data, error } = await supabase
            .from('Admin')
            .select('*')
            .eq(Object.keys(where)[0], Object.values(where)[0])
            .single();
          return error ? null : data;
        }
        return await client.admin.findUnique({ where });
      });
    },

    findMany: async (options = {}) => {
      return await queryWithFallback(async (client) => {
        if (client.isSupabase) {
          const { data, error } = await supabase.from('Admin').select('*');
          return error ? [] : data;
        }
        return await client.admin.findMany(options);
      });
    },

    create: async ({ data }) => {
      return await queryWithFallback(async (client) => {
        if (client.isSupabase) {
          const { data: result, error } = await supabase
            .from('Admin')
            .insert(data)
            .select()
            .single();
          if (error) throw error;
          return result;
        }
        return await client.admin.create({ data });
      });
    },
  },

  // Add other models...

  $disconnect: async () => {
    if (prismaClient) {
      await prismaClient.$disconnect();
    }
  },
};

export default prisma;
