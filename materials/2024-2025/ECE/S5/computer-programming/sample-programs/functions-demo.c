/* DEMONSTRATION MATERIAL - original sample, not official VJCET or university material. */
#include <stdio.h>

int square(int x) { return x * x; }

void swap(int *a, int *b) { int t = *a; *a = *b; *b = t; }

long factorial(int n) { return n <= 1 ? 1 : n * factorial(n - 1); }

int main(void) {
    int p = 3, q = 8;
    printf("square(5) = %d\n", square(5));
    swap(&p, &q);
    printf("after swap: p=%d q=%d\n", p, q);
    printf("6! = %ld\n", factorial(6));
    return 0;
}
