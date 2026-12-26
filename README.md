# waw-llm-qwen

A local coding assistant by [Web Art Work](https://github.com/WebArtWork), based on Qwen3.5-4B by
Alibaba Cloud. It runs on your own PC with [Ollama](https://ollama.com), on Windows and Linux.

This is an independent project, not an official Alibaba Cloud release.

## Project status

This is the first phase. We use the original Qwen3.5-4B model with unmodified weights and add our own
settings and instructions, so we can use it on Web Art Work projects. Next we plan to connect it to
our code, and later to fine-tune it if that proves useful.

## What you need

- Windows 10 22H2 or newer, or a 64-bit Linux.
- About 8 GB of free disk space: around 4 GB for Ollama and 3.3 GB for the model.
- 8 GB of RAM as a minimum, 16 GB recommended (our estimate).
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

6. Start it:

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

6. Start it:

   ```sh
   ollama run waw-llm-qwen:3.5-4b
   ```

## Using it

Type a question and press Enter. Type `/bye` to leave.

The model may think before it answers. For faster replies, type `/set nothink` first.

Other programs on the same PC can use it through the Ollama API at `http://localhost:11434`, with
the model name `waw-llm-qwen:3.5-4b`.

To get our latest settings, run `git pull` in the repository folder, then run the setup again.

To remove the model:

```sh
ollama rm waw-llm-qwen:3.5-4b qwen3.5:4b
```

## If something goes wrong

| Problem | What to do |
|---|---|
| `ollama` is not recognized or not found | Open a new terminal. If that doesn't help, install Ollama again. |
| Can't connect to Ollama | Windows: start Ollama from the Start menu. Linux: run `sudo systemctl start ollama`. |
| Setup says the weights differ | Ollama has changed the base model. Run `git pull` to check for a newer version of this repository. |
| Very slow, or out of memory | Close other programs, or lower `num_ctx` in the `Modelfile` to 4096 and run the setup again. |
| Not enough space on the system disk | Set `OLLAMA_MODELS` to a folder on another disk ([how to](https://github.com/ollama/ollama/blob/main/docs/faq.mdx)), then restart Ollama. |

## Versions

| Version | Based on | Download |
|---|---|---|
| `3.5-4b` (default) | Qwen3.5-4B | about 3.3 GB |

The weights are not stored here. Setup downloads them from the Ollama library and checks that they
match the fingerprint in `version.json`.

To add a version, copy a folder in `versions`, name it after the new base model version, then update
its `Modelfile` and `version.json`. Take the fingerprint from the model's `FROM` line in
`ollama show --modelfile <base>`. Check the new model's license and add it to the notices.

## License

The files made by Web Art Work are under the [MIT License](LICENSE). The base model keeps its own
license: see [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md).
