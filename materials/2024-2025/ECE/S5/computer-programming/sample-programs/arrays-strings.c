/* DEMONSTRATION MATERIAL - original sample, not official VJCET or university material. */
#include <stdio.h>
#include <string.h>

int main(void) {
    int marks[5] = {70, 82, 65, 90, 77};
    int sum = 0;
    for (int i = 0; i < 5; i++) sum += marks[i];
    printf("Average: %.2f\n", sum / 5.0);

    char word[] = "engineer";
    int len = (int)strlen(word);
    printf("Length: %d\nReversed: ", len);
    for (int i = len - 1; i >= 0; i--) putchar(word[i]);
    putchar('\n');
    return 0;
}
