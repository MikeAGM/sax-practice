# Sax Long Tones desktop app (Windows)

The same trainer as https://mikeagm.github.io/sax-practice/, in its own window,
with voice answers recognised on this computer by Whisper (base.en) instead of
Chrome's online speech service.

Build (needs Node.js 18+):

    cd desktop
    npm install
    npm run dist      # makes dist\Sax Long Tones Setup 1.0.0.exe

`npm start` runs it without building an installer. `npm run setup` copies
`../index.html` into the app and downloads the Whisper model (about 80 MB) the first time.
