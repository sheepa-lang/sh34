/* DEMONSTRATION MATERIAL - original sample, not official VJCET or university material. */
#include <stdio.h>
#define SIZE 4

int queue[SIZE];
int front = 0, count = 0;

void enqueue(int value) {
    if (count == SIZE) { printf("Queue full\n"); return; }
    queue[(front + count) % SIZE] = value;
    count++;
}

int dequeue(void) {
    if (count == 0) { printf("Queue empty\n"); return -1; }
    int v = queue[front];
    front = (front + 1) % SIZE;
    count--;
    return v;
}

void display(void) {
    printf("Queue (front to rear):");
    for (int i = 0; i < count; i++) printf(" %d", queue[(front + i) % SIZE]);
    printf("\n");
}

int main(void) {
    enqueue(1); enqueue(2); enqueue(3);
    display();
    printf("Dequeued: %d\n", dequeue());
    enqueue(4); enqueue(5);
    display();
    return 0;
}
