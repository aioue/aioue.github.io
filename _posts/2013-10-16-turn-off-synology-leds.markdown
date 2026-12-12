---
layout: post
title: Turn off Synology LEDs
description: "Three echo commands to /dev/ttyS1, one each for the power, status and copy LEDs."
date: '2013-10-16 17:33:19'
last_modified_at: '2026-12-12'
---

Writing to the serial device /dev/ttyS1 switches off the power, status and copy LEDs on a Synology.

```bash
# Power LED off
echo \\6 >/dev/ttyS1
# Status LED off
echo \\7 > /dev/ttyS1
# Copy LED off
echo \\B > /dev/ttyS1
```
