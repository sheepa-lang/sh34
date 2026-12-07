> **DEMONSTRATION MATERIAL** - Original sample content for practice. Not official VJCET or university material.

# Introduction to Database Systems

## What is a database?
A database is an organised collection of related data. A **DBMS** (database management system) is the software that stores, retrieves and protects that data for many users at once.

## File system vs DBMS
| Aspect | File-based storage | DBMS |
|---|---|---|
| Redundancy | High, same data repeated | Controlled |
| Consistency | Hard to maintain | Enforced by constraints |
| Concurrent access | Risky | Managed by the DBMS |
| Security | Basic OS permissions | Role-based access |

## Three-level architecture
1. **External level**: what each user group sees (views).
2. **Conceptual level**: the whole logical design (tables, relationships).
3. **Internal level**: how data is physically stored.

## Key terms
- **Schema**: the design. **Instance**: the data at a moment in time.
- **Entity**: a thing of interest, such as a student. **Attribute**: a property of it, such as a roll number.
- **Data independence**: changing one level without rewriting the level above.

## Check yourself
- Give three problems of file-based storage that a DBMS solves.
- Explain logical and physical data independence in your own words.
