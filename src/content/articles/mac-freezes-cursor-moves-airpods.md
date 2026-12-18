---
title: "MacBook Screen Frozen but Cursor Moves? What Helped"
date: 2026-11-10
lastmod: 2026-12-18
description: "MacBook screen frozen but the mouse still moves? I tested AirPods and Bluetooth, checked WindowServer logs, and found that restarting brought temporary relief."
tags: [macos, bluetooth, debugging]
publish: true
thumbnailUrl: "https://hjg7utvb61vbii2b.public.blob.vercel-storage.com/marketing/32406863e1d52a2cd0d18f27445bb3ff38f53354832b236b06fc4b5aa8cf8b58.webp"
language: "en"
keywords: [MacBook screen frozen but cursor moves, AirPods Mac freezing, WindowServer render timeout, WindowServer high CPU, HDR display preset]
---

# MacBook Screen Frozen but Cursor Moves? What Helped

App animations on my MacBook Pro froze for several seconds at a time while the cursor kept moving. Turning off Bluetooth briefly helped in November. The stalls came back in December and continued with Bluetooth off. Restarting brought immediate, temporary relief. The original XDR display preset was still active when the stalls stopped.

![A hand closes an earbud case beside three identical animation frames and a red paper cursor](https://hjg7utvb61vbii2b.public.blob.vercel-storage.com/marketing/32406863e1d52a2cd0d18f27445bb3ff38f53354832b236b06fc4b5aa8cf8b58.webp)

## Test AirPods and Bluetooth one at a time

In November, my AirPods Pro were sitting on the table, out of their case. I put them away and turned Bluetooth back on. The Mac felt normal again without a restart. Since I changed both things, I still don't know what putting the AirPods away would have done on its own.

If the cursor still moves while your apps freeze and your AirPods are out of their case, try changing one thing at a time.

1. Note the time of a freeze and what you were doing when it happened.
2. Put the AirPods in their case, close the lid, and leave Bluetooth on. Keep your apps and display settings as they are. Repeat the action that was freezing for a minute or two.
3. If the freezes continue, briefly switch off Bluetooth in **System Settings → Bluetooth** and repeat the same action. Use the MacBook's keyboard and trackpad or have wired input ready. Turn Bluetooth back on after the comparison. [Apple's Bluetooth instructions](https://support.apple.com/en-za/guide/mac-help/blth1008/mac)

A quiet minute is a clue. If the freezes return, repeat the comparison while they're happening and see whether the same change helps again.

If the freezes repeatedly coincide with your AirPods switching to the Mac, you can try disabling automatic switching as a separate test. I haven't tried that for these freezes. [Apple's AirPods switching instructions](https://support.apple.com/en-ie/104988)

## WindowServer render timeouts in November

On November 10, 2026, animations stalled in several apps on my M5 Pro MacBook Pro running macOS 27.2 (build 26B123). The cursor kept moving across the built-in screen. Codex compared the changes I made with messages from WindowServer, the macOS process that puts app windows on screen. The recurring message was `synchronize timed out`.

| Local time | What changed | What the log showed |
| --- | --- | --- |
| 10:23:39 | Screen Sharing disconnected | Dozens of timeout lines in the following minute. |
| 10:25:27 | I switched from ProMotion to fixed 60 Hz | 13 timeout lines in the previous 30 seconds and 11 in the next 30. I could still see freezes. |
| 10:28:40 | I turned off Bluetooth | The visible freezes stopped. The log stayed clear of timeouts through 10:30:26, including after I restored ProMotion at 10:29:41. |
| 10:32:59 | The next burst began | 17 timeout lines in under a second, just before Bluetooth came back on. |
| 10:33:03 | Bluetooth logged `PoweredOn` after I put the AirPods away | No more timeout lines through 10:34:08. |

Those are counts of log lines. One stall can produce several. The last check after Bluetooth came back on lasted about a minute.

While Bluetooth was on, a Bluetooth audio service called `audioaccessoryd` was restarting in a second, inactive login session about every ten seconds. In recurring cycles, a related login event came about a second before a WindowServer timeout. One cycle logged “Incoming connection is out of ear.” The device behind that message is still unknown. The service also restarted during quiet periods, including after I turned off Bluetooth.

There's an older firsthand report of a MacBook Pro lagging when its owner opened an AirPods case. In that case the cursor slowed down too. [AirPods turn my Mac laggy](https://apple.stackexchange.com/questions/458088/airpods-turn-my-mac-laggy)

### Check your own freeze times in Terminal

Use the time of a visible freeze to look for the same WindowServer message. Replace the example times with your own before-and-after windows of equal length and run the command once for each. It reads logs without changing settings.

```bash
/usr/bin/log show --style compact \
  --start "2026-11-10 10:24:57" --end "2026-11-10 10:25:27" \
  --predicate 'process == "WindowServer" AND eventMessage CONTAINS[c] "synchronize timed out"'
```

If lines cluster around the times you wrote down, compare those bursts across the two windows. If the freezes keep happening without matching lines, use the visible stalls to judge your test.

## WindowServer CPU spikes during the December freezes

This time, even the cursor sometimes stopped. The stalls continued with Bluetooth off, after I logged out of the other macOS session, and after I quit several apps. I tried forgetting the AirPods alongside other changes, so I couldn't tell what effect it had. I also disabled the system pairing service. It came back after reboot. I still don't know whether the AirPods or the pairing service contributed to the stalls.

In each of the three captures I took during a WindowServer CPU spike, at least 97% of its main-thread samples showed it handling notifications about changes in Extended Dynamic Range (EDR) headroom, the extra brightness available for HDR highlights. WindowServer also logged hundreds of buffer clears around those spikes. I suspect this work kept WindowServer too busy to render smoothly.

## What restarting changed

I counted distinct WindowServer connection IDs in three roughly five-minute windows of buffer-clear log messages.

| Log window | Display preset | Distinct connection IDs in buffer-clear messages |
| --- | --- | ---: |
| Before restart | Original XDR preset | 2,033 |
| After restart, before switching presets | Original XDR preset | 23 |
| After switching presets | Apple Display (P3-500 nits) | 24 |

I'd need to track the connections themselves to tell how many were live, whether any were stuck, or whether there was a leak. Restarting gave me a fresh WindowServer instance and fresh client connections. That likely left WindowServer with less connection state to manage. I still don't know what triggered the stalls.

## Testing the Apple Display (P3-500 nits) preset

About five minutes after restarting, I switched from the original HDR-capable XDR preset to **Apple Display (P3-500 nits)** to limit peak brightness and see if the freezes became less frequent. The logs still showed headroom changes and render timeouts with P3-500 active. [Apple's guide to display presets](https://support.apple.com/en-gb/108321)

Over the next roughly 19.5 hours of logs, I saw no similar surge in logged connection IDs. Only five IDs appeared in buffer-clear messages for the first time that morning. My XDR comparison used much shorter windows. If the stalls come back, I'd try switching presets while they're happening, before restarting, to see whether the switch itself helps.

*I experienced the freezes and made the changes above. Codex helped analyze the macOS logs, research related reports, and write this article.*
