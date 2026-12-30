---
title: "1+2+3+4+5+...=-1/12 ????"
author: "Ramon Dev"
date: "2018-11-03T14:53:25Z"
draft: false
categories: [ "science" ]
tags: [ "maths" ]
mathjax: true
# The theme also calls typesetPromise on DOMContentLoaded, racing auto-typesetting.
disable_mathjax: true
lastmod: "2026-12-30"
---

<script>window.MathJax = {tex: {inlineMath: [['$', '$']]}};</script>
<script defer src="https://cdn.jsdelivr.net/npm/mathjax@3/es5/tex-mml-chtml.js"></script>

A few months before I wrote this post, I came across a French video that seemed to turn a sum of positive integers into a negative fraction. If I give you €1 in the first second, €2 in the next, then €3, when exactly do you start owing me money?

<iframe title="The original French video about the sum of the positive integers" width="560" height="315" style="max-width:100%;height:auto;aspect-ratio:16/9;border:0" loading="lazy" src="https://www.youtube.com/embed/xqTWRtNDO3U" allowfullscreen></iframe>

The part I wanted to understand was why a calculation with a glaring error in it could still produce a number that mathematicians recognise.

## What happens if we just add? {#1st-approcah-how-you-are-supposed-to-compute-it}

Stop after $N$ seconds. Write the payments once in order and once backwards. Each pair adds up to $N+1$, and we’ve counted every payment twice.

<div>
$$S_N=1+2+\cdots+N=\frac{N(N+1)}{2}.$$
</div>

The totals go 1, 3, 6, 10, 15, … and grow without bound. **The ordinary series diverges.** That answers the question about the money.

## Where does the trick go wrong? {#2nd-not-rigourous-approach}

Let’s replay the argument. Give names to three series and pretend, for a moment, that each has a finite sum.

<div>
$$\begin{aligned}
A &= 1-1+1-1+\cdots \\
B &= 1-2+3-4+\cdots \\
S &= 1+2+3+4+\cdots
\end{aligned}$$
</div>

Drop the first term of $A$ and the remaining pattern looks like $-A$. So $A=1-A$, giving $A=1/2$. Add $B$ to a copy shifted one place to the right, and you appear to get $2B=A$, hence $B=1/4$.

Finally, subtract $B$ from $S$. The odd terms cancel and the even terms double.

<div>
$$S-B=4+8+12+\cdots=4S.$$
</div>

Dividing by $-3$ gives $S=-B/3$. Substitute the value of $B$ and out comes the famous $-1/12$.

I used to blame the order of addition. Look at the very first step. We haven’t even rearranged anything yet. The partial sums of $A$ alternate between 1 and 0. Extend any cutoff by one term and the answer changes. We assumed there was a limit before we’d checked that one existed.

## What Abel summation actually gives us {#abel-convergence-approach}

Here’s a way to make part of that calculation legitimate. Give each successive term a little less weight. For $0 < r < 1$, start with the geometric series

<div>
$$1-r+r^2-r^3+\cdots=\frac{1}{1+r}.$$
</div>

Let $r$ approach 1 from below. The right-hand side tends to $1/2$. That’s the *Abel sum* of $A$. We’ve specified exactly how to approach the endpoint.

To get the coefficients of $B$, multiply both sides by $r$ and differentiate inside the radius of convergence.

<div>
$$\begin{aligned}
\frac{d}{dr}\frac{r}{1+r}
  &= 1-2r+3r^2-4r^3+\cdots \\
  &= \frac{1}{(1+r)^2}.
\end{aligned}$$
</div>

Now the limit is $1/4$. The coefficient of $r^{n-1}$ is $(-1)^{n-1}n$. The exponent applies to the sign alone.

Can we use the same procedure on $S$? Replace $r$ by $-r$ in the last power series.

<div>
$$1+2r+3r^2+\cdots=\frac{1}{(1-r)^2}.$$
</div>

As $r$ approaches 1 this goes to positive infinity. **There is no finite Abel sum for the positive integers.** So where does the negative fraction come from?

## A detour through the zeta function

For real $s>1$, the [defining series for the Riemann zeta function](https://dlmf.nist.gov/25.2) converges.

<div>
$$\zeta(s)=\sum_{n=1}^{\infty}\frac{1}{n^s}.$$
</div>

Subtract twice the contribution of the even terms. In this range the calculation is legitimate.

<div>
$$\begin{aligned}
\eta(s)&=1-2^{-s}+3^{-s}-\cdots \\
       &=(1-2^{1-s})\zeta(s).
\end{aligned}$$
</div>

Try $s=-1$. The factor would be $1-4=-3$. There’s the same factor we saw in the trick. But plugging $-1$ into those infinite series takes us outside their range of convergence.

The way out is to extend the *function* beyond the region where we first defined it. This is called analytic continuation. I’ll borrow one result here, the [reflection formula for zeta](https://dlmf.nist.gov/25.4.E2). It relates the value we want to a convergent series on the other side, at $1-s=2$.

<div>
$$\begin{aligned}
\zeta(s) &= 2(2\pi)^{s-1}\sin\left(\frac{\pi s}{2}\right) \\
         &\quad {}\times \Gamma(1-s)\zeta(1-s).
\end{aligned}$$
</div>

At $s=-1$, the sine is $-1$, $\Gamma(2)=1$, and [the sum of the reciprocal squares](https://dlmf.nist.gov/25.6.E1) is $\zeta(2)=\pi^2/6$. So

<div>
$$\zeta(-1)=-\frac{1}{2\pi^2}\frac{\pi^2}{6}
=\boxed{-\frac{1}{12}}.$$
</div>

We can now check the earlier coincidence. Continuing the identity for $\eta$ gives $\eta(-1)=-3\zeta(-1)=1/4$, exactly the Abel value of the alternating series. We got there without assigning an ordinary sum to any of the three divergent series.

## So do the positive integers add up to −1/12? {#so-is-really-true-that-this-sum-equal-to--112-}

If I’m paying you by the second, keep the stopwatch running. After one minute you have €1,830.

If I ask for the **zeta-regularized value**, the answer is $-1/12$. The important part of the calculation is the change of question. That’s the step I missed the first time I watched the video.
