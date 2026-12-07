# DEMONSTRATION MATERIAL - original sample, not official VJCET or university material.
# FCFS scheduling for processes that all arrive at time 0.

processes = [("P1", 5), ("P2", 3), ("P3", 2)]   # (name, burst time)

clock = 0
total_wait = 0
print("Process  Burst  Waiting  Turnaround")
for name, burst in processes:
    waiting = clock
    clock += burst
    turnaround = clock
    total_wait += waiting
    print(f"{name:7}  {burst:5}  {waiting:7}  {turnaround:10}")

print("Average waiting time:", round(total_wait / len(processes), 2))
