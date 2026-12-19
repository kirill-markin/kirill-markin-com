---
title: "How to Set Up and Test Cursor Project Rules in Grok Build"
date: 2025-04-19
lastmod: 2026-12-19
description: "Create and test a Cursor project rule in Grok Build using a real file pattern. See how .mdc rules attach in the Agents Window and where to set User Rules."
tags: [productivity, cursor-ide, ai, llm]
publish: true
thumbnailUrl: "/articles/cursor-ide-rules-for-ai.webp"
language: "en"
translations:
  - language: "es"
    slug: "reglas-cursor-ide-para-ia"
  - language: "zh"
    slug: "cursor-ide-ai-bianma-guize-youhua"
  - language: "hi"
    slug: "cursor-ide-niyam-kritrim-buddhimatta-coding-ke-liye"
  - language: "ar"
    slug: "qawaid-cursor-ide-lilthakaa-alistinaei-tahseen-barmaja"
---

# How to Set Up and Test Cursor Project Rules in Grok Build

Cursor is now the Grok Build desktop app. In its Agents Window, you can give Agent instructions for a whole project or for files that match a pattern. [Grok Build announcement](https://grok.com/news/cursor-is-now-grok-build)

## Try your first file-scoped project rule

Open a scratch project in Grok Build. At the project root, create `.cursor/rules/tests.mdc` with these contents.

```markdown
---
globs: tests/*.test.ts
alwaysApply: false
---

Start your reply with TEST-RULE-LOADED on its own line.
```

In the same project, create `tests/add.test.ts` with the line `// Tests for add go here.` and `src/add.ts` with the line `export const add = (a: number, b: number) => a + b;`. The first path matches the glob and the second falls outside it.

In two fresh Agents Window chats, use the prompt “Summarize the attached file in one sentence. Reply in chat only.” In each chat, type `@` and select just the file named below. Keep the marker out of both prompts. [How to attach files](https://docs.grok.com/build/agents-window/help/customization/context)

1. Attach `tests/add.test.ts`. Grok Build should attach the rule, and the reply should start with `TEST-RULE-LOADED`.
2. Attach `src/add.ts`. The rule should stay out of context, and you should get a plain summary without the marker.

If the replies differ from what you expect, look for `tests.mdc` under your project in **Customize → Rules** and confirm its type is **Apply to Specific Files**. Check the saved glob and the chat's file attachment, then retry in a fresh chat. The Rules list confirms Grok Build found the file. The marker is evidence that Agent followed the rule, and a missing marker alone can't tell you whether it loaded. [Official rules reference](https://docs.grok.com/build/agents-window/rules)

> The [2025 Cursor walkthrough](https://www.youtube.com/watch?v=gw8otRr2zpw) shows the earlier interface and legacy rule files.

[![Cursor IDE Rules configuration and implementation in action](/articles/cursor-ide-rules-tutorial.webp)](https://www.youtube.com/watch?v=gw8otRr2zpw)

## Set up global User Rules

In the Agents Window sidebar, open **Customize → Rules** and add your preferences under **User Rules**. They apply across projects and sync with your Grok Build account. Here's the global template I shared for Cursor. [Grok Build setup guide](https://docs.grok.com/build/agents-window/help/customization/rules#how-do-i-set-up-user-rules)

```markdown
# Global Rules

## Code Style

- Comments in English only
- Prefer functional programming over OOP
- Use OOP classes only for connectors and interfaces to external systems
- Write pure functions - only modify return values, never input parameters or global state
- Follow DRY, KISS, and YAGNI principles
- Prefer simple, native, vendor-recommended solutions and avoid premature abstractions
- Use strict typing for returns, variables, collections, and complex data; validate external/API data at runtime; require needed fields, ignore unrelated extra fields, prefer structured models over loose dictionaries, and avoid weak generic types like `Any`, `unknown`, or `List[Dict[str, Any]]`
- Check if logic already exists before writing new code
- Never use default parameter values - make all parameters explicit
- Write simple single-purpose functions - no multi-mode behavior, no flag parameters that switch logic. If the user needs multiple modes, they will ask explicitly

## Error Handling

- Always raise errors explicitly, never silently ignore them
- Use specific error types that clearly indicate what went wrong
- Avoid catch-all exception handlers that hide the root cause
- No fallbacks, symptom-masking guards, or silent recovery unless I explicitly ask for them; fix root causes and make code either succeed or fail with a clear error
- External API or service calls: use retries with warnings, then raise the last error
- Error messages must be clear, actionable, and specific: explain what failed and why, include request params, response body, status codes, and avoid generic "something went wrong"
- Logging should use structured fields instead of interpolating dynamic values into message strings

## Libraries and Dependencies

- Use modern stable, project-compatible package management, libraries, and language standards; prefer vendor-recommended patterns such as ESM when supported
- Install dependencies in project environments, not globally
- Add or update dependencies in project config files, not as one-off manual installs
- If a dependency is installed locally, read its source code when needed instead of guessing, even if it is gitignored

## Testing

- Respect the repository test strategy and add only the minimum useful tests for the requested change
- Prefer smoke, integration, and end-to-end tests over narrow unit or regression tests; do not test static text, prompts, or config unless behavior depends on them
- Do not create fake/mock-based tests by default; use real integrations when practical, even if they cost a little money
- UI tests and automations must use stable IDs, test IDs, or accessibility IDs instead of visible text, and fail fast without fallback clicks

## Terminal Usage

- Prefer non-interactive commands with flags over interactive ones
- Always use non-interactive git diff: `git --no-pager diff` or `git diff | cat`

## Workflow

- Read the existing code and relevant project instructions before editing
- Keep changes minimal and tightly scoped to the current request: make the smallest useful diff, change only the lines needed to solve the problem, and avoid unrelated improvements unless the user asks for them
- Match the existing style of the repository even if it differs from my personal preference; new code must look like it was written by the same author
- Keep files small and cohesive; split by feature or responsibility when the project has no established structure
- Do not revert unrelated changes
- If you are unsure, inspect the codebase instead of inventing patterns
- When project instructions include test or lint commands, run them before finishing if the task changed code

## Documentation

- Code is the primary documentation - use clear naming, types, and docstrings
- Keep documentation in docstrings of the functions, classes, or modules they describe, not in separate files
- Separate docs files only when a concept cannot be expressed clearly in code, and only one file per topic
- Never duplicate documentation across files; reference other sources instead
- Store knowledge as current state, not as a changelog of modifications

## Commits

- Never create a git commit unless the user explicitly asks for one
- Prefer `git merge` over `git squash` whenever possible, unless the user explicitly asks for squash.
- Uncommitted changes are the user's review state - they read the diff before deciding what to commit
- Keep changes uncommitted until asked, so the diff stays clean and reviewable
```

![Cursor IDE global rules configuration in Settings panel](/articles/cursor-ide-rules-global.webp)

*User preferences in the earlier Cursor interface.*

## Maximizing Efficiency with Multi-Level Cursor Project Rules Strategy

This workflow uses global User Rules, project-wide rules and project rules that load conditionally. Scoping a rule keeps it out of chats that don't need the extra instructions. Grok Build also supports plain Markdown instructions in `AGENTS.md` and Team Rules on Team and Enterprise plans. [Official rules reference](https://docs.grok.com/build/agents-window/rules)

### 3-Step Implementation Flow for Cursor Project Rules

1. **Start with IDE-Level Settings Only**  
   I begin with User Rules to establish baseline preferences. This lets me experiment with different rule formulations without cluttering my repositories. I reserve this level for guidelines that apply to all my coding work.

2. **Move Project-Specific Project Rules to Repository Level**  
   When I spot patterns specific to a particular codebase or want to share guidance with teammates, I move those instructions into a project rule. Use a file like `.cursor/rules/project.mdc` with **Always Apply** for conventions that belong in every chat in the project.

3. **Split into Context-Aware Project Rules When Necessary**  
   Split specialized instructions into focused `.mdc` files in `.cursor/rules/`. Choose a file pattern, a description for Agent to consider, or manual attachment, depending on when the rule is needed.

My goal is simple: in any conversation with the AI assistant, give it just enough context to be helpful without wasting its capacity on information it doesn't need right now.

## Earlier Cursor rule examples from production repositories

These examples show what I put in Cursor rules across different codebases. The screenshots and older files reflect the setup at the time.

### Repository-wide guidance

The repository rules in these examples work like a README for an AI assistant. They cover the project's purpose, architecture and coding patterns.

![Repository-level .cursorrules file example](/articles/cursor-ide-rules-repo.webp)

#### Examples using the legacy .cursorrules format

1. **[repo-to-text](https://github.com/kirill-markin/repo-to-text/blob/main/.cursorrules)**: This utility for converting repositories to text includes rules explaining the project's purpose, architecture decisions, and code patterns to follow.

2. **[chatgpt-telegram-bot-telegraf](https://github.com/kirill-markin/chatgpt-telegram-bot-telegraf/blob/main/.cursorrules)**: For this Telegram bot, the rules focus on the bot's architecture, API usage patterns, and conventions for handling messages and commands.

### Splitting rules by topic

When repository rules get too extensive, I split them by concern so each file can have its own activation mode.

![Context-specific rules in the Project Rules section](/articles/cursor-ide-rules-specific.webp)

#### Rules from my personal website

In July 2025, my website's rules covered article translation, image optimization, sitemap dates, and submitting URLs to IndexNow. Each workflow had its own file. [Rules at the July 2025 revision](https://github.com/kirill-markin/kirill-markin-com/tree/2bfe0c558908073649809e9889d14b930dc31517/.cursor/rules)

This approach keeps the AI focused and prevents overwhelming it with irrelevant information when I'm working on specific tasks.

### Attaching a rule in chat

To apply a manual rule, select it with `@` in the chat, for example `@api-standards`. For a file-scoped rule, use `@` to attach the relevant file so Agent has it in context.

## Evolution of Cursor Project Rules: From Global Settings to Context-Aware Systems

My journey with cursor project rules has evolved through several phases:

### Phase 1: Global Cursor IDE Settings for Universal Cursor Project Rules

I started by dumping everything into Cursor IDE settings. Simple but effective at first. As I identified more patterns in my workflow, these global cursor project rules grew. Every new project benefited, but the configuration eventually became unwieldy - too many rules that didn't apply everywhere.

### Phase 2: Repository-Specific Cursor Project Rules for Project Standards

As my global settings bloated with project-irrelevant information, I shifted to using repository-level rules. Initially, this meant `.cursorrules` files in repository roots (now legacy). This became my primary approach, letting me customize rules for each project while maintaining consistent standards.

### Phase 3: Dynamic Context-Aware Cursor Project Rules for Specialized Tasks

When Cursor introduced scoped project rules, I restructured everything. This let me:

- Keep global settings minimal and broadly applicable
- Keep project-wide standards in an always-applied rule
- Create focused rules for specialized tasks

This layered approach gives just-in-time guidance to the AI based on what I'm currently working on, cutting through noise and improving the relevance of its assistance.

The evolution reflects my growing understanding of how to effectively collaborate with AI assistants - starting broad and progressively refining toward context-aware, task-specific cursor project rules that maximize the AI's effectiveness.

## Complete Comparison of Cursor Project Rules Levels: Global vs Repository vs Context-Aware

| Feature | User Rules | Always-applied Project Rules | Conditional Project Rules |
|---------|--------------------|-----------------------------|----------------------------------|
| **Scope** | All projects | Specific repository | Specific tasks or contexts |
| **Visibility** | Your account | Entire team via repository | Entire team via repository |
| **Persistence** | Stays across projects | Tied to the repository | Tied to the repository |
| **Activation** | Across projects in Agent chats | Every chat in the project | File pattern, Agent selection or manual mention |
| **Best for** | Universal cursor project rules | Project architecture patterns | Specialized domain knowledge |
| **Setup location** | **Customize → Rules** | `.mdc` in `.cursor/rules/` | `.mdc` in `.cursor/rules/` |
| **Portability** | Syncs with your account | Travels with the repository when committed | Travels with the repository when committed |

This multi-level approach lets you optimize token usage while maintaining consistent guidance across different scenarios.

## Step-by-Step Guide: Implementing Cursor Project Rules in Your Development Workflow

Now that I've shared the theory behind my approach to cursor project rules, let's dive into how you can implement a similar system for your own development work.

### Create a project-wide rule for your team

1. Create `.cursor/rules/project.mdc` in your repository.
2. Set `alwaysApply: true` in the frontmatter, or choose **Always Apply** in the rule's type dropdown.
3. Start with a brief project overview.
4. Document architecture patterns that the AI should understand.
5. Include specific code conventions for this project.
6. Commit the rule file so teammates get it with the repository.

The root `.cursorrules` file is a legacy always-on format. To migrate, move its instructions into this always-applied rule, then remove the legacy file. If you have `.cursor/index.mdc` or other loose `.mdc` files directly under `.cursor/`, move them into `.cursor/rules/` and check their frontmatter. [Migration guide](https://docs.grok.com/build/agents-window/help/customization/rules#how-do-i-migrate-from-cursorrules)

#### Cursor Project Rules Template repository-level

Here's a minimal template to get started:

```markdown
---
alwaysApply: true
---

# Project: [Project Name]

## Overview
- Purpose: [Brief description]
- Stack: [Key technologies]
- Architecture: [Key pattern - MVC, microservices, etc.]

## Code Patterns
- [List project-specific patterns]

## Style Requirements
- [Project-specific style guidelines]
```

### Choose when a project rule applies

Put each focused rule in its own `.mdc` file under `.cursor/rules/`. The Agents Window ignores plain `.md` files in this directory. The type dropdown sets the frontmatter fields that control how the rule loads.

| Rule type | Frontmatter | When it loads |
|---|---|---|
| **Always Apply** | `alwaysApply: true` | Every chat in the project. Agent ignores `globs` and `description`. |
| **Apply to Specific Files** | `alwaysApply: false` and `globs` | A file in the chat context matches the glob. |
| **Apply Intelligently** | `alwaysApply: false` and `description`, with `globs` omitted | Agent uses the description to decide whether to load the rule. |
| **Apply Manually** | `alwaysApply: false`, with `globs` and `description` omitted | You select the rule with `@` in the chat. |

#### Create a file from Grok Build

Open **Customize → Rules** in the Agents Window sidebar and click **New** next to your project. Name the rule, choose its type, add your instructions and save. You can also use `/create-rule` in chat to ask Agent to generate the file. Both routes put the file in `.cursor/rules/`. [Official rules reference](https://docs.grok.com/build/agents-window/rules#creating-a-rule)

#### Example Cursor Rule File for React Development

Save this example as `.cursor/rules/react-components.mdc` to apply it when a matching component file is in context.

```markdown
---
globs: src/components/**/*.tsx
alwaysApply: false
---

# React Component Guidelines

## Component Structure
- Functional components with TypeScript interfaces for props
- Custom hooks for complex state management
- Styled components for styling

## Naming Conventions
- Component files: PascalCase.tsx
- Hook files: use[Name].ts
- Style files: [name].styles.ts
```

## Measurable Benefits of Using Cursor Project Rules for AI-Assisted Coding

After implementing this multi-level cursor project rules system, I've seen tangible improvements across several dimensions.

### Improved Code Quality Metrics Through Consistent Cursor Project Rules

The most immediate benefit has been consistent code quality. By encoding my preferences in cursor project rules, the AI generates code that:

- Follows functional programming principles consistently
- Implements proper error handling without prompting
- Includes appropriate typing without constant reminders
- Maintains consistent naming conventions throughout

This translates to fewer review comments and less time spent on style fixes. One project saw a 50% reduction in style-related PRs comments after implementing these cursor project rules.

### Enhanced Team Collaboration with Shared Cursor Project Rules

When working with teams, cursor project rules create a shared understanding:

- New team members can read the team's expectations in `.cursor/rules/`
- Cross-functional collaboration improves as both engineers and non-engineers can reference the same rules
- Knowledge sharing happens automatically as the AI applies best practices consistently

I've found this especially valuable when onboarding junior developers - they get immediate feedback on best practices without waiting for code reviews.

### Productivity Gains from Optimized Cursor IDE AI Interactions

The numbers speak for themselves:

- Around 60% reduction in time spent explaining code standards to new team members
- Around 35% faster initial PR submissions with fewer revision cycles
- Around 40% fewer "style fix" commits cluttering the git history

But the most valuable metric has been mental bandwidth. By offloading style concerns to the AI, developers can focus on solving the actual problem rather than remembering formatting rules.

## Advanced Cursor Project Rules Techniques for Professional Developers

As you become comfortable with basic rule structures, try these advanced techniques to further refine your AI assistance experience.

### Specialized Task-Specific Cursor Project Rules for Common Development Scenarios

I've found specialized cursor project rules files particularly effective for these scenarios:

#### Testing Rules (`test-guidelines.mdc`)

- Respect the repository's existing testing strategy
- Prefer integration, end-to-end, and smoke coverage over adding new unit tests
- Use unit tests only rarely, mainly for stable datasets or pure data transformations
- Never add unit tests just to increase coverage numbers
- Avoid mocks when real calls are practical
- Prefer spending a little money on real calls over building fragile mock-based tests
- Define only the minimum coverage needed for the current task

#### API Integration Rules (`api-standards.mdc`)

- Error handling expectations
- Retry logic patterns
- Authentication flow standards

#### State Management Rules (`state-patterns.mdc`)

- Redux action naming conventions
- State normalization guidelines
- Side-effect handling patterns

By splitting these concerns into separate files under `.cursor/rules/`, you can choose when each rule applies.

### Optimizing AI Token Usage in Cursor Project Rules

To maximize the AI's effective context window:

1. **Prioritize recency**: Place most important rules at the beginning or end of files
2. **Use hierarchical structure**: Start with general principles, then move to specifics
3. **Eliminate redundancy**: Don't repeat the same rule in multiple places
4. **Use concise language**: Write rules in bullet points rather than paragraphs
5. **Leverage markdown formatting**: Use headings to distinguish between rule categories

As a rule of thumb, if a rule file exceeds 100 lines, it's probably trying to do too much and should be split into more focused components.

### Troubleshooting Common Cursor Project Rules Issues and Solutions

When your cursor project rules aren't producing the expected results:

1. **Rule conflicts**: Check if you have contradictory guidelines across different levels
2. **Too generic**: Make cursor project rules more specific with concrete examples
3. **Too specific**: Overly narrow rules might not generalize to similar scenarios
4. **Token limitations**: If cursor project rules are being truncated, prioritize and simplify
5. **Missing context**: For a file-scoped rule, use `@` to attach a file that matches its `globs` pattern
6. **Rule overload**: When too many cursor project rules appear in the same dialog, the model struggles to remember and follow all of them simultaneously - prioritize the most important ones

I've found that reviewing the generated code against my cursor project rules and iteratively refining them leads to continuous improvement in AI assistance quality.

## Cursor IDE vs Other AI Coding Assistants: Configuration Approaches Compared

While Cursor has a particularly well-designed system for rules, other AI coding assistants have similar approaches to customization:

- GitHub Copilot offers `.github/copilot/settings.yml` for project-level configuration
- JetBrains AI Assistant has project-level snippets and templates
- VS Code with various AI extensions supports workspace settings and customization files

### The Token Economy: Maximizing AI Performance Across All Tools

What unites all these approaches is a fundamental principle: **minimizing token usage is essential for optimal results**. Regardless of which AI coding assistant you use, providing just enough context without overwhelming the model is the key to success.

The token economy works the same way across all LLM-powered tools:
1. Every word you add to your instructions consumes tokens
2. Tokens used for instructions reduce the available context for code understanding
3. Extremely verbose guidance leads to diminishing returns

So whether you're using Grok Build or another tool's configuration options, focus your guidance on the specific patterns and preferences that matter most.

The real advantage isn't in which tool provides the most customization options, but in how thoughtfully you use the available options to communicate your expectations without wasting tokens on unnecessary verbosity.

## The original Cursor video walkthrough

This 2025 walkthrough shows how I organized rules in the earlier Cursor interface, including examples in the legacy `.cursorrules` format.

[![Ultimate Cursor AI IDE Rules Guide: All 5 Levels and .cursorrules (2025)](/articles/cursor-ide-rules-video-tutorial.webp)](https://www.youtube.com/watch?v=gw8otRr2zpw)

If you want the companion articles for other coding agents, they live here:

- Claude Code Rules for AI: [https://kirill-markin.com/articles/claude-code-rules-for-ai/](https://kirill-markin.com/articles/claude-code-rules-for-ai/)
- Codex Rules for AI: [https://kirill-markin.com/articles/codex-rules-for-ai/](https://kirill-markin.com/articles/codex-rules-for-ai/)
