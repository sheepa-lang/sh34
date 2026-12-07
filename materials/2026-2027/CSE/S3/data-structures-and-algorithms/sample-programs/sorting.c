/* DEMONSTRATION MATERIAL - original sample, not official VJCET or university material. */
#include <stdio.h>

void print_array(const char *label, int a[], int n) {
    printf("%s:", label);
    for (int i = 0; i < n; i++) printf(" %d", a[i]);
    printf("\n");
}

void bubble_sort(int a[], int n) {
    for (int i = 0; i < n - 1; i++)
        for (int j = 0; j < n - 1 - i; j++)
            if (a[j] > a[j + 1]) { int t = a[j]; a[j] = a[j + 1]; a[j + 1] = t; }
}

void insertion_sort(int a[], int n) {
    for (int i = 1; i < n; i++) {
        int key = a[i], j = i - 1;
        while (j >= 0 && a[j] > key) { a[j + 1] = a[j]; j--; }
        a[j + 1] = key;
    }
}

int main(void) {
    int x[] = {29, 10, 14, 37, 13};
    int y[] = {29, 10, 14, 37, 13};
    int n = sizeof(x) / sizeof(x[0]);
    bubble_sort(x, n);    print_array("Bubble sort   ", x, n);
    insertion_sort(y, n); print_array("Insertion sort", y, n);
    return 0;
}
