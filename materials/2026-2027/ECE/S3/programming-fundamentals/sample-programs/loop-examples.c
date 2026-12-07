/* DEMONSTRATION MATERIAL - original sample, not official VJCET or university material. */
#include <stdio.h>

int main(void) {
    for (int i = 1; i <= 5; i++)
        printf("7 x %d = %d\n", i, 7 * i);

    int n = 4821, sum = 0;
    while (n > 0) { sum += n % 10; n /= 10; }
    printf("Digit sum: %d\n", sum);

    int k = 1;
    do { printf("k = %d\n", k); k++; } while (k <= 3);
    return 0;
}
