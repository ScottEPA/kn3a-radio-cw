# KN3A Icom Radio + Band Scope

Scott Lithgow, KN3A · Ham2K HaLo dashboard · 0.9.17

Control an IC-7300 MK2, original IC-7300 or IC-705 alongside a live spectrum and waterfall. Adapted from Sebastian Delmont’s [KI2D Radio Panel](https://github.com/ham2k/extensions/tree/main/extensions/dashboard/ki2d-radio-panel) and [Ham2K Band Scope](https://github.com/ham2k/extensions/tree/main/extensions/dashboard/ham2k-band-scope).

[Download kn3a-radio-cw-0.9.17.h2kext](kn3a-radio-cw-0.9.17.h2kext?raw=true)

Install the downloaded .h2kext in HaLo and add KN3A Icom Radio + Band Scope to a dashboard. Requires API 34, radio write access and raw radio access for Icom CI-V commands. Start with Automatic for the logging radio. For a renamed radio, select the receiver and appropriate S-meter fallback. Each placement uses one receiver.

## Fine Tune in v0.9.17

Use the paired −50 Hz / +50 Hz and −10 Hz / +10 Hz buttons to adjust the receiver frequency. Both options start off. In panel settings, enable either or both.

- **Show Fine Tune below radio controls** adds a row below the band buttons.
- **Replace span presets with Fine Tune** puts the buttons above the band scope. Drag the frequency scale to adjust the displayed span.

## Operating the panel
- Follow the logging radio automatically or select a receiver manually. There’s an S-meter fallback for renamed radios. Tune from the frequency display, adjust mode, power and passband, and operate tuner and antenna controls where supported. The curved meters show received signal, transmit power and SWR. You can switch between S-units and estimated dBm.
- Use mode-specific bandwidth buttons for CW, SSB, data, RTTY and AM. They disappear in FM. P.AMP, ATT, NB and NR show their current states where supported. Operators can hide controls they don’t use.
- Jump among 160, 80, 40, 30, 20, 17, 15, 12 and 10 meters. Leaving a band with these buttons saves the frequency and mode for that radio, independently of its internal band stack.
- View the spectrum and waterfall, zoom from the frequency scale or select 25, 50, 100, 200 or 500 kHz. Full Band uses US band edges where available. Operators can adjust colors, floor, averaging, update rates, spot age and position, annotations and band-plan limits.
- Stack nearby callsigns in compact rows and hover to identify crowded spots. With the separate KN3A Scope Callsign Tags extension and annotations enabled, an unlogged call can stay visible at its original frequency after you tune away. Clicking the tag tunes back to it.
- Adjust the waterfall locally in 1 dB steps. The panel remembers those adjustments separately for each radio and band.
- Position the radio controls on the left, right or in the center. The scope’s frequency label can be hidden to avoid duplicating the centered readout. Seven readouts are available — Original Cyan, Digital LCD, Modern SDR, Recessed Display, Matching Dashboard, Classic Icom and Digital LCD – Turquoise.

## Known limitations and testing

Allowing HaLo to adjust the bandscope can enable wider spans but may override manual radio REF changes. Hide REF and use WF for local display adjustments. WF supports ±30 dB. Double-click the levels strip to reset the local override and spectrum levels.

KN3A tested v0.9.17 on the IC-7300 MK2, original IC-7300 and IC-705.

## Development

Using Node 24, run `npm install`, `npm run build`, then `npm test`. Zip only build/index.js and build/manifest.json at the archive root and use the .h2kext suffix. The builder embeds the scope license in index.js. The builder’s hook check skipped activation in the development environment because useBuiltinCountryFile was unavailable. The 13 simulated checks are separate from that check. test-tags.ts is a companion test fixture.

## Credits and licensing

Developed by KN3A with AI assistance. Radio Panel adaptations are covered by [MPL 2.0](https://www.mozilla.org/MPL/2.0/). Band Scope and panel theme adaptations under src/scope retain Sebastian Delmont’s MIT notice in [LICENSE-scope.txt](LICENSE-scope.txt).
