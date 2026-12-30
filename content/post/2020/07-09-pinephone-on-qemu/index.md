---
title: "Pinephone emulation on qemu"
author: "Ramon Dev"
date : 2020-07-09T10:40:33+02:00
draft: false
categories: [ "Software" ]
tags : [ "pinephone", "pine64", "linux", "qemu" ]
lastmod: "2026-12-30"
disable_mathjax: true
---

**Archive note.** This is the setup I used in July 2020 with Manjaro ARM 20.06 Alpha 5 and my `pinephone_wip` branch of QEMU. I couldn’t verify a public download for either dependency during this update. The [device tree source](dts_pinephone) and [compiled device tree](dts_pinephone.dtb) are still bundled with this post. They won’t add a PinePhone machine to a stock QEMU build.

![The original PinePhone](pinephone.jpg)

What interested me about the PinePhone was the possibility of booting a phone’s Linux image on my development machine. The handset I was targeting had an Allwinner A64, 2 GB of RAM and a Mali-400 MP2 GPU. How much hardware did I actually have to emulate to get a shell?

I implemented enough of the board in QEMU to reach a serial console. My patch didn’t emulate the GPU. The kernel still had a description of the real phone’s hardware, though, and trying to initialise missing devices gave me a kernel panic. That’s why changing the device tree was part of the experiment.

## Extract the boot files

I used the Plasma Mobile image named `Manjaro-ARM-plasma-mobile-pinephone-alpha5.img.xz`. If you have an archived copy, start in a fresh directory containing that file. Keep the same shell for the commands below.

```bash
work=$PWD
img="$work/Manjaro-ARM-plasma-mobile-pinephone-alpha5.img"
xz -dk "$img.xz"
mkdir "$work/boot-mount" "$work/qemu_img"
fdisk -u sectors -l "$img"
```

The first partition on **my image** started at sector 62,500. With 512 bytes per sector, its byte offset was 32,000,000. Check both numbers against your own partition table before using this example.

```bash
sudo mount -o loop,ro,offset=$((62500 * 512)) "$img" "$work/boot-mount"
cp "$work/boot-mount/Image" "$work/qemu_img/"
cp "$work/boot-mount/initramfs-linux.img" "$work/qemu_img/"
cp "$work/boot-mount/dtbs/allwinner/sun50i-a64-pinephone.dtb" "$work/qemu_img/"
sudo umount "$work/boot-mount"
```

## Tell Linux which devices exist

The `.dtb` file is the binary description read by the kernel. To see the changes, save the [modified source](dts_pinephone) as `dts_pinephone` in the working directory. With the device tree compiler installed, you can inspect the original and compile the modified version.

```bash
dtc -I dtb -O dts -o original.dts qemu_img/sun50i-a64-pinephone.dtb
dtc -I dts -O dtb -o qemu_img/dts_pinephone.dtb dts_pinephone
```

Alternatively, save the [binary I used](dts_pinephone.dtb) directly as `qemu_img/dts_pinephone.dtb`. Leave the phone’s original blob intact. With dtc 1.6.1, the archived source produces warnings about device references and interrupt controllers, but the result matches the bundled binary byte for byte.

## Build the patched emulator

My original repository was `https://github.com/rdev0x1/qemu.git`. These commands assume you already have that source tree in `qemu/`, including the historical branch. I’ve kept the build target from that tree.

```bash
cd "$work/qemu"
git checkout pinephone_wip
./configure --target-list=aarch64-softmmu
make -j4 aarch64-softmmu/all
./aarch64-softmmu/qemu-system-aarch64 -machine help | grep pinephone
```

Check the last line first if you already have a binary. If the machine is missing, editing the kernel command line won’t help.

## Boot to the serial console

```bash
./aarch64-softmmu/qemu-system-aarch64 -M pinephone \
  -sd "$img" -snapshot \
  -kernel "$work/qemu_img/Image" \
  -initrd "$work/qemu_img/initramfs-linux.img" \
  -serial mon:stdio -nographic \
  -append 'maxcpus=4 earlycon=uart8250,mmio32,0x1c28000 console=ttyS0,115200n8 root=/dev/mmcblk0p2 rw' \
  -dtb "$work/qemu_img/dts_pinephone.dtb"
```

I’ve added `-snapshot` so that disk writes from a test boot are discarded on exit. The original image used the login `manjaro` and password `1234`. Here’s the useful part of my 2020 console log.

```
Manjaro Linux 5.5.0-7-MANJARO-ARM (ttyS0)

manjaro-arm login: manjaro
Password:
Welcome to Manjaro-ARM
[manjaro@manjaro-arm `]$ uname -a
Linux manjaro-arm 5.5.0-7-MANJARO-ARM #1 SMP Fri Apr 17 17:05:01 +03 2020 aarch64 GNU/Linux
```

That login prompt was the point of the exercise. I could start experimenting with the ARM system without writing an SD card and rebooting a phone for every change.
