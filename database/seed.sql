USE taskboard;

INSERT INTO users (id, name, email, password)
VALUES
  (1, 'Demo User', 'demo@gmail.com', '$2a$10$VLAZrytM7urwdAoJ9XC3huVM7i/AIjVzZ5RisIzdRfNUBGVG6LcIy')
ON DUPLICATE KEY UPDATE
  name = VALUES(name),
  email = VALUES(email),
  password = VALUES(password);

DELETE FROM tasks WHERE user_id = 1;

INSERT INTO tasks (user_id, title, description, status, priority, category, due_date, completed_at)
VALUES
  (1, 'Plan weekly goals', 'Review priorities and choose the most important tasks for the week.', 'todo', 'high', 'personal', '2026-05-25', NULL),
  (1, 'Finish React chapter', 'Complete notes and examples from the current study module.', 'in_progress', 'medium', 'study', '2026-05-27', NULL),
  (1, 'Prepare sprint notes', 'Write a short update for the team board.', 'todo', 'medium', 'work', '2026-05-28', NULL),
  (1, 'Buy groceries', 'Milk, rice, vegetables, coffee, and cleaning supplies.', 'done', 'low', 'shopping', '2026-05-21', CURRENT_TIMESTAMP),
  (1, 'Review task dashboard', 'Check filters, task modal, and status movement.', 'in_progress', 'high', 'work', '2026-05-24', NULL);
