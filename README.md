# Telegram Desktop — UCFour Fork (Windows ARM64 & x64)

A minimalist, performance-tuned fork of [Telegram Desktop](https://github.com/telegramdesktop/tdesktop) for **Windows on ARM64 (Qualcomm Snapdragon SQ1 / Surface Pro X)** and **Windows x64**, featuring Zed-inspired Lucide `1.75px` UI icons and native D3D11 rendering.

## Key Changes vs. Upstream

- **Native ARM64 & Static CRT:** Built with `/arch:armv8.2 /O2 /Oi /Ot /Gw /Gy` and static `/MT` CRT (`build_winarm` guarded so x64 builds remain clean). Produces a standalone portable `Telegram.exe` with zero external `VCRUNTIME`/`MSVCP` runtime DLL dependencies and auto-update disabled.
- **Graphics & 4K Video Pipeline:**
  - Native `QRhi D3D11` (`QT_WIDGETS_RHI_BACKEND=d3d11`, `QSG_RHI_BACKEND=d3d11`) and `D3D11VA` hardware decoding enabled by default on ARM64.
  - Shared `AVD3D11VADeviceContext` with `GetDeviceRemovedReason()` recovery (shared across Windows ARM64 and x64).
  - `SWS_FAST_BILINEAR` fast path for `P010LE → BGRA` and 4-thread parallel `sws_scale` for 4K sources on ARM64.
  - Orientation-aware `1440p` rasterization cap on ARM64 for smooth 1% low frame pacing, plus immediate frame-buffer teardown (`interrupt()`) on video stop.
- **High-RTT Streaming & Container Resilience:**
  - Up to 8 unthrottled MTP file sessions (clamped to `2 * clamp(idealThreadCount / 2, 2, 4)` on ARM64) and 28s remote lookahead.
  - `AVDISCARD_ALL` on unselected and `AV_DISPOSITION_ATTACHED_PIC` MP4 streams.
  - Bounded `AVERROR_INVALIDDATA` tolerance (up to 8 consecutive packets) before failing playback.
- **Memory & Scheduling Tuning (ARM64):**
  - Tighter caches (`QPixmapCache` 24 MB, `kDontCacheLottieAfterArea` 320², `kMaxInMemory` 4 MB, `RowsScrollCache` 96 / 16 MB with incremental eviction, 450px / r=12 blurred background).
  - Windows thread QoS (`ApplyCurrentThreadQoS`) prioritizing the main UI thread and setting `BackgroundEco` on background clip, streaming, speech, and wallet workers.
- **Zed-Matched Minimalist UI:**
  - 156 core chrome, folder, compose, and menu icons replaced with Lucide `1.75px` (`2.0px` micro-badges) encoded as white-on-black luminance masks for full dynamic `.tdesktop-theme` tinting.

## Build Instructions

All third-party libraries live under `..\Libraries` relative to the repository root (see `docs/building-win.md` for initial dependency preparation via `Telegram/build/prepare/prepare.py`).

### Windows ARM64 (Cross-Compile from x64)

```bat
call "C:\Program Files\Microsoft Visual Studio\18\Professional\VC\Auxiliary\Build\vcvarsall.bat" amd64_arm64
cmake -S . -B out -G "Visual Studio 18 2026" -A ARM64 ^
    -DDESKTOP_APP_DISABLE_AUTOUPDATE=ON ^
    -DTDESKTOP_API_ID=<YOUR_API_ID> ^
    -DTDESKTOP_API_HASH=<YOUR_API_HASH>
cmake --build out --config Release --target Telegram -- /m
```

### Windows x64

```bat
call "C:\Program Files\Microsoft Visual Studio\18\Professional\VC\Auxiliary\Build\vcvarsall.bat" amd64
cmake -S . -B out-x64 -G "Visual Studio 18 2026" -A x64 ^
    -DDESKTOP_APP_DISABLE_AUTOUPDATE=ON ^
    -DTDESKTOP_API_ID=<YOUR_API_ID> ^
    -DTDESKTOP_API_HASH=<YOUR_API_HASH>
cmake --build out-x64 --config Release --target Telegram -- /m
```

### Portable Packaging

Copy `Telegram.exe` and `modules\` (excluding `*.pdb`) from `out\Release\` (or `out-x64\Release\`) into a clean folder.

## License & Attribution

This source code is published under the **GPLv3 with OpenSSL exception** — see [LICENSE](LICENSE).

Forked from [telegramdesktop/tdesktop](https://github.com/telegramdesktop/tdesktop).
