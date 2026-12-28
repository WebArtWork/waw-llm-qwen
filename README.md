# waw-llm-qwen

A local coding assistant by [Web Art Work](https://github.com/WebArtWork), based on the Qwen models by
Alibaba Cloud. It runs on your own PC with [Ollama](https://ollama.com), on Windows and Linux.

This is an independent project, not an official Alibaba Cloud release.

## Project status

This is the first phase. We use the original Qwen models with unmodified weights and add our own
settings and instructions, so we can use it on Web Art Work projects. Next we plan to connect it to
our code, and later to fine-tune it if that proves useful.

## Which version to choose

| Version | Based on | Download | Memory | Good for |
|---|---|---|---|---|
| `3.5-0.8b` | Qwen3.5-0.8B | 1.3 GB | 4 GB | Tests and very simple tasks |
| `3.5-2b` | Qwen3.5-2B | 2.7 GB | 8 GB | Weak PCs and simple questions |
| `3.5-4b` (default) | Qwen3.5-4B | 3.3 GB | 8 to 16 GB | A normal laptop |
| `3.5-9b` | Qwen3.5-9B | 6.6 GB | 16 GB | A good laptop, better answers |
| `4-35b` | Qwen4-35B-A3B | 37 GB | 48 to 64 GB | A strong PC or a server |

Memory is our estimate of the PC's RAM and graphics card memory combined. All versions can also read
images. If you are not sure, start with `3.5-4b`.

## What you need

- Windows 10 22H2 or newer, or a 64-bit Linux.
- Free disk space for the version you choose, plus around 4 GB for Ollama.
- Enough memory for that version, see the table above.
- A graphics card is optional. Without one the model runs on the processor, more slowly.
- Internet for the setup. After that the model works offline.

## Install on Windows

1. Install [Git](https://git-scm.com/downloads/win) if you don't have it.
2. Download [Ollama for Windows](https://ollama.com/download/windows) and run the installer. It
   doesn't need administrator rights.
3. Open a new PowerShell window and check that Ollama works:

   ```powershell
   ollama -v
   ```

4. Get this repository:

   ```powershell
   git clone https://github.com/WebArtWork/waw-llm-qwen.git
   ```

5. Download the model and apply our settings:

   ```powershell
   powershell -ExecutionPolicy Bypass -File .\waw-llm-qwen\setup.ps1
   ```

   This installs the default version. For another one, add its name:

   ```powershell
   powershell -ExecutionPolicy Bypass -File .\waw-llm-qwen\setup.ps1 -Version 3.5-9b
   ```

6. Start it, with the version you installed after the colon:

   ```powershell
   ollama run waw-llm-qwen:3.5-4b
   ```

## Install on Linux

1. Install Git and curl if you don't have them. On Ubuntu or Debian:

   ```sh
   sudo apt update && sudo apt install -y git curl
   ```

2. Install Ollama with its official script:

   ```sh
   curl -fsSL https://ollama.com/install.sh | sh
   ```

3. Check that it works:

   ```sh
   ollama -v
   ```

4. Get this repository:

   ```sh
   git clone https://github.com/WebArtWork/waw-llm-qwen.git
   ```

5. Download the model and apply our settings:

   ```sh
   sh waw-llm-qwen/setup.sh
   ```

   This installs the default version. For another one, add its name:

   ```sh
   sh waw-llm-qwen/setup.sh 3.5-9b
   ```

6. Start it, with the version you installed after the colon:

   ```sh
   ollama run waw-llm-qwen:3.5-4b
   ```

## Using it

Type a question and press Enter. Type `/bye` to leave.

The model may think before it answers. For faster replies, type `/set nothink` first.

To ask about an image, put its path in the question:

```sh
ollama run waw-llm-qwen:3.5-4b "What is wrong on this page? ./screenshot.png"
```

Other programs on the same PC can use it through the Ollama API at `http://localhost:11434`, with
the model name, for example `waw-llm-qwen:3.5-4b`.

To get our latest settings, run `git pull` in the repository folder, then run the setup again.

To remove a version and its base model (the base name is in `version.json`):

```sh
ollama rm waw-llm-qwen:3.5-4b qwen3.5:4b
```

## If something goes wrong

| Problem | What to do |
|---|---|
| `ollama` is not recognized or not found | Open a new terminal. If that doesn't help, install Ollama again. |
| Can't connect to Ollama | Windows: start Ollama from the Start menu. Linux: run `sudo systemctl start ollama`. |
| Setup says the weights differ | Ollama has changed the base model. Run `git pull` to check for a newer version of this repository. |
| Very slow, or out of memory | Close other programs or choose a smaller version. You can also lower `num_ctx` in the version's `Modelfile` to 4096 and run the setup again. |
| Not enough space on the system disk | Set `OLLAMA_MODELS` to a folder on another disk ([how to](https://github.com/ollama/ollama/blob/main/docs/faq.mdx)), then restart Ollama. |

## How versions work

Each folder in `versions` is one model version. The weights are not stored here. Setup downloads them from the Ollama library and checks that they
match the fingerprint in `version.json`.

To add a version, copy a folder in `versions`, name it after the new base model version, then update
its `Modelfile` and `version.json`. Take the fingerprint from the model's `FROM` line in
`ollama show --modelfile <base>`. Check the new model's license and add it to the notices.

## Notes about weaknesses

`versions/<version>/notes.md` holds short notes about mistakes that this version repeats. Setup adds them
to the end of the model's instructions, so they also work offline. An empty file means no notes.

- One general habit per line, starting with `- `. At most 10 notes and 1,200 characters in a file.
- For example: `- In a code review, do not report a missing import until you have searched the file for it.`
- This repository is public: no client code, names or private details.
- Never copy text from Claude, Codex or another AI service into a note. A person writes or approves each one.
- Before a new note is merged, run `waw-code --exam` with and without it, and put both results in the
  pull request. Merge only if the result is better, or the same with fewer false alarms.
- A new version starts with an empty file. Try the old notes one by one and keep only those that help.

How work is done in general belongs to the skills and rules of
[wawCode](https://github.com/WebArtWork/waw-code-cli), not here. To check the files and the setup scripts
(Node.js 24): `node --test`.

## License

The files made by Web Art Work are under the [MIT License](LICENSE). The base models keep their own
license: see [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md).
