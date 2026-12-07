> **DEMONSTRATION MATERIAL** - Original sample content for practice. Not official VJCET or university material.

# Process Management

A **process** is a program in execution.

## States
`New -> Ready -> Running -> Waiting -> Ready ... -> Terminated`

## Process Control Block (PCB)
Process ID, state, program counter, CPU registers, memory limits, open files and accounting data.

## Context switch
Saving the PCB of the running process and loading that of the next one. It is pure overhead, so schedulers try not to switch too often.

## Threads
A thread is a unit of execution inside a process. Threads of one process share code, data and files but have their own stack and registers.
