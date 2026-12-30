---
date: "2018-08-15T20:53:25Z"
author: "Ramon Dev"
title: "Funny C code"
draft: false
output: #html_document
  blogdown::html_page:
    highlight: pygments
params:
  theme: solarized-dark
categories: [ "Software" ]
tags: [ "c" ]
lastmod: "2026-12-30"
disable_mathjax: true
---

Here’s a little C puzzle. Have a look at the last argument to `printf`. Does this compile? If it does, what gets printed?

```c
#include <stdio.h>

int main(void)
{
    int p[] = {0, 1, 2, 3, 4, 5, 6, 7};
    int i = 3;

    printf("i[%d]=%d\n", i, i[p]);
    return 0;
}
```

The output is exactly

```text
i[3]=3
```

The `i` on the left is just a letter in the format string. The fun part is on the right. C defines `a[b]` as `*((a) + (b))`. Here `p` converts to a pointer to its first element, and we can add an integer to a pointer in either order.

```text
i[p] → *(i + p) → *(p + i) → p[i]
```

Try changing the fourth element to `42`. Now the program prints `i[3]=42`. That rules out a rather boring explanation for the first result, namely that the index and the value happened to be the same.

I still write `p[i]`. I’d rather save the puzzle for the blog than for whoever has to maintain my code.
