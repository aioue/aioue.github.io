---
layout: post
title: Mac dictation through a Qudelix-5K, and why the music drops to phone quality
description: "A Bluetooth mic forces the call profile, so music drops to 16 kHz while you talk. A LaunchAgent now uses the earbuds as the mic when they are on."
date: '2026-11-28 18:00:00 +0000'
last_modified_at: '2026-11-28'
tags: [macos, bluetooth, audio, qudelix, dictation]
hidden: false
---

I want to talk to my Mac instead of typing, and keep Spotify at full quality while I hold the talk key. With the mic on a Qudelix-5K over Bluetooth, that can't happen: the mic forces the whole link into call mode.

## Setup

- Mac mini M1, macOS 26. No built-in mic.
- Qudelix-5K over Bluetooth, strapped to a wired Sennheiser Game One.
- Spotify playing through the Qudelix.
- SpeakEasy for push-to-talk dictation: hold `fn`, speak, and an on-device Parakeet model pastes the text into the focused app.

## "Could not understand"

Every dictation came back "Could not understand". The transcription was fine. My saved mic, a pair of EarFun Air Pro 3 earbuds, wasn't connected. SpeakEasy's fallback skips Bluetooth mics on purpose, to avoid the call-mode switch, so it picked BlackHole 2ch. That's a virtual device, and it recorded pure digital silence at -91 dB.

## The Qudelix mic works, the music doesn't

Pointing SpeakEasy at the Qudelix's own mic fixed dictation. But every press paused Spotify, which then played at phone quality while I held the key and paused again on release. Measured on the Mac, the Qudelix output went from 44.1 kHz to 16 kHz while recording and back after release. The mic took 0.3 to 5 s to go live.

That's classic Bluetooth. The music profile (A2DP) is one-way. Sending mic audio needs the call profile (HFP), and HFP replaces A2DP for the whole link. [Apple documents this](https://support.apple.com/102217).

Earlier days worked without the dip only because the EarFun earbuds were the mic and the Qudelix just played music.

## What I looked at

- LE Audio (LC3) is built to keep stereo music while the mic is on. [Windows 11 does 32 kHz stereo with the mic active](https://windowsforum.com/threads/windows-11-le-audio-stereo-music-with-mic-active-buds-benefit.379285/). The Qudelix-5K (QCC5124, Bluetooth 5.0) predates it, and macOS doesn't offer LE Audio for third-party headsets. A USB LE Audio dongle such as the FlooGoo FMA120 is the usual workaround.
- The [Qudelix-5K Plus](https://www.qudelix.com/products/qudelix-5k-plus-bluetooth-dac-amp) launched on 17 November 2026: QCC5181, Bluetooth 6.2, Snapdragon Sound V2, aptX Lossless. Its [spec page](https://qudelix.gitbook.io/home/5k-plus) doesn't list LE Audio, and Macs don't use aptX, so on a Mac it would behave the same.
- USB-C. The 5K [spec](https://qudelix.gitbook.io/home/5k) lists "USB MIC" next to USB DAC playback, with no driver needed on macOS. That should give full-quality music and a mic at once. I haven't tested it. One [forum thread](https://forum.qudelix.com/post/option-to-disable-mic-sleep-in-usb-mode-13497886) reports audio cutting out for a second when the USB mic turns on and off with push-to-talk on Windows.

## The Game One bonus

Having the Qudelix strapped onto a wired headset with its own boom mic turns out to be useful. The 5K's 3.5 mm jack takes a 4-pole headset plug, and the Qudelix app can use the headset's mic instead of its own ([review](https://www.headphonesty.com/2023/03/review-qudelix-5k/)). The setting is `MIC SELECTION` = `Earphone Inline Mic`. The boom sits by my mouth; the Qudelix's built-in mic sits up on the headband.

Over Bluetooth it doesn't help the music: any mic still forces call mode. It matters for the wired routes:

- Qudelix over USB-C with the inline mic selected. [Forum users](https://forum.qudelix.com/post/earphone-inline-mic-with-voice-call-12795356) pair that with `USB DAC FS` = `44.1 KHz with Mic` or `48 KHz with Mic`. Music and boom mic over one cable, if it behaves on macOS.
- Or skip the Qudelix: the Game One straight into the Mac mini's 3.5 mm jack might give wired music plus the boom mic, with nothing to switch.

Both are untested. Another time.

## Where it stands

A small LaunchAgent checks every 15 seconds whether the EarFun earbuds are connected and sets SpeakEasy's input to match. With the earbuds in, they are the mic and the Qudelix plays music untouched. Without them, SpeakEasy falls back to the Qudelix mic and I accept the dip so I can still be heard.
