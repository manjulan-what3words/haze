# Haze

[Open Haze](https://manjulan-what3words.github.io/haze/)

A small, standalone rain player. Tap play, adjust the three volumes, or tap a sound name to mute and restore it. Birds cycles through the nightingale, original calls, a single two-note cuckoo call and small songbirds one recording at a time, with a one-second pause between them. The mix stays on this device. Reset mix restores rain at 8%, thunder at 9%, and birds at 85%.

## Offline listening

Open the page online once and wait for **Ready offline**. In Chrome on Android, open the menu and choose **Add to Home screen**. Install the app if prompted. If you clear site data, open it online again to refill the cache.

The optional sleep timer counts down from selection, including time spent paused. Background playback and timer accuracy depend on the browser and device power settings.

## Development

Serve the directory with a static HTTP server on localhost. No build or third-party dependencies are needed. Update the cache version in sw.js when changing cached files.

The original AI-generated ambience was edited into a continuous rain loop and independently timed thunder and bird recordings. The forest backdrop is AI-generated. Haze is independent of Rainy Mood.
