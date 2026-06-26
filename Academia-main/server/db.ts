import { eq, and, gte, lte, desc, sql, or } from "drizzle-orm";
import { drizzle } from "drizzle-orm/mysql2";
import { 
  InsertUser, users, students, InsertStudent, plans, classes, classSchedules, 
  classBookings, exercises, workouts, workoutExercises, checkIns, payments,
  contactSubmissions, InsertContactSubmission, InsertPlan, InsertClass,
  InsertClassSchedule, InsertExercise, InsertWorkout, InsertWorkoutExercise,
  InsertCheckIn, InsertPayment, InsertClassBooking
} from "../drizzle/schema";
import { ENV } from './_core/env';

let _db: ReturnType<typeof drizzle> | null = null;

export async function getDb() {
  if (!_db && process.env.DATABASE_URL) {
    try {
      _db = drizzle(process.env.DATABASE_URL);
    } catch (error) {
      console.warn("[Database] Failed to connect:", error);
      _db = null;
    }
  }
  return _db;
}

// ============ USER OPERATIONS ============
export async function upsertUser(user: InsertUser): Promise<void> {
  if (!user.openId) {
    throw new Error("User openId is required for upsert");
  }

  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot upsert user: database not available");
    return;
  }

  try {
    const values: InsertUser = {
      openId: user.openId,
    };
    const updateSet: Record<string, unknown> = {};

    const textFields = ["name", "email", "loginMethod"] as const;
    type TextField = (typeof textFields)[number];

    const assignNullable = (field: TextField) => {
      const value = user[field];
      if (value === undefined) return;
      const normalized = value ?? null;
      values[field] = normalized;
      updateSet[field] = normalized;
    };

    textFields.forEach(assignNullable);

    if (user.lastSignedIn !== undefined) {
      values.lastSignedIn = user.lastSignedIn;
      updateSet.lastSignedIn = user.lastSignedIn;
    }
    if (user.role !== undefined) {
      values.role = user.role;
      updateSet.role = user.role;
    } else if (user.openId === ENV.ownerOpenId) {
      values.role = 'admin';
      updateSet.role = 'admin';
    }

    if (!values.lastSignedIn) {
      values.lastSignedIn = new Date();
    }

    if (Object.keys(updateSet).length === 0) {
      updateSet.lastSignedIn = new Date();
    }

    await db.insert(users).values(values).onDuplicateKeyUpdate({
      set: updateSet,
    });
  } catch (error) {
    console.error("[Database] Failed to upsert user:", error);
    throw error;
  }
}

export async function getUserByOpenId(openId: string) {
  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot get user: database not available");
    return undefined;
  }

  const result = await db.select().from(users).where(eq(users.openId, openId)).limit(1);
  return result.length > 0 ? result[0] : undefined;
}

export async function getUserById(id: number) {
  const db = await getDb();
  if (!db) return undefined;
  const result = await db.select().from(users).where(eq(users.id, id)).limit(1);
  return result[0];
}

export async function getAllUsers() {
  const db = await getDb();
  if (!db) return [];
  return await db.select().from(users).orderBy(desc(users.createdAt));
}

// ============ STUDENT OPERATIONS ============
export async function createStudent(student: InsertStudent) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  const result = await db.insert(students).values(student);
  return result;
}

export async function getStudentByUserId(userId: number) {
  const db = await getDb();
  if (!db) return undefined;
  const result = await db.select().from(students).where(eq(students.userId, userId)).limit(1);
  return result[0];
}

export async function getStudentById(id: number) {
  const db = await getDb();
  if (!db) return undefined;
  const result = await db.select().from(students).where(eq(students.id, id)).limit(1);
  return result[0];
}

export async function getAllStudents() {
  const db = await getDb();
  if (!db) return [];
  return await db
    .select({
      student: students,
      user: users,
      plan: plans,
    })
    .from(students)
    .leftJoin(users, eq(students.userId, users.id))
    .leftJoin(plans, eq(students.planId, plans.id))
    .orderBy(desc(students.createdAt));
}

export async function updateStudent(id: number, data: Partial<InsertStudent>) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  return await db.update(students).set(data).where(eq(students.id, id));
}

// ============ PLAN OPERATIONS ============
export async function createPlan(plan: InsertPlan) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  return await db.insert(plans).values(plan);
}

export async function getAllPlans() {
  const db = await getDb();
  if (!db) return [];
  return await db.select().from(plans).where(eq(plans.isActive, true)).orderBy(plans.price);
}

export async function getPlanById(id: number) {
  const db = await getDb();
  if (!db) return undefined;
  const result = await db.select().from(plans).where(eq(plans.id, id)).limit(1);
  return result[0];
}

export async function updatePlan(id: number, data: Partial<InsertPlan>) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  return await db.update(plans).set(data).where(eq(plans.id, id));
}

// ============ CLASS OPERATIONS ============
export async function createClass(classData: InsertClass) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  return await db.insert(classes).values(classData);
}

export async function getAllClasses() {
  const db = await getDb();
  if (!db) return [];
  return await db
    .select({
      class: classes,
      instructor: users,
    })
    .from(classes)
    .leftJoin(users, eq(classes.instructorId, users.id))
    .where(eq(classes.isActive, true))
    .orderBy(classes.name);
}

export async function getClassById(id: number) {
  const db = await getDb();
  if (!db) return undefined;
  const result = await db.select().from(classes).where(eq(classes.id, id)).limit(1);
  return result[0];
}

export async function updateClass(id: number, data: Partial<InsertClass>) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  return await db.update(classes).set(data).where(eq(classes.id, id));
}

// ============ CLASS SCHEDULE OPERATIONS ============
export async function createClassSchedule(schedule: InsertClassSchedule) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  return await db.insert(classSchedules).values(schedule);
}

export async function getSchedulesByClassId(classId: number) {
  const db = await getDb();
  if (!db) return [];
  return await db.select().from(classSchedules)
    .where(and(eq(classSchedules.classId, classId), eq(classSchedules.isActive, true)))
    .orderBy(classSchedules.dayOfWeek, classSchedules.startTime);
}

export async function getAllSchedulesWithClasses() {
  const db = await getDb();
  if (!db) return [];
  return await db
    .select({
      schedule: classSchedules,
      class: classes,
      instructor: users,
    })
    .from(classSchedules)
    .leftJoin(classes, eq(classSchedules.classId, classes.id))
    .leftJoin(users, eq(classes.instructorId, users.id))
    .where(and(eq(classSchedules.isActive, true), eq(classes.isActive, true)))
    .orderBy(classSchedules.dayOfWeek, classSchedules.startTime);
}

// ============ CLASS BOOKING OPERATIONS ============
export async function createBooking(booking: InsertClassBooking) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  return await db.insert(classBookings).values(booking);
}

export async function getBookingsByStudentId(studentId: number) {
  const db = await getDb();
  if (!db) return [];
  return await db
    .select({
      booking: classBookings,
      schedule: classSchedules,
      class: classes,
      instructor: users,
    })
    .from(classBookings)
    .leftJoin(classSchedules, eq(classBookings.scheduleId, classSchedules.id))
    .leftJoin(classes, eq(classSchedules.classId, classes.id))
    .leftJoin(users, eq(classes.instructorId, users.id))
    .where(eq(classBookings.studentId, studentId))
    .orderBy(desc(classBookings.bookingDate));
}

export async function getBookingsByScheduleAndDate(scheduleId: number, date: Date) {
  const db = await getDb();
  if (!db) return [];
  const startOfDay = new Date(date);
  startOfDay.setHours(0, 0, 0, 0);
  const endOfDay = new Date(date);
  endOfDay.setHours(23, 59, 59, 999);
  
  return await db.select().from(classBookings)
    .where(and(
      eq(classBookings.scheduleId, scheduleId),
      gte(classBookings.bookingDate, startOfDay),
      lte(classBookings.bookingDate, endOfDay),
      eq(classBookings.status, "confirmed")
    ));
}

export async function cancelBooking(id: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  return await db.update(classBookings).set({ status: "cancelled" }).where(eq(classBookings.id, id));
}

// ============ EXERCISE OPERATIONS ============
export async function createExercise(exercise: InsertExercise) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  return await db.insert(exercises).values(exercise);
}

export async function getAllExercises() {
  const db = await getDb();
  if (!db) return [];
  return await db.select().from(exercises).orderBy(exercises.category, exercises.name);
}

export async function getExerciseById(id: number) {
  const db = await getDb();
  if (!db) return undefined;
  const result = await db.select().from(exercises).where(eq(exercises.id, id)).limit(1);
  return result[0];
}

export async function searchExercises(query: string) {
  const db = await getDb();
  if (!db) return [];
  return await db.select().from(exercises)
    .where(or(
      sql`${exercises.name} LIKE ${`%${query}%`}`,
      sql`${exercises.category} LIKE ${`%${query}%`}`,
      sql`${exercises.muscleGroup} LIKE ${`%${query}%`}`
    ));
}

// ============ WORKOUT OPERATIONS ============
export async function createWorkout(workout: InsertWorkout) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  const result = await db.insert(workouts).values(workout);
  return result;
}

export async function getWorkoutsByStudentId(studentId: number) {
  const db = await getDb();
  if (!db) return [];
  return await db.select().from(workouts)
    .where(and(eq(workouts.studentId, studentId), eq(workouts.isActive, true)))
    .orderBy(desc(workouts.createdAt));
}

export async function getWorkoutWithExercises(workoutId: number) {
  const db = await getDb();
  if (!db) return undefined;
  
  const workout = await db.select().from(workouts).where(eq(workouts.id, workoutId)).limit(1);
  if (!workout[0]) return undefined;
  
  const workoutExs = await db
    .select({
      workoutExercise: workoutExercises,
      exercise: exercises,
    })
    .from(workoutExercises)
    .leftJoin(exercises, eq(workoutExercises.exerciseId, exercises.id))
    .where(eq(workoutExercises.workoutId, workoutId))
    .orderBy(workoutExercises.orderIndex);
  
  return {
    ...workout[0],
    exercises: workoutExs,
  };
}

export async function addExerciseToWorkout(workoutExercise: InsertWorkoutExercise) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  return await db.insert(workoutExercises).values(workoutExercise);
}

// ============ CHECK-IN OPERATIONS ============
export async function createCheckIn(checkIn: InsertCheckIn) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  return await db.insert(checkIns).values(checkIn);
}

export async function getCheckInsByStudentId(studentId: number, limit = 30) {
  const db = await getDb();
  if (!db) return [];
  return await db.select().from(checkIns)
    .where(eq(checkIns.studentId, studentId))
    .orderBy(desc(checkIns.checkInTime))
    .limit(limit);
}

export async function updateCheckOut(id: number, checkOutTime: Date) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  return await db.update(checkIns).set({ checkOutTime }).where(eq(checkIns.id, id));
}

export async function getTodayCheckIns() {
  const db = await getDb();
  if (!db) return [];
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const tomorrow = new Date(today);
  tomorrow.setDate(tomorrow.getDate() + 1);
  
  return await db
    .select({
      checkIn: checkIns,
      student: students,
      user: users,
    })
    .from(checkIns)
    .leftJoin(students, eq(checkIns.studentId, students.id))
    .leftJoin(users, eq(students.userId, users.id))
    .where(and(
      gte(checkIns.checkInTime, today),
      lte(checkIns.checkInTime, tomorrow)
    ))
    .orderBy(desc(checkIns.checkInTime));
}

// ============ PAYMENT OPERATIONS ============
export async function createPayment(payment: InsertPayment) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  return await db.insert(payments).values(payment);
}

export async function getPaymentsByStudentId(studentId: number) {
  const db = await getDb();
  if (!db) return [];
  return await db
    .select({
      payment: payments,
      plan: plans,
    })
    .from(payments)
    .leftJoin(plans, eq(payments.planId, plans.id))
    .where(eq(payments.studentId, studentId))
    .orderBy(desc(payments.paymentDate));
}

// ============ CONTACT OPERATIONS ============
export async function createContactSubmission(submission: InsertContactSubmission) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  return await db.insert(contactSubmissions).values(submission);
}

export async function getAllContactSubmissions() {
  const db = await getDb();
  if (!db) return [];
  return await db.select().from(contactSubmissions).orderBy(desc(contactSubmissions.createdAt));
}

export async function updateContactStatus(id: number, status: "new" | "contacted" | "resolved") {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  return await db.update(contactSubmissions).set({ status }).where(eq(contactSubmissions.id, id));
}
