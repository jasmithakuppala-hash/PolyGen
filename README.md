# PolyGen

A local, single-user portal for comparing model outputs across text, audio, images and video. The server uses Node.js built-ins. There is no dependency installation or build step.

## Run in two minutes

1. Use Node.js 22.12 or newer, preferably Node 24. Check with `node -v`.
2. Extract the entire project. On Windows double-click **Setup-Keys.cmd**. Paste one key per prompt and press Enter. Input stays hidden. Enter skips a key. Alternatively copy `.env.example` to `.env` and edit it in a text editor. For the tested demo set `GROQ_API_KEY` and `GEMINI_API_KEY`. Other providers are optional.
3. Double-click **Start-PolyGen.cmd** and keep the window open. On any platform run `node server.js` from this directory. Open [the local portal](http://127.0.0.1:4242). Override `PORT` in the environment if needed.
4. Open **Providers** and click **Refresh**. Check which models were returned. Use **Demo guide → Load story** for a populated three-way text comparison. Read [DEMO.md](DEMO.md) for the presentation.
5. Stop with Ctrl+C. For automated checks, run `npm test` or `node --test test/core.test.js`. The test suite uses fixtures and never requires a live API key.

Already running? Save key edits and click **Providers → Refresh**. Reload the browser for client changes. Restart Node after server or adapter changes. Shell environment variables take precedence over the local file.

**Adding providers on Windows** — Double-click **Connect-Providers.cmd** for a temporary setup form at http://127.0.0.1:4245. It lists all twelve providers with key-page links and hides previously saved values. Paste only the new keys, click **Save keys locally**, then return to PolyGen and refresh Providers. The form only fills empty entries and closes after 15 minutes. Use Setup-Keys.cmd to replace a key. A saved key still needs an API check. For OpenRouter, choose `openrouter/free` or an explicit `:free` variant when avoiding paid models.

## Provider and modality support

The table describes implemented adapter paths. API availability depends on region, key permissions, quota and model access. Native generation can require paid credits. A dash means that this adapter has no native route for that operation. All text models additionally support the AI illustration and AI animation workflows described below.

| Provider and key page | Environment variable | Text | Speech | Images | Video | Model source |
| --- | --- | --- | --- | --- | --- | --- |
| [Groq](https://console.groq.com/keys) | GROQ_API_KEY | Yes | Transcribe | Understand | — | Models API |
| [Google Gemini](https://aistudio.google.com/apikey) | GEMINI_API_KEY | Yes | Transcribe, speak | Understand, generate | Summarise uploads, generate with Veo | Models API |
| [OpenAI](https://platform.openai.com/api-keys) | OPENAI_API_KEY | Yes | Transcribe, speak | Understand, generate | — | Models API |
| [Anthropic](https://platform.claude.com/settings/keys) | ANTHROPIC_API_KEY | Yes | — | Understand | — | Models API |
| [xAI](https://console.x.ai/) | XAI_API_KEY | Yes | — | Understand, generate | — | Models API |
| [Mistral](https://console.mistral.ai/api-keys) | MISTRAL_API_KEY | Yes | — | Understand | — | Models API |
| [Cohere](https://dashboard.cohere.com/api-keys) | COHERE_API_KEY | Yes | — | — | — | Chat model list |
| [DeepSeek](https://platform.deepseek.com/api_keys) | DEEPSEEK_API_KEY | Yes | — | — | — | Models API |
| [OpenRouter](https://openrouter.ai/settings/keys) | OPENROUTER_API_KEY | Yes | — | Understand where advertised | — | Models API |
| [Hugging Face](https://huggingface.co/settings/tokens) | HF_TOKEN | Yes | — | Generate | — | Router and Hub |
| [ElevenLabs](https://elevenlabs.io/app/developers/api-keys) | ELEVENLABS_API_KEY | — | Transcribe, speak | — | — | Models API plus Scribe |
| [Runway](https://dev.runwayml.com/) | RUNWAYML_API_SECRET | — | — | — | Generate | Curated video model |
| [Ollama](https://ollama.com/) | OLLAMA_HOST | Installed chat models | — | — | — | Local tags API |
| Built-in browser tools | None | Extractive summaries | Device voice, browser dictation when supported | Procedural scenes, palette analysis | Procedural scenes | Local |

**Text** includes summarisation, multi-turn chat, question answering, translation and code assistance. A chat retains up to five recent exchanges for context. Use New session to start over. Use a modern Chromium browser for media features.

### Media routes

- **Speech** uses file uploads for cloud transcription. Gemini speech returns PCM that the server wraps in WAV. Click Transcribe on a generated recording for a direct round trip. Device voice plays the script with the installed browser voice and offers a text download. Browser dictation uses a microphone and may contact the browser vendor's speech service.
- **Image understanding** sends image bytes with the question to a vision model. Palette analyser measures colour and brightness only. Native image generation uses a compatible provider from the Generate image tab.
- **Video understanding** submits the actual uploaded clip to Gemini with a word target. Use short MP4 or WebM files. Native video generation submits a job to Veo or Runway, polls about every five seconds and retrieves the result server-side. Confirm access before trying it. A timed-out job may still finish at the provider.
- **AI illustration and AI animation** ask a text model for a JSON scene with layers, shapes, colours and motion. A bounded decoder accepts numeric geometry and hex colours only. It never executes model-supplied code. Canvas renders the result as a PNG or five-second animated WebM. This path uses a text API and does not require a native video-generation account.
- **Scene Studio** is a local procedural renderer. It recognises city, mountain, ocean and space scenes, plus palette and motion cues. The WebM encoder packs 80 VP8 frames into a five-second timeline at 960 × 540. MediaRecorder is the fallback where WebP export is unavailable. Keep the tab visible. Local and model-designed animation are distinct from native video generation.
- Uploads are limited to 16 MB. A provider can impose a smaller limit. Files use inline base64, so leave headroom. Uploaded originals are discarded after a request. Generated media can be reopened in History. Reattach original uploads to rerun a restored request.

## How routing works

1. `lib/catalog.js` loads the key names, model discovery APIs, task filters and model rate cards. A five-minute cache is invalidated when credentials change or the user refreshes. Missing credentials and known credit failures disable the provider. A discovery outage can expose curated models with a warning. A listed model does not guarantee permission for every request.
2. The browser limits the provider and model selectors to the current task. **Manual** uses the selected model. **Lowest cost** treats known input and output prices equally and ranks unknown rates last. **Fastest** ranks observed latency using a moving average in this browser. The selected model remains visible before you run.
3. `POST /api/run` checks task, provider, model, MIME type and size. `lib/engine.js` builds the task instruction and calls a common adapter. The server sends credentials only in the appropriate provider headers. The UI never needs the secret itself.
4. **Compare models** sends three independent requests concurrently. Each result appears as soon as it completes. One failure leaves the other results usable. The user can choose a fallback outside the active selection. Failure triggers one visible retry with that provider, which receives the same content. The fallback is off by default.
5. For summaries the server counts whitespace-separated words, targets 100 by default and accepts 25–500. The allowed interval runs from ceil(0.9 × target) through floor(1.1 × target). A miss triggers one revision, then sentence extraction if needed. A source too short for extraction returns an actionable error. Use a smaller target for short material. Local TextRank uses a sentence-overlap graph, Word frequency ranks common terms and Lead follows source order. These methods retain source wording and may trim a final sentence.
6. Each result displays latency, token or media units and a USD estimate where a rate is available. Any actual cost returned by a provider takes priority. The rates are indicative, before free allowances and discounts. Unknown costs are labelled. Override token prices with `RATES_JSON` in .env, for example `RATES_JSON={"model-id":[0.2,1.0]}` in USD per million input and output tokens. Local tools report zero API cost. Revision requests count toward usage.
7. History uses IndexedDB in the current browser profile for up to 30 successful runs. It contains prompts and generated outputs. Delete individual sessions or clear the history before using a shared device. No account sync or public deployment is included.

### Add a provider

Create `adapters/example.js` exporting `async list(provider, key)` returning an array of model objects with an id, and `async run(provider, key, request)` returning text or a media data URI, units and unit. Include input and output token counts if known, and optional cost in USD. Reuse `lib/http.js` for timeouts and sanitised errors. Add one provider entry in `lib/catalog.js` with the adapter name, environment variable and capability classifier. Omit list only when no discovery endpoint exists. Compatible providers can reuse the existing adapter. The interface discovers entries automatically.

### Security and distribution

The server binds to loopback, checks Host and Origin, accepts JSON requests only and serves an explicit asset allowlist. The local `.env` is ignored by Git. Never upload it, paste keys into prompts, or include the file in a manual project archive. Run `git archive --format=zip --prefix=PolyGen/ -o ../PolyGen.zip HEAD` from the repository to export tracked files only. Rotate exposed keys. Use a separate identity and quota per project when available. This single-user portal needs authentication and account isolation before any network deployment.

### What was checked

Live browser checks covered model discovery, Groq Qwen and Gemini Flash Lite summaries, local TextRank, Gemini speech, Groq Whisper transcription, a Groq-designed illustration, Gemini image and video analysis, Gemini-designed animation, procedural video playback and saved history. Other cloud adapters require their own credentials for live verification. Native credit-based image and video generation were not exercised. Model discovery can include models that are deprecated or restricted. For a reliable demonstration use the tested choices in the demo guide.
