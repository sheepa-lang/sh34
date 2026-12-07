> **DEMONSTRATION MATERIAL** - Original sample content for practice. Not official VJCET or university material.

# Relational Model Summary

A **relation** is a table with a fixed set of attributes (columns) and a set of tuples (rows).

## Keys
- **Super key**: any set of attributes that identifies a row uniquely.
- **Candidate key**: a minimal super key.
- **Primary key**: the candidate key chosen to identify rows; it cannot be NULL.
- **Foreign key**: attributes that refer to the primary key of another relation.

## Integrity constraints
1. **Domain**: values must belong to the declared type or range.
2. **Entity integrity**: primary key values are unique and not NULL.
3. **Referential integrity**: a foreign key value must match an existing key or be NULL.

## Relational algebra operators
`SELECT` (sigma), `PROJECT` (pi), `UNION`, `DIFFERENCE`, `CARTESIAN PRODUCT`, `JOIN`, `RENAME`.

> Tip: practise translating each SQL query you write into relational algebra.
