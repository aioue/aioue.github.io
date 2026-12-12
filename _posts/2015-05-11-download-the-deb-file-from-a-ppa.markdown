---
layout: post
title: Download a deb file from a PPA
description: "apt-get --download-only after adding the PPA leaves the .deb in /var/cache/apt/archives. The example fetches haproxy 1.5 from the vbernat PPA."
date: '2015-05-11 19:05:50'
last_modified_at: '2026-12-12'
---

To get the .deb for a PPA package without installing it, add the PPA and run apt-get with --download-only. The file ends up in the apt cache.

haproxy example

```shell
add-apt-repository ppa:vbernat/haproxy-1.5
apt-get update
apt-get clean
apt-get --download-only install haproxy
```

File is available at  

`/var/cache/apt/archives/haproxy_1.5.11-1ppa1~trusty_amd64.deb`
