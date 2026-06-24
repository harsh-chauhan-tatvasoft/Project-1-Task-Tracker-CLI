# Task Tracker CLI

https://roadmap.sh/projects/task-tracker

A lightweight, beautiful, colorized command line interface (CLI) application to track your tasks and manage your to-do list. Built in modern NodeJS using **pure native modules** and **zero external dependencies**.

This tool supports both **One-shot command execution** (run commands directly from your terminal) and a **Fully Interactive Shell mode** (run once and type commands interactively).

---

## Features

- **No Dependencies**: Built entirely using NodeJS native modules (`fs/promises`, `path`, `readline`).
- **Interactive Shell Mode**: Run `task-cli` without arguments to start an interactive shell sessions with an input queue to process commands sequentially.
- **Aesthetic Terminal Colors**: Utilizes ANSI Escape Codes to highlight task IDs in **Cyan**, status tags in **Green/Blue/Yellow**, success messages in **Green**, and errors in **Red**.
- **Human-Readable Timestamps**: Automatically formats ISO timestamps into your computer's local timezone using the clean `YYYY-MM-DD HH:MM:SS` format.
- **Task persistence**: Automatically creates and manages a `tasks.json` database file in the directory where the command is executed.

---

## Installation

### Prerequisites
- NodeJS (version `>= 16.0.0` is recommended).

### Set Up
1. Clone or copy the project files to a local directory:
   ```bash
   d:\Projects\Learning\NodeJS\NodeJS-RoadMapSh-Projects\Project-1-Task-Tracker-CLI
   ```
2. Link the command globally on your machine so you can run it from any directory:
   ```bash
   npm link
   ```
   Now, the `task-cli` command is registered globally in your terminal.

---

## Usage Guide & Examples

### 1. Interactive Shell Mode (Recommended)
Simply run `task-cli` with no arguments. This starts a persistent terminal session where you can manage all tasks in one run.

```bash
task-cli
```

**Example Session:**
```text
Task Tracker Interactive Shell
Type "help" to see available commands, or "exit" / "quit" to exit.
------------------------------------------------------------
task-cli> add "Buy groceries"
Task added successfully (ID: 1)

task-cli> add "Read a book"
Task added successfully (ID: 2)

task-cli> list
[ID: 1] Buy groceries [Status: todo] (Created: 2026-06-24 12:15:30, Updated: 2026-06-24 12:15:30)
[ID: 2] Read a book [Status: todo] (Created: 2026-06-24 12:16:10, Updated: 2026-06-24 12:16:10)

task-cli> mark-in-progress 1
Task marked as in-progress successfully (ID: 1)

task-cli> list in-progress
[ID: 1] Buy groceries [Status: in-progress] (Created: 2026-06-24 12:15:30, Updated: 2026-06-24 12:16:45)

task-cli> mark-done 2
Task marked as done successfully (ID: 2)

task-cli> delete 1
Task deleted successfully (ID: 1)

task-cli> exit
Goodbye!
```

---

### 2. One-shot Execution Mode
Execute tasks immediately by passing arguments directly from your shell:

#### Adding a Task
```bash
task-cli add "Buy groceries"
# Output: Task added successfully (ID: 1)
```

#### Updating a Task's Description
```bash
task-cli update 1 "Buy groceries and cook dinner"
# Output: Task updated successfully (ID: 1)
```

#### Deleting a Task
```bash
task-cli delete 1
# Output: Task deleted successfully (ID: 1)
```

#### Changing Task Status
```bash
task-cli mark-in-progress 1
# Output: Task marked as in-progress successfully (ID: 1)

task-cli mark-done 1
# Output: Task marked as done successfully (ID: 1)
```

#### Listing Tasks
```bash
# List all tasks
task-cli list

# List only 'done' tasks
task-cli list done

# List only 'todo' tasks
task-cli list todo

# List only 'in-progress' tasks
task-cli list in-progress
```

---

## Task Properties
Each task stored inside `tasks.json` has the following properties:
- `id`: A unique, autoincremented integer starting from `1`.
- `description`: The short text description of the task.
- `status`: One of `todo`, `in-progress`, or `done`.
- `createdAt`: ISO 8601 UTC date-time of task creation.
- `updatedAt`: ISO 8601 UTC date-time of last update.

---

## File Architecture
```text
Project-1-Task-Tracker-CLI/
├── package.json         # Node metadata and global binary configuration
├── index.js             # Core CLI router, REPL loop, and native file operations
└── tasks.json           # Tasks data file (created automatically on first write)
```
