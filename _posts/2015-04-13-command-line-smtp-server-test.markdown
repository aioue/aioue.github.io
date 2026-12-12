---
layout: post
title: Command line SMTP server test
description: "swaks sends a test mail to an SMTP server with one command, and adds auth and TLS with extra flags. Handy for checking a mail server from the shell."
date: '2015-04-13 10:41:32'
last_modified_at: '2026-12-12'
---

[Swaks - Swiss Army Knife for SMTP](http://www.jetmore.org/john/code/swaks/)  

Swaks sends a test message through a mail server from the command line.  

    swaks --to foo@bar --from acme@roadrunner --server mailserver.com

Supports TLS

    swaks --to foo@bar.com --from acme@roadrunner --auth-user someusername --auth-password somepassword --server mailserver.com --tls
