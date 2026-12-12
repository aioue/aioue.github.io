---
layout: post
title: How to log in as Windows domain admin without knowing the domain
description: "Type (local) in place of the domain in the username and it is converted to the real domain name, so the administrator password alone gets you in."
date: '2012-05-28 14:04:09'
---

Want to log in as the domain administrator but don't know the domain?
Use the following username:

```
(local)\administrator
```

(local) will get converted behind the scenes to the domain name and as long as your password is correct, you'll be able to log in.
