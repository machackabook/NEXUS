# City environment integrations

## Spatial substrate — Mandelbrot

`mandelbrot-world.js` computes the Mandelbrot escape-time field locally and deterministically. The fractal is used as an abstract spatial substrate and visual terrain layer; it is not geographic data. District anchors derive from fixed complex-plane seeds, and the canvas uses the same camera transform as the city map.

Equation: (z_{n+1}=z_n^2+c), starting with (z_0=0). Points that remain bounded after the iteration limit belong to the rendered set; escape iteration counts create the surrounding color field.

## Sound substrate — Shepard Tone Engine

Source project: https://github.com/Azazeleous/Geocore-Shepopalopadousard-Tone-Engine

The source repository is a standalone React 19 / TypeScript / Vite browser workstation with Web Audio synthesis and export. Its README documents continuous/discrete Shepard synthesis, octave layers, layer weighting, timbre presets, waveform/spectrum/spectrogram visualizers, and WAV export. It does not currently publish an importable package/API. Therefore `shepard-audio.js` is a small city-side Web Audio adapter using the Shepard-loop concept; it does not claim to import the source application's internal code. A later package extraction can replace this adapter without changing the city interface.

Audio is opt-in and begins only after a user gesture. No audio is autoplayed.

## Root entry point

The repository root `index.html` is the GitHub Pages/site entry point. The full city application remains in `docs/city/index.html` with its local assets alongside it. The root page is a lightweight launcher, not a cryptographic nonce, identity token, or BLE challenge.

## Trust boundaries

- Browser-local city state is unanchored and user-controlled.
- Enclave provisioning is local and separate from browser storage.
- BLE authentication is a server/native transport protocol; browser proximity alone is not trusted.
- Gemini/provider credentials remain server-side.
- ADAM promotion remains Observe → Propose → Validate → Promote, with human approval.
