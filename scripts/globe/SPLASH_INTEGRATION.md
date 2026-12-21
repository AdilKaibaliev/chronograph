# Earth, Moon and the night globe

## Startup

The inline intro replaces the static #atlasBootScreen logo before loading map styles.
The atlas boot script works concurrently. Its data-atlas-ready flag indicates
when the map is available. Only the localized Open atlas button dismisses the
scene. The intro makes .app inert and restores the previous state on exit.

The intro has no timer or automatic dismissal. The button works
immediately even if the atlas is still loading. Loader errors and retries
are accessible before and after entry. Pause, a hidden document and reduced
motion stop the animation. Only active time advances the simulation.
Drag with a mouse or touch, or focus the globe and use arrow keys and Home.
The tracked view uses a two-body trajectory seeded with JPL Horizons
vectors at 2025-09-29 01:00 TDB. One second advances the scene by six
minutes. The virtual camera uses a wider angle for the background sky.
The shot is independent of the selected historical year and the local clock.
A 2D renderer handles WebGL loss.

## Clock audio

The SEO build bundles clock.js and clock.css with the intro. A single set
of controls moves to the atlas header beside the guide link. The first
visit requests autoplay at 65 percent. If the browser requires activation,
the intro indicates that the first touch can start the clock. A pointer,
touch or keyboard action can resume the audio context. Mute applies to this
visit. The volume persists locally in chronograph.clock.v1.
The document preloads the clip for both Web Audio and HTML audio. Hidden tabs
suspend, and embedded comparison maps never start a second clock.

assets/globe/echo-clock.mp3 is an original stereo excerpt of Echo of
Centuries II at 32 kHz and 96 kbit/s. It includes short guard bands around
twelve one-second beats. A short blend in the decoded buffer bridges the
join. The audio clock runs independently of rendering and playback speed.
The volume falls during entry and reading, and rises during playback.
The startup size check includes the whole file even if playback is blocked.

## Map

The globe uses the 2012 VIIRS composite for 2012–2015 and the 2016 composite
from 2016. The control displays the observation year. Switching it off
restores daylight colours. Earlier dates, flat projection and Future Events
have no night overlay. Both survey textures load on demand. A smaller 2016
image serves the intro. The two views share the Blue Marble base image.
The source and derivative details are in assets/globe/sky-sources.json.

## Verification

Run scripts/i18n/build.cjs and scripts/seo/build.cjs with Node before testing
the packaged files. The release gate runs scripts/globe/renderer-test.cjs,
scripts/globe/design-test.cjs (including splash-test.cjs and clock-test.cjs) and
scripts/seo/loading-test.cjs. Test the current domain with direct links for
2011, 2012, 2015, 2016 and 2026 and a return to an early year. Check the date
control in all three languages and switch between the globe and flat map.
