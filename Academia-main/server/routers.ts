import { z } from "zod";
import { COOKIE_NAME } from "@shared/const";
import { getSessionCookieOptions } from "./_core/cookies";
import { systemRouter } from "./_core/systemRouter";
import { publicProcedure, protectedProcedure, router } from "./_core/trpc";
import { TRPCError } from "@trpc/server";
import * as db from "./db";

// Admin-only procedure
const adminProcedure = protectedProcedure.use(({ ctx, next }) => {
  if (ctx.user.role !== 'admin') {
    throw new TRPCError({ code: 'FORBIDDEN', message: 'Admin access required' });
  }
  return next({ ctx });
});

export const appRouter = router({
  system: systemRouter,
  
  auth: router({
    me: publicProcedure.query(opts => opts.ctx.user),
    logout: publicProcedure.mutation(({ ctx }) => {
      const cookieOptions = getSessionCookieOptions(ctx.req);
      ctx.res.clearCookie(COOKIE_NAME, { ...cookieOptions, maxAge: -1 });
      return { success: true } as const;
    }),
  }),

  // Student operations
  students: router({
    getCurrent: protectedProcedure.query(async ({ ctx }) => {
      const student = await db.getStudentByUserId(ctx.user.id);
      if (!student) return null;
      
      const plan = student.planId ? await db.getPlanById(student.planId) : null;
      return { ...student, plan };
    }),

    getAll: adminProcedure.query(async () => {
      return await db.getAllStudents();
    }),

    create: protectedProcedure
      .input(z.object({
        phone: z.string().optional(),
        birthDate: z.date().optional(),
        emergencyContact: z.string().optional(),
        emergencyPhone: z.string().optional(),
        medicalNotes: z.string().optional(),
      }))
      .mutation(async ({ ctx, input }) => {
        const existing = await db.getStudentByUserId(ctx.user.id);
        if (existing) {
          throw new TRPCError({ code: 'BAD_REQUEST', message: 'Student profile already exists' });
        }
        
        return await db.createStudent({
          userId: ctx.user.id,
          ...input,
        });
      }),

    update: protectedProcedure
      .input(z.object({
        id: z.number(),
        phone: z.string().optional(),
        birthDate: z.date().optional(),
        emergencyContact: z.string().optional(),
        emergencyPhone: z.string().optional(),
        medicalNotes: z.string().optional(),
      }))
      .mutation(async ({ ctx, input }) => {
        const student = await db.getStudentById(input.id);
        if (!student) {
          throw new TRPCError({ code: 'NOT_FOUND', message: 'Student not found' });
        }
        
        if (ctx.user.role !== 'admin' && student.userId !== ctx.user.id) {
          throw new TRPCError({ code: 'FORBIDDEN', message: 'Cannot update other students' });
        }
        
        const { id, ...updateData } = input;
        return await db.updateStudent(id, updateData);
      }),

    updatePlan: adminProcedure
      .input(z.object({
        studentId: z.number(),
        planId: z.number(),
        planStartDate: z.date(),
        planEndDate: z.date(),
      }))
      .mutation(async ({ input }) => {
        return await db.updateStudent(input.studentId, {
          planId: input.planId,
          planStartDate: input.planStartDate,
          planEndDate: input.planEndDate,
          planStatus: 'active',
        });
      }),
  }),

  // Plan operations
  plans: router({
    getAll: publicProcedure.query(async () => {
      return await db.getAllPlans();
    }),

    getById: publicProcedure
      .input(z.object({ id: z.number() }))
      .query(async ({ input }) => {
        return await db.getPlanById(input.id);
      }),

    create: adminProcedure
      .input(z.object({
        name: z.string(),
        description: z.string().optional(),
        price: z.string(),
        durationDays: z.number(),
        features: z.string().optional(),
        maxClassesPerWeek: z.number().optional(),
      }))
      .mutation(async ({ input }) => {
        return await db.createPlan(input);
      }),

    update: adminProcedure
      .input(z.object({
        id: z.number(),
        name: z.string().optional(),
        description: z.string().optional(),
        price: z.string().optional(),
        durationDays: z.number().optional(),
        features: z.string().optional(),
        maxClassesPerWeek: z.number().optional(),
        isActive: z.boolean().optional(),
      }))
      .mutation(async ({ input }) => {
        const { id, ...updateData } = input;
        return await db.updatePlan(id, updateData);
      }),
  }),

  // Class operations
  classes: router({
    getAll: publicProcedure.query(async () => {
      return await db.getAllClasses();
    }),

    getById: publicProcedure
      .input(z.object({ id: z.number() }))
      .query(async ({ input }) => {
        return await db.getClassById(input.id);
      }),

    create: adminProcedure
      .input(z.object({
        name: z.string(),
        description: z.string().optional(),
        instructorId: z.number().optional(),
        maxCapacity: z.number(),
        duration: z.number(),
      }))
      .mutation(async ({ input }) => {
        return await db.createClass(input);
      }),

    update: adminProcedure
      .input(z.object({
        id: z.number(),
        name: z.string().optional(),
        description: z.string().optional(),
        instructorId: z.number().optional(),
        maxCapacity: z.number().optional(),
        duration: z.number().optional(),
        isActive: z.boolean().optional(),
      }))
      .mutation(async ({ input }) => {
        const { id, ...updateData } = input;
        return await db.updateClass(id, updateData);
      }),
  }),

  // Class schedule operations
  schedules: router({
    getAll: publicProcedure.query(async () => {
      return await db.getAllSchedulesWithClasses();
    }),

    getByClassId: publicProcedure
      .input(z.object({ classId: z.number() }))
      .query(async ({ input }) => {
        return await db.getSchedulesByClassId(input.classId);
      }),

    create: adminProcedure
      .input(z.object({
        classId: z.number(),
        dayOfWeek: z.number().min(0).max(6),
        startTime: z.string(),
        endTime: z.string(),
      }))
      .mutation(async ({ input }) => {
        return await db.createClassSchedule(input);
      }),
  }),

  // Booking operations
  bookings: router({
    getMy: protectedProcedure.query(async ({ ctx }) => {
      const student = await db.getStudentByUserId(ctx.user.id);
      if (!student) return [];
      return await db.getBookingsByStudentId(student.id);
    }),

    create: protectedProcedure
      .input(z.object({
        scheduleId: z.number(),
        bookingDate: z.date(),
      }))
      .mutation(async ({ ctx, input }) => {
        const student = await db.getStudentByUserId(ctx.user.id);
        if (!student) {
          throw new TRPCError({ code: 'NOT_FOUND', message: 'Student profile not found' });
        }

        // Check if class is full
        const schedule = await db.getSchedulesByClassId(input.scheduleId);
        if (!schedule[0]) {
          throw new TRPCError({ code: 'NOT_FOUND', message: 'Schedule not found' });
        }

        const classData = await db.getClassById(schedule[0].classId);
        if (!classData) {
          throw new TRPCError({ code: 'NOT_FOUND', message: 'Class not found' });
        }

        const existingBookings = await db.getBookingsByScheduleAndDate(input.scheduleId, input.bookingDate);
        if (existingBookings.length >= classData.maxCapacity) {
          throw new TRPCError({ code: 'BAD_REQUEST', message: 'Class is full' });
        }

        return await db.createBooking({
          studentId: student.id,
          scheduleId: input.scheduleId,
          bookingDate: input.bookingDate,
          status: 'confirmed',
        });
      }),

    cancel: protectedProcedure
      .input(z.object({ id: z.number() }))
      .mutation(async ({ input }) => {
        return await db.cancelBooking(input.id);
      }),
  }),

  // Exercise operations
  exercises: router({
    getAll: publicProcedure.query(async () => {
      return await db.getAllExercises();
    }),

    getById: publicProcedure
      .input(z.object({ id: z.number() }))
      .query(async ({ input }) => {
        return await db.getExerciseById(input.id);
      }),

    search: publicProcedure
      .input(z.object({ query: z.string() }))
      .query(async ({ input }) => {
        return await db.searchExercises(input.query);
      }),

    create: adminProcedure
      .input(z.object({
        name: z.string(),
        description: z.string().optional(),
        videoUrl: z.string().optional(),
        thumbnailUrl: z.string().optional(),
        category: z.string().optional(),
        muscleGroup: z.string().optional(),
        difficulty: z.enum(['beginner', 'intermediate', 'advanced']).optional(),
        instructions: z.string().optional(),
      }))
      .mutation(async ({ input }) => {
        return await db.createExercise(input);
      }),
  }),

  // Workout operations
  workouts: router({
    getMy: protectedProcedure.query(async ({ ctx }) => {
      const student = await db.getStudentByUserId(ctx.user.id);
      if (!student) return [];
      return await db.getWorkoutsByStudentId(student.id);
    }),

    getById: protectedProcedure
      .input(z.object({ id: z.number() }))
      .query(async ({ input }) => {
        return await db.getWorkoutWithExercises(input.id);
      }),

    create: adminProcedure
      .input(z.object({
        studentId: z.number(),
        name: z.string(),
        description: z.string().optional(),
      }))
      .mutation(async ({ ctx, input }) => {
        return await db.createWorkout({
          ...input,
          createdBy: ctx.user.id,
        });
      }),

    addExercise: adminProcedure
      .input(z.object({
        workoutId: z.number(),
        exerciseId: z.number(),
        sets: z.number().optional(),
        reps: z.number().optional(),
        weight: z.string().optional(),
        restSeconds: z.number().optional(),
        notes: z.string().optional(),
        orderIndex: z.number(),
      }))
      .mutation(async ({ input }) => {
        return await db.addExerciseToWorkout(input);
      }),
  }),

  // Check-in operations
  checkIns: router({
    getMy: protectedProcedure.query(async ({ ctx }) => {
      const student = await db.getStudentByUserId(ctx.user.id);
      if (!student) return [];
      return await db.getCheckInsByStudentId(student.id);
    }),

    getToday: adminProcedure.query(async () => {
      return await db.getTodayCheckIns();
    }),

    create: protectedProcedure.mutation(async ({ ctx }) => {
      const student = await db.getStudentByUserId(ctx.user.id);
      if (!student) {
        throw new TRPCError({ code: 'NOT_FOUND', message: 'Student profile not found' });
      }
      
      return await db.createCheckIn({
        studentId: student.id,
        checkInTime: new Date(),
      });
    }),

    checkOut: protectedProcedure
      .input(z.object({ id: z.number() }))
      .mutation(async ({ input }) => {
        return await db.updateCheckOut(input.id, new Date());
      }),
  }),

  // Payment operations
  payments: router({
    getMy: protectedProcedure.query(async ({ ctx }) => {
      const student = await db.getStudentByUserId(ctx.user.id);
      if (!student) return [];
      return await db.getPaymentsByStudentId(student.id);
    }),

    create: adminProcedure
      .input(z.object({
        studentId: z.number(),
        planId: z.number(),
        amount: z.string(),
        paymentMethod: z.string().optional(),
        status: z.enum(['pending', 'completed', 'failed']).default('completed'),
        notes: z.string().optional(),
      }))
      .mutation(async ({ input }) => {
        return await db.createPayment(input);
      }),
  }),

  // Contact form operations
  contact: router({
    submit: publicProcedure
      .input(z.object({
        name: z.string(),
        email: z.string().email(),
        phone: z.string().optional(),
        message: z.string(),
      }))
      .mutation(async ({ input }) => {
        return await db.createContactSubmission(input);
      }),

    getAll: adminProcedure.query(async () => {
      return await db.getAllContactSubmissions();
    }),

    updateStatus: adminProcedure
      .input(z.object({
        id: z.number(),
        status: z.enum(['new', 'contacted', 'resolved']),
      }))
      .mutation(async ({ input }) => {
        return await db.updateContactStatus(input.id, input.status);
      }),
  }),
});

export type AppRouter = typeof appRouter;
