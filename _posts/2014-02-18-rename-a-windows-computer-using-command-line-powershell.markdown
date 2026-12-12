---
layout: post
title: Rename a Windows computer using command line powershell
description: "One netdom renamecomputer line that takes the current name from the COMPUTERNAME environment variable and sets a new one."
date: '2014-02-18 21:16:25'
last_modified_at: '2026-12-12'
---

Rename the computer from a command prompt or PowerShell with netdom, replacing myname with the new name.

`netdom renamecomputer "$env:COMPUTERNAME" /Newname "myname"`