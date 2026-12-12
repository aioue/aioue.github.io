---
layout: post
title: Convert AWS EC2 VolumeWriteOps to Ops/s
description: "CloudWatch's VolumeWriteOps is a per-minute count, while the EC2 volume tab shows ops/s. Divide by 60 for the average per second."
date: '2013-02-08 18:57:41'
---

When looking at the volume monitoring tab in EC2 you'll see write throughput measured in ops/s. In CloudWatch however you are given VolumeWriteOps, and it's not immediately obvious that this is per minute.    

To convert to average per second ops, divide by 60.