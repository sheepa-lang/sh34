> **DEMONSTRATION MATERIAL** - Original sample content for practice. Not official VJCET or university material.

# CPU Scheduling Concepts

## Criteria
CPU utilisation, throughput, turnaround time, waiting time, response time.

## Algorithms
| Algorithm | Idea | Drawback |
|---|---|---|
| FCFS | Run in arrival order | Convoy effect |
| SJF | Shortest burst first | Starvation of long jobs |
| Priority | Highest priority first | Starvation, needs aging |
| Round Robin | Fixed time quantum, rotate | Poor if quantum is too small or too large |

## Worked example (FCFS)
Bursts: P1 = 5, P2 = 3, P3 = 2, all arrive at 0.
Waiting times: P1 = 0, P2 = 5, P3 = 8. Average = 4.33.
