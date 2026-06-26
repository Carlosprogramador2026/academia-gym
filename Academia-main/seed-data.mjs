import { drizzle } from "drizzle-orm/mysql2";
import mysql from "mysql2/promise";

const DATABASE_URL = process.env.DATABASE_URL;

if (!DATABASE_URL) {
  console.error("DATABASE_URL not found");
  process.exit(1);
}

const connection = await mysql.createConnection(DATABASE_URL);
const db = drizzle(connection);

console.log("🌱 Seeding database...");

// Insert Plans
await connection.execute(`
  INSERT INTO plans (name, description, price, durationDays, features, maxClassesPerWeek, isActive) VALUES
  ('Básico', 'Plano ideal para iniciantes', '99.90', 30, '["Acesso à academia", "Treino personalizado", "Avaliação física"]', 2, 1),
  ('Intermediário', 'Para quem busca evolução constante', '149.90', 30, '["Acesso à academia", "Treino personalizado", "Avaliação física", "Acompanhamento nutricional"]', 4, 1),
  ('Premium', 'Experiência completa de treino', '199.90', 30, '["Acesso à academia", "Treino personalizado", "Avaliação física", "Acompanhamento nutricional", "Aulas ilimitadas", "Acesso a todas as modalidades"]', 999, 1)
  ON DUPLICATE KEY UPDATE name=name;
`);

console.log("✅ Plans inserted");

// Insert Exercises
await connection.execute(`
  INSERT INTO exercises (name, description, category, muscleGroup, difficulty, instructions) VALUES
  ('Supino Reto', 'Exercício fundamental para peitorais', 'Peito', 'Peitoral Maior', 'intermediate', 'Deite no banco, segure a barra com pegada média, desça até o peito e empurre para cima.'),
  ('Agachamento Livre', 'Rei dos exercícios para pernas', 'Pernas', 'Quadríceps', 'intermediate', 'Com a barra nas costas, desça mantendo as costas retas até as coxas ficarem paralelas ao chão.'),
  ('Remada Curvada', 'Exercício completo para costas', 'Costas', 'Latíssimo do Dorso', 'intermediate', 'Incline o tronco, segure a barra e puxe em direção ao abdômen.'),
  ('Desenvolvimento com Halteres', 'Fortalece ombros', 'Ombros', 'Deltoides', 'beginner', 'Sentado, empurre os halteres acima da cabeça simultaneamente.'),
  ('Rosca Direta', 'Isolamento de bíceps', 'Braços', 'Bíceps', 'beginner', 'Em pé, segure a barra e flexione os cotovelos trazendo a barra até os ombros.'),
  ('Tríceps Testa', 'Exercício para tríceps', 'Braços', 'Tríceps', 'beginner', 'Deitado, segure a barra acima da cabeça e flexione apenas os cotovelos.'),
  ('Leg Press 45°', 'Exercício para pernas', 'Pernas', 'Quadríceps', 'beginner', 'Sentado na máquina, empurre a plataforma com os pés.'),
  ('Pulldown', 'Exercício para costas', 'Costas', 'Latíssimo do Dorso', 'beginner', 'Sentado, puxe a barra em direção ao peito.'),
  ('Crucifixo Inclinado', 'Isolamento de peitorais', 'Peito', 'Peitoral Superior', 'intermediate', 'No banco inclinado, abra os braços com halteres e feche no topo.'),
  ('Stiff', 'Exercício para posterior de coxa', 'Pernas', 'Posterior de Coxa', 'advanced', 'Com pernas semi-flexionadas, desça a barra mantendo as costas retas.')
  ON DUPLICATE KEY UPDATE name=name;
`);

console.log("✅ Exercises inserted");

// Insert Classes
await connection.execute(`
  INSERT INTO classes (name, description, maxCapacity, duration, isActive) VALUES
  ('Spinning', 'Aula de ciclismo indoor de alta intensidade', 20, 45, 1),
  ('Yoga', 'Aula de yoga para flexibilidade e relaxamento', 15, 60, 1),
  ('CrossFit', 'Treino funcional de alta intensidade', 12, 50, 1),
  ('Pilates', 'Fortalecimento e alongamento com foco no core', 10, 50, 1),
  ('Muay Thai', 'Arte marcial tailandesa', 15, 60, 1),
  ('Funcional', 'Treino funcional com exercícios variados', 20, 45, 1)
  ON DUPLICATE KEY UPDATE name=name;
`);

console.log("✅ Classes inserted");

// Insert Class Schedules
await connection.execute(`
  INSERT INTO classSchedules (classId, dayOfWeek, startTime, endTime, isActive) VALUES
  (1, 1, '07:00', '07:45', 1),
  (1, 3, '07:00', '07:45', 1),
  (1, 5, '07:00', '07:45', 1),
  (2, 2, '18:00', '19:00', 1),
  (2, 4, '18:00', '19:00', 1),
  (3, 1, '19:00', '19:50', 1),
  (3, 3, '19:00', '19:50', 1),
  (3, 5, '19:00', '19:50', 1),
  (4, 2, '08:00', '08:50', 1),
  (4, 4, '08:00', '08:50', 1),
  (5, 1, '20:00', '21:00', 1),
  (5, 3, '20:00', '21:00', 1),
  (5, 5, '20:00', '21:00', 1),
  (6, 1, '06:00', '06:45', 1),
  (6, 2, '06:00', '06:45', 1),
  (6, 3, '06:00', '06:45', 1),
  (6, 4, '06:00', '06:45', 1),
  (6, 5, '06:00', '06:45', 1)
  ON DUPLICATE KEY UPDATE classId=classId;
`);

console.log("✅ Class schedules inserted");

await connection.end();

console.log("🎉 Database seeded successfully!");
