---
title: Connect QGIS to Claude
slug: mcp-qgis
group: MCP setup
summary: A working QGIS MCP setup using uvx, with the exact config we run, what Claude can then do to a project, and why you should keep a checkpoint before you let it.
software: QGIS
level: Intermediate
reading: 7 min
diagram: mcp-qgis.svg
updated: 2026-12-01
---

This is the setup we run in the studio. The config below is the one in our own
`claude_desktop_config.json`, with personal paths generalised.

If you have not set up an MCP server before, read
[What MCP actually is](mcp-what-it-is.html) first — it covers where the config
file lives and the three mistakes that account for most failures.

## What you get

Once connected, Claude can work with a **running QGIS instance**: list and add
layers, inspect CRS and extents, run Processing algorithms, read and edit
attributes, build layouts, and export. It is a genuine two-way connection, not
a file converter.

That cuts both ways. It can also edit your layers. See
[Before you let it loose](#before-you-let-it-loose).

## What you need

- **QGIS 3.28 or newer**, installed and running.
- **`uv`** — the Python toolchain from Astral that provides `uvx`.
  `uvx` runs a Python tool without you installing it into an environment
  first, which is what makes this config a single line.
- **The QGIS MCP plugin**, installed inside QGIS from the Plugin Manager. This
  is the half that runs in QGIS's own Python and listens for the connection.
- **The QGIS MCP server**, which runs outside QGIS as its own process and is
  what Claude launches. We use the one at `github.com/nkarasiak/qgis-mcp`, run
  directly from its archive.

### Installing `uv`

There is no separate `uvx` download — it ships inside `uv`, so install that.
On Windows:

```powershell
winget install --id astral-sh.uv --source winget
```

If `winget` is not available, use Astral's own installer:

```powershell
powershell -ExecutionPolicy ByPass -c "irm https://astral.sh/uv/install.ps1 | iex"
```

On macOS or Linux:

```bash
curl -LsSf https://astral.sh/uv/install.sh | sh
```

**Open a new terminal afterwards.** The installer puts `uv` on your `PATH`, but
the shell you ran it in will not have picked that up. Then check it resolves:

```powershell
uvx --version
```

You do not need Python installed first — `uv` fetches and manages its own
interpreter, and it does not touch the Python inside QGIS.

Do this before you add the config below. `claude mcp add` and a hand-edited
`claude_desktop_config.json` both store the literal string `uvx` and only
resolve it when the server starts, so a missing `uv` does not produce an error
at the point you configure it. It produces a server that silently fails to
connect later.

Note where it lives — on Windows it commonly lands in
`C:\Users\<you>\.local\bin\uvx.exe`. You may need the full path in the config
if that directory is not on Claude's `PATH`.

## The QGIS plugin

Two pieces have to be in place and they are installed by different mechanisms.
The **plugin** runs inside QGIS, in QGIS's own Python, and listens on a local
port. The **server** runs outside QGIS as its own process, launched by Claude
through `uvx`. Installing either one does not install the other — the Plugin
Manager only unpacks Python files into your QGIS profile, which is why `uv`
above is a manual step.

In QGIS: **Plugins → Manage and Install Plugins**, search for **QGIS MCP**,
and install it.

Then start the listener. The plugin adds a button to the plugin toolbar and an
entry under **Plugins → QGIS MCP**:

- **Run MCP** starts the server on port `9876`. The button is a toggle, and
  once it is running its label changes to `MCP :9876` — that is how you confirm
  it is listening.
- The dropdown beside the button holds the **Port** and
  **Auto-start on startup**. Tick auto-start if you would rather not remember
  this step every session.
- **Configure…** — also **MCP Setup Configurator** in the menu — opens a dialog
  that writes the client config for you. Pick your client, check the preview,
  and it produces the same entry as the commands below. It looks for `uv` on
  `PATH` and in the usual Windows install locations, so it can succeed where a
  hand-typed `uvx` fails.

**Nothing works until that button is on.** A correct `uv` install and a correct
config still leave you with a server that has nothing to talk to, and from
Claude's side that looks identical to a broken config.

## Claude Desktop

Open `%APPDATA%\Claude\claude_desktop_config.json` and add:

```json
{
  "mcpServers": {
    "qgis": {
      "command": "uvx",
      "args": [
        "--from",
        "https://github.com/nkarasiak/qgis-mcp/archive/refs/heads/main.zip",
        "qgis-mcp-server"
      ]
    }
  }
}
```

If Claude cannot find `uvx`, replace `"uvx"` with its absolute path, using
forward slashes:

```json
"command": "C:/Users/<you>/.local/bin/uvx.exe"
```

**Quit Claude Desktop completely and reopen it.** On Windows, check the system
tray — closing the window is not enough.

## Claude Code

`-s user` registers the server for your whole account. Without it the entry
lands in a project-scoped `.mcp.json` and the connection is gone as soon as you
work in another folder.

```bash
claude mcp add -s user qgis -- uvx --from https://github.com/nkarasiak/qgis-mcp/archive/refs/heads/main.zip qgis-mcp-server
```

Then:

```bash
claude mcp list
```

## A note on pulling from a branch archive

That URL points at the **`main` branch archive**, so every time the server
starts you get whatever is on `main` at that moment. It is convenient and it is
not reproducible.

If you want the behaviour to stay still, point `--from` at a tagged release or
a specific commit archive instead, and note which one you pinned. On a project
where the GIS work matters, pin it.

## Checking it worked

Start QGIS, open a project, check that **Run MCP** is on, then ask Claude:

> What layers are in my QGIS project, and what CRS is each one in?

If the connection is live you get an answer about your actual project. If you
get a general explanation of what layers are, the server did not connect — see
the troubleshooting section of the
[MCP primer](mcp-what-it-is.html#checking-it-worked).

## Before you let it loose

This server can **modify your project**. Layers can be added, fields
calculated, features edited, styles changed.

Three habits worth forming:

1. **Create a checkpoint first.** The server exposes checkpoint and restore
   operations — use them at the start of a session, not after something goes
   wrong.
2. **Work on a copy of the project file** for anything exploratory.
3. **Watch the CRS.** The quickest way to produce confident nonsense is to let
   a layer land in the wrong projection and carry on. Ask for the CRS of
   everything before you ask for analysis, and check that answer yourself.

That third one is not hypothetical. A reprojection performed on an assumed
source CRS produces output that carries a confident declaration and is wrong in
a way nobody can later unpick. If your datasets disagree about what frame they
are in, resolve that before you automate anything on top of them — our
[CRS & Georeferencing Check](../skills/crs-georeference-check.html) skill exists
for exactly that problem.

## What it is good at

- **Reading a project and telling you what is actually in it** — layer list,
  CRS per layer, extents, feature counts, field names. This is the single most
  useful thing it does and it is entirely read-only.
- **Running Processing algorithms** without you remembering the parameter names.
- **Attribute work** — field calculator expressions, joins, statistics.
- **Layouts** — adding maps, legends, scale bars and labels, then exporting.

## What to keep away from it

- **Anything you have not backed up.**
- **Deciding a CRS.** It can read what a layer declares. It cannot tell you what
  a layer that declares nothing ought to be, and neither can anyone else without
  asking the supplier.
- **Interpreting the result.** It will run a buffer and a zonal statistic
  happily. Whether the answer means anything is still yours.
