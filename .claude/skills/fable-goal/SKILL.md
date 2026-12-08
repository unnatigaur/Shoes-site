---
name: fable-goal
description: Turn a spoken-out-loud ramble about something the user wants built into ONE paste-ready goal prompt for a fresh long-running Claude session (Fable). Use when the user runs /fable-goal, says "write me the goal prompt", or wants to hand a whole job to Claude and walk away. Writes the prompt only, never does the build.
---

# fable-goal

Turn a ramble into one great goal prompt. **You write the prompt, not the build.** Do not create files, run the job, or save anything.

## Why this exists
The prompt is the bottleneck on a long autonomous run. A vague ask gets a decent version of a vague result. A good goal prompt says what is wanted clearly, hands over the tools, grants real creative freedom, and demands the model check its own work before calling anything done.

## Process

### 1. Read the ramble
The user will talk messily (voice-to-text, half sentences, wrong order). Do not ask them to tidy it. Extract:
- **Deliverable**: what is being made
- **Quantity / size**: how many, how big
- **Audience / purpose**: who sees it or what it is for
- **Quality bar**: anything implied about how good it must be
- **Tools named**: tools, skills, files, folders mentioned
- **Landing place**: where the finished work should end up (a link, files in a folder)
- **Self-check meaning**: how checking works for this medium, if stated

### 2. Load context, if present
If `~/.claude/brand-profile.md` exists (written by `/personalize`), read it and pull in only the details this job touches (name, niche, offer, audience). If it does not exist, continue without it; the skill works cold.

### 3. Fill small gaps yourself
Make sensible assumptions and record each one. **Only ask a question when the answer would genuinely change the prompt.** If you must ask, ask everything in ONE batch, never in rounds.

### 4. Verify before naming anything
Before putting any file path, skill, folder or tool in the prompt, check it exists on this machine (Glob/Bash/ls). A prompt pointing at something imaginary sends the fresh session on a dead-end hunt. Name only tools that matter for this job, and tell the session to go find whatever else it needs on its own. Drop anything you cannot verify (or mark it as an unverified assumption).

### 5. Write the prompt
One copy-ready block, **about 150–350 words**, in the second person addressed to the fresh session. It must include:
1. **The goal / outcome**: clear, concrete, with quantity and audience.
2. **The stakes**: why it matters, so the model aims high.
3. **The quality bar**: what excellent looks like for this job.
4. **The tools**: the verified ones, plus "find anything else you need".
5. **Creative freedom**: the model chooses how to do it; do not micromanage steps.
6. **Autonomy**: do not stop to ask the user anything mid-run; make reasonable decisions and note them.
7. **Self-check loop**: before calling it done, go back over the work **three times**, checking it in the way that fits the medium (load the page and click every link / run the script on a real file / watch the whole video back). Fix what fails, then re-check.
8. **Where results land**: a link to open, or files in a named folder.

### 6. Output format
Return exactly:

1. The prompt in a single fenced code block (nothing else inside it).
2. Under it, **Assumptions I filled in**: a short bullet list, one line each, so the user can correct a single line instead of re-rambling.
3. One short usage line: start a fresh Claude Code session with Fable selected (`/model` to switch), paste the block, and leave it alone.

## Rules
- Never save the prompt to a file and never start the build.
- Never invent paths, skills or tools.
- No interview. One batch of questions at most, and only when it changes the prompt.
- Keep the prompt to ~150–350 words; the assumptions list stays short.
