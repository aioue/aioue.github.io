---
layout: post
title: Enable ipv4 forwarding
description: "Write 1 to /proc/sys/net/ipv4/ip_forward to turn IPv4 forwarding on. It does not survive a reboot."
date: '2014-07-14 13:24:43'
---

enable ipv4 forwarding (not permanent over reboots!)

`echo 1 > /proc/sys/net/ipv4/ip_forward`
