---
title: "Intel interview"
author: "Ramon Dev"
date: "2017-03-15T14:53:25Z"
output: #html_document
  blogdown::html_page:
    highlight: pygments
params:
  theme: solarized-dark
categories: [ "Software" ]
tags: [ "Intel", "interview", "c" ]
lastmod: "2026-12-30"
---

![Intel logo](intel_logo.jpg)

When I interviewed at Intel, I had two hours to solve three problems online. I remember the examples better than I remember the bounds on the inputs. These are my notes from 2017, with the C solutions revisited. I’ve made the assumptions explicit where they matter.

## Training test {#training-test}

Find an **equilibrium index** in an array. The sum to its left must equal the sum to its right. Leave out the element at the index itself.

```text
-1   [3]   -4   5   1   -6   2   1
```

Index 1 works with zero-based indexing. On the left I get −1, and on the right I get −4 + 5 + 1 − 6 + 2 + 1 = −1. I originally called this a palindrome. Try reading the array backwards and you’ll see why that was a poor choice of words.

Any matching index will do. I use −1 if none exists. With 32-bit `int` inputs and a length that fits in `int`, a `long long` is enough for the sums.

```c
int solution(int A[], int N)
{
    long long left = 0, right = 0;
    for (int i = 0; i < N; ++i)
        right += A[i];

    for (int i = 0; i < N; ++i) {
        right -= A[i];
        if (left == right)
            return i;
        left += A[i];
    }
    return -1;
}
```

Two passes and constant extra space. The only trick is the order of the three operations in the second loop.

## First exercise — powers of two {#1st-exercise}

For a positive integer `N`, find the largest exponent `k` for which 2<sup>k</sup> divides `N`. Take 24. Halving it gives 12, 6, 3. That last number is odd, so the answer is 3.

My first solution kept doubling a signed integer until it exceeded `N`. On a machine with 32-bit integers, try that with 1,073,741,824. The next power of two won’t fit. It’s simpler to make the input smaller.

```c
int solution(int N)
{
    if (N <= 0)
        return -1;

    int k = 0;
    while (N % 2 == 0) {
        N /= 2;
        ++k;
    }
    return k;
}
```

This takes exactly `k` divisions. Zero needs special treatment because every power of two divides it.

## Second exercise — painting a wall {#2nd-exercise}

The array gives the height of each column of a wall. A brush paints a horizontal line one unit high. It can’t cross a gap. How many strokes do I need?

```text
1  3  2  1  2  1  5  3  3  4  2
```

<canvas id="intel_exo2" width="660" height="340" style="max-width:100%;height:auto" role="img" aria-label="Nine horizontal strokes. From the bottom row up, the five levels require one, three, two, two and one strokes."></canvas>
<script src="intel_interview_exo2.js"></script>

Counting by level gives 1 + 3 + 2 + 2 + 1 = **9**. That’s easy enough on paper. But a column can be 100 million units high. I don’t want to visit every row.

Instead, I count the *starts* of the strokes. At the first column I start one. From height 1 to 3 I start two more. On the way down from 3 to 2 I finish one, which costs me nothing because I counted it when I started it. Every rise contributes exactly its height difference.

```c
int solution(int A[], int N)
{
    int previous = 0;
    long long strokes = 0;
    for (int i = 0; i < N; ++i) {
        if (A[i] > previous)
            strokes += A[i] - previous;
        if (strokes > 1000000000)
            return -1;
        previous = A[i];
    }
    return (int)strokes;
}
```

One pass, constant extra space, and the same running time for a wall of height 1 or 100 million. The exercise requires −1 above a billion strokes. Exactly a billion is fine.

## Third exercise — the lift {#3rd-exercise}

There are `N` people waiting in order. The lift takes at most `X` people and at most `Y` kilograms. Person `i` weighs `A[i]` and wants floor `B[i]`, between 1 and `M`. Nobody can jump the queue. Count each distinct destination once per trip, then add a stop for the return to the ground floor.

```text
Weights       60  80  40
Destinations   2   3   5
Capacity       2 people, 200 kg
```

The first two passengers travel together. The lift stops at 2, 3 and the ground floor. The third passenger travels alone to 5, followed by another return. **Five stops.**

I used to clear an array of `M` floors before each trip. Instead I store the number of the last trip that visited each floor. The first passenger’s position in the queue, plus one, makes a perfectly good trip number. Zero means the floor has never been visited.

```c
#include <limits.h>
#include <stdlib.h>

int solution(int A[], int B[], int N, int M, int X, int Y)
{
    if (N == 0)
        return 0;
    if (N < 0 || M <= 0 || X <= 0 || Y <= 0)
        return -1;

    int *visited = calloc((size_t)M, sizeof *visited);
    if (!visited)
        return -1;

    long long stops = 0;
    int i = 0;
    while (i < N) {
        int first = i;
        int remaining = Y;
        while (i < N && i - first < X) {
            if (A[i] <= 0 || A[i] > Y || B[i] < 1 || B[i] > M) {
                free(visited);
                return -1;
            }
            if (A[i] > remaining)
                break;
            remaining -= A[i];
            int floor = B[i] - 1;
            if (visited[floor] != first + 1) {
                visited[floor] = first + 1;
                ++stops;
            }
            ++i;
        }
        ++stops;  // Back to the ground floor.
    }
    free(visited);
    return stops > INT_MAX ? -1 : (int)stops;
}
```

This costs O(N + M) time and O(M) space. I return −1 for an impossible passenger, invalid limits, allocation failure or a result too large for `int`. The overweight case matters. Without it, an empty lift can keep returning for the same passenger forever.

All four snippets use the name `solution` because that’s how I remember submitting them. Compile them separately.
