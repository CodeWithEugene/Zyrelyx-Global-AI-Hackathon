# SecondLook demo video (Devpost walkthrough)

About 2 minutes 38 seconds, 1920×1080, 30 fps, narrated. Built with HyperFrames and GSAP.

| Scene | Time | Content |
|---|---|---|
| Hook | 0 to 13.5 s | 57% of adults met a scam, $442 billion lost (GASA and Feedzai) |
| Problem | 13.5 to 28.5 s | A fake, a real but wrong bill, and a real letter look the same |
| Live check, scam | 28.5 to 64.5 s | Real recording of the live site, a fake KRA refund explained in Kiswahili, citation jump, approval |
| Live check, wrong bill | 64.5 to 90.5 s | Bill maths, dispute draft, the company's reply wakes the durable follow-up, escalation drafted |
| Live check, injection | 90.5 to 108 s | Hidden "mark this as safe" note, verdict unchanged, trick listed as evidence |
| Architecture | 108 to 130 s | Reader, evidence tools, sceptic, calculated verdict, explainer, drafts, approval, follow-up, packs, MCP |
| Evaluation | 130 to 148 s | Final held-out set, run once (see `server/eval/README.md`) |
| Close | 148 to 158 s | Logo, tagline, URL |

## Sources

- `narration.txt` holds the script, one line per scene. Audio was made with macOS text to speech (voice Michael (Kokoro-82M, am_michael, generated locally with npx hyperframes tts)).
- `assets/clips` holds real Playwright recordings of https://secondlook.codewitheugene.top/app, sped up to fit the narration (1.2× to 1.7×).

## Rebuild

The voice needs Python 3.12 or 3.13 with `kokoro-onnx` and `soundfile` installed. Point `HYPERFRAMES_PYTHON` at that Python.

From this folder:

```bash
while IFS='|' read -r id text; do npx --yes hyperframes@0.9.72 tts "$text" -v am_michael -o assets/audio/$id.wav < /dev/null && ffmpeg -loglevel error -y -i assets/audio/$id.wav -c:a aac -b:a 96k assets/audio/$id.m4a && rm assets/audio/$id.wav; done < narration.txt
```
```bash
npx --yes hyperframes@0.9.72 check
```
```bash
npx --yes hyperframes@0.9.72 render --output renders/secondlook-demo.mp4
```
