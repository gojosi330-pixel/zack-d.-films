---
name: skills-index
description: Search the installed third-party skill packs (ECC, gstack, GSD, BMAD, OpenMontage, marketing and more) for a skill that fits a task. Use when the user asks which skills are installed, names a pack or skill that is not in the skill list, or needs a specialised skill.
---

# Skills index

1. Search `INDEX.md` in this folder with Grep; do not read it whole.
2. Automatic skills: invoke by the listed name.
3. Skills in packs marked manual cannot be invoked by the model. When the user asks for one, read `.claude/skills/<name>/SKILL.md` (GSD: `.claude/commands/gsd/<name>.md`) and follow it, or tell the user the slash command.
4. Some skills need an external tool, account or API key. Check that it is present, and ask before installing anything.

`SOURCES.md` lists each pack's repository, pinned commit and local changes.
