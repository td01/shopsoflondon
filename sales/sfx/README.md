# Recorded sound for TOKO London

The street sound is generated in the browser. You can add real recordings
alongside it. Put audio files in this `sfx/` folder next to `index.html` and
list them in `sfx/manifest.json`. If there is no manifest, nothing changes.

Use files you recorded yourself or have a licence for (for example CC0
recordings). Keep loops short (20 to 60 seconds), and use mp3, ogg or m4a.

## manifest.json

Copy `manifest.example.json` to `manifest.json` and edit it.

Each sound has:

| field   | meaning |
|---------|---------|
| `id`    | your own name for it |
| `file`  | the file name in this folder |
| `type`  | `"loop"` for a constant bed, `"oneshot"` for single sounds |
| `gain`  | loudness, 0 to 1 (start around 0.2 for loops, 0.5 for one-shots) |
| `when`  | optional conditions, all must match (see below) |
| `every` | one-shots only: `[min, max]` seconds between plays, at random |
| `event` | one-shots only: play on a game event instead of a timer |
| `rate`  | optional `[min, max]` playback speed, for variety |

`when` can contain:

- `phase`: any of `"day"`, `"dusk"`, `"night"`
- `weather`: any of `"clear"`, `"rain"`, `"snow"`, `"fog"`
- `season`: any of `"xmas"`, `"none"` and the other seasons in the app
- `streets`: street keys, e.g. `"ox"` Oxford St, `"rg"` Regent St, `"cb"` Carnaby St, `"so"` Soho St
- `inside`: `true` only inside shops, `false` only outdoors
- `hours`: `[from, to]` in the visitor's local time, e.g. `[5, 9]`

Events available now: `"bus-stop"` (a bus pulls in near you) and
`"bus-pull-away"`. Event sounds are panned and get quieter with distance.

Loops fade in and out over about a second as conditions change.
