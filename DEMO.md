# PolyGen · Five-minute live demonstration

Use one story throughout. The student wakes up in an empty Hyderabad and has to decide what living online has cost him.

## Before the clock starts

Open [PolyGen](http://127.0.0.1:4242). Maximise the browser, then refresh Providers. Confirm Groq and Google Gemini show **Connected**. Use the same browser profile throughout to keep history available. On a smaller screen, open the menu at the top left.

Run **Demo guide → Load story** once before judging. This preset selects a local extractive fallback when a spare one is available. Keep a successful result in History. For a backup, create a city clip with **Video → Generate video → Built-in tools → Try example**. Keep this tab visible during export. Never display the .env file.

| Time | Action | What to say |
| --- | --- | --- |
| 0:00–0:30 | Open Providers, then Playground. | “Comparing answers usually means opening several websites, pasting the same input and keeping your own notes. PolyGen lets us see the answer, time, usage and estimated cost together.” |
| 0:30–1:30 | Open Demo guide, load the story, and run Compare 3 at 75 words. Select Groq Qwen, Gemini 3.1 Flash Lite and TextRank. | “One request goes to each selected model. Two are cloud models and one is an extractive algorithm running here. For 75 words, 68 to 82 passes. Each card shows the actual count and how long its own request took.” |
| 1:30–2:15 | Open Audio → Text to speech. Choose Gemini 3.1 Flash TTS Preview, click Try example and Generate speech. Play the WAV, then click Transcribe. | “Gemini reads a line from the story. Now Whisper gets the audio itself. We can check whether the transcript matches every word without moving a file between websites.” |
| 2:15–3:10 | Open Image → AI illustration. Use the balloon example with Groq Qwen or Gemini Flash Lite. Set 25 words. Click Illustrate, then Summarise under the image. | “The model designs a scene as shapes and colours. A renderer turns that into a PNG. The next model receives those pixels and describes what it sees.” |
| 3:10–4:15 | Open Video → Generate video. Choose Built-in tools and Try example. Generate the city, play the clip, then click Summarise at 25 words. Show a saved AI animation if there is time. | “This fast route uses a procedural renderer. AI animation also accepts a scene designed by a language model. For analysis, Gemini receives the actual clip, including its visual sequence and any sound. Native Veo and Runway jobs are separate choices for accounts with credits.” |
| 4:15–5:00 | Open History, restore a result and show the Routing and Fallback controls. | “We can repeat a run, choose the cheapest known rate or use observed speed. If a provider fails, we can opt into a named fallback. The other cards still finish. A new provider needs an adapter and a catalog entry.” |

## If a judge asks

- **Where are the keys?** The Node server loads them from its environment. The browser receives model names and availability only. The repository excludes .env.
- **How do you enforce length?** Count words, ask for a correction once, then extract source sentences if needed. The result carries an extraction note when that happens. Impossible targets return a clear error.
- **Are the dollar values actual charges?** They are estimates before any free allowance unless the provider reports the charge directly. Missing rates are labelled.
- **What if Groq throttles?** Use Gemini for image analysis. For a three-way summary, combine Gemini with TextRank and Word frequency, or choose three local methods. Identify them accurately. If a text model is slow, show the previous successful run in History.
- **What happens with no internet?** Local summarisation and Scene Studio still run. Available local Ollama models can handle chat. Cloud transcription and clip analysis require connectivity.
- **What did we actually measure?** During rehearsal the 75-word comparison returned 80, 75 and 79 words. The 6.28-second speech sample returned all 15 words through Whisper. Image and video summaries each produced 25 words. Individual runs can differ.

## Closing line

“PolyGen gives us a repeatable way to decide which model fits the task. We can check the result, how long it took, what it used and what happens when it fails, all in one place.”
