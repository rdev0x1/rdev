---
title: "Mysterious cltq x86 instruction"
author: "Ramon Dev"
date: "2017-02-18T23:10:20Z"
draft: false
output: #html_document
  blogdown::html_page:
    highlight: pygments
params:
  theme: solarized-dark
categories: [ "Software" ]
tags: [ "gcc", "c", "asm", "cltq", "bug" ]
lastmod: "2026-12-30"
disable_mathjax: true
---

I was working on some ugly C code when a function printed one pointer and its caller printed another. I suspected a GCC bug. Then I noticed a four-letter instruction between the call and the assignment.

Here’s the smallest example I could come up with. This is the **broken** version, on purpose.

`file1.c`

```c
#include <stdio.h>

int main(void)
{
    void *p = (void *)test_return();
    printf("caller: %p\n", p);
    return 0;
}
```

`file2.c`

```c
#include <stdio.h>

void *test_return(void)
{
    void *p = (void *)0x7fb380fd2e20;
    printf("callee: %p\n", p);
    return p;
}
```

I’m using a fixed bit pattern so the interesting bit is always set. Converting that integer to a pointer is implementation-defined. Neither function dereferences it.

## The warning I ignored

On the x86-64 Linux system I used in 2017, this was enough to reproduce the problem.

```bash
gcc -O0 -Wall -o test file1.c file2.c
./test
```

```text
callee: 0x7fb380fd2e20
caller: 0xffffffff80fd2e20
```

GCC warned about an implicit declaration of `test_return` and a cast from an integer of a different size. [GCC 14 made the missing declaration an error by default](https://gcc.gnu.org/gcc-14/porting_to.html#implicit-function-declaration). If your compiler stops here, it has already found the bug. The example still reproduces that behaviour with GCC 12.2. The output of this invalid program is far from guaranteed.

## What did cltq do?

Here’s the part of the original disassembly that matters, in AT&T syntax.

```asm
callq  400562 <test_return>
cltq
mov    %rax,-0x8(%rbp)
```

The callee returned a 64-bit pointer in `%rax`. The caller had never seen a declaration for `test_return`, so this compiler proceeded as if the function returned an `int`. On my machine that meant **32 bits** in `%eax`, the low half of `%rax`.

The cast I thought would fix things told the compiler to convert that signed integer into a pointer. The instruction `cltq` (called `cdqe` in Intel syntax) sign-extends `%eax` into `%rax`.

```text
Returned   00007fb3 80fd2e20
As int              80fd2e20
After cltq ffffffff 80fd2e20
```

The high bit of `0x80fd2e20` is one. Sign extension copies it into all 32 upper bits. Had that bit been zero, I’d have seen zeros instead. Either way, the original upper half was gone.

## The fix

Put the declaration in `file2.h` and include it in **both** C files so the compiler can check the definition too.

```c
void *test_return(void);
```

In `file1.c`, after adding `#include "file2.h"`, the assignment becomes simply `void *p = test_return();`. No cast required.

```bash
gcc -std=c17 -Wall -Wextra -Werror -o test file1.c file2.c
./test
```

Both lines now print the same pointer. I spent considerably longer reading the assembly than it would have taken me to read the first warning.
