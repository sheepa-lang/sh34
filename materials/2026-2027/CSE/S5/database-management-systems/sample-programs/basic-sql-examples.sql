-- DEMONSTRATION MATERIAL - original sample, not official VJCET or university material.
CREATE TABLE members (
  member_id INTEGER PRIMARY KEY,
  name      VARCHAR(60) NOT NULL,
  joined_on DATE
);
CREATE TABLE books (
  book_id  INTEGER PRIMARY KEY,
  title    VARCHAR(100) NOT NULL,
  category VARCHAR(30)
);
CREATE TABLE loans (
  loan_id   INTEGER PRIMARY KEY,
  member_id INTEGER REFERENCES members(member_id),
  book_id   INTEGER REFERENCES books(book_id),
  loaned_on DATE
);

INSERT INTO members VALUES (1, 'Asha', '2026-06-01'), (2, 'Ben', '2026-06-03');
INSERT INTO books VALUES (10, 'Learning SQL', 'Databases'), (11, 'Intro to Networks', 'Networking');
INSERT INTO loans VALUES (100, 1, 10, '2026-07-01'), (101, 1, 11, '2026-07-04'), (102, 2, 10, '2026-07-05');

-- Simple selection and sorting
SELECT title FROM books WHERE category = 'Databases' ORDER BY title;

-- Join: who borrowed what
SELECT m.name, b.title, l.loaned_on
FROM loans l
JOIN members m ON m.member_id = l.member_id
JOIN books b   ON b.book_id = l.book_id;

-- Aggregation: loans per member
SELECT m.name, COUNT(*) AS total_loans
FROM loans l JOIN members m ON m.member_id = l.member_id
GROUP BY m.name
HAVING COUNT(*) >= 1;
