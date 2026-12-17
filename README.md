# Magical Melee

An unofficial beat ’em up based on the classic Japanese original video animation *Magical Melee*, featuring music and artwork from the OVA.

- [Play online](https://clinamendev.github.io/MagicalMelee/)
- [Download for Windows](https://github.com/ClinamenDev/MagicalMelee/raw/refs/heads/main/downloads/Magical%20Melee.exe)
- [Browser version](downloads/Magical%20Melee.html) (choose **Download raw file**, then open the saved HTML file).

## The Akihabara tape


The theme song “Pink Colored Magic,” along with the 1997 *Magical Melee* OVA itself, was considered lost until 2025, when a clerk at a secondhand electronics shop in Akihabara powered up an old VCR to test it for a customer and found a VHS cassette still inside. Its label read **マジカル・メレー／試写用** (“Magical Melee / Screening Copy”).

A tracking fault left most of the animation unrecoverable, but the song played in full over the closing credits. The final credit card read **Music by Clinamen**, with production credited to **Studio B.O.C.D.** (Bunny Online Community Discord).

The tape’s handwritten label says “Episode 1,” but nobody has found evidence that a second episode was ever made.

## Pink Colored Magic

[![Watch the Pink Colored Magic music video](media/pink-colored-magic-cover.jpg)](https://clinamendev.github.io/MagicalMelee/soundtrack.html)

[Watch Pink Colored Magic](https://clinamendev.github.io/MagicalMelee/soundtrack.html) · [Download the MP4 with Japanese and English lyrics](https://github.com/ClinamenDev/MagicalMelee/raw/refs/heads/main/media/pink-colored-magic-bilingual.mp4)

![Pink Colored Magic lyric booklet with Japanese lyrics and an English translation](media/pink-colored-magic-lyrics.png)

## How to play

Play online, open the Windows EXE, or download the standalone HTML and open it in a browser. The downloadable builds work offline. The title menu includes a controls guide.

| Action | Keyboard | Controller (Xbox labels) |
| --- | --- | --- |
| Move | WASD or arrow keys | Left stick or D-pad |
| Punch or charge on a pony | J | X |
| Heavy kick | K | Y |
| Jump, mount, or dismount | Space | A |
| Dash | L or Shift | B |
| Fire chi in fairy form | I | RT |
| Pause | Esc or P | Start |

Walk over pink bottles to unlock Bunny’s three transformations. Jump beside a rainbow pony to mount it, then hold punch to charge.

## Build from source

Open `index.html` from a local checkout to play. Run `node build.cjs` with Node.js 18 or later to generate the standalone HTML. No npm packages are required.
