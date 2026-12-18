# arcadebit-gamedev: a Claude skill for building ARCADE:BIT games

Install it in the other Claude, then ask for a new ARCADE:BIT game as usual.

* **Claude Code** (e.g. on a Raspberry Pi):
  1. Unzip `arcadebit-gamedev.zip` into `~/.claude/skills/`, so that `~/.claude/skills/arcadebit-gamedev/SKILL.md` exists. For one project only, use `<project>/.claude/skills/` instead.
  2. Restart Claude Code.
* **claude.ai:** Settings → Capabilities → Skills → upload `arcadebit-gamedev.zip`.

Unzip with a tool that keeps files exactly as they are (`unzip`, Windows Explorer). Some files in `template/hw/arcadebit` deliberately have CRLF line endings. If they change, MakeCode's cloud compiler can no longer find the cached build (see `reference/toolchain.md`). To check them:

```
cd arcadebit-gamedev/template/hw/arcadebit && sha256sum -c ../../../tools/hw-arcadebit.sha256
```
