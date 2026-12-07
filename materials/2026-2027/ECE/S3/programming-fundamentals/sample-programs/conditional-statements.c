/* DEMONSTRATION MATERIAL - original sample, not official VJCET or university material. */
#include <stdio.h>

int main(void) {
    int marks = 68;
    if (marks >= 75)      printf("Distinction\n");
    else if (marks >= 50) printf("Pass\n");
    else                  printf("Fail\n");

    int day = 3;
    switch (day) {
        case 1: printf("Monday\n");  break;
        case 2: printf("Tuesday\n"); break;
        case 3: printf("Wednesday\n"); break;
        default: printf("Another day\n");
    }
    return 0;
}
