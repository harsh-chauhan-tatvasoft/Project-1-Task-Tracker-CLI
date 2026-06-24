#!/usr/bin/env node

import fs from 'fs/promises';
import path from 'path';
import readline from 'readline';

const TASKS_FILE = path.join(process.cwd(), 'tasks.json');

// ANSI Color Escape Codes
const colors = {
  reset: '\x1b[0m',
  bright: '\x1b[1m',
  dim: '\x1b[2m',
  green: '\x1b[32m',
  red: '\x1b[31m',
  yellow: '\x1b[33m',
  blue: '\x1b[34m',
  cyan: '\x1b[36m',
  magenta: '\x1b[35m'
};

// Color formatter helpers
function formatGreen(text) { return `${colors.green}${text}${colors.reset}`; }
function formatRed(text) { return `${colors.red}${text}${colors.reset}`; }
function formatYellow(text) { return `${colors.yellow}${text}${colors.reset}`; }
function formatBlue(text) { return `${colors.blue}${text}${colors.reset}`; }
function formatCyan(text) { return `${colors.cyan}${text}${colors.reset}`; }
function formatDim(text) { return `${colors.dim}${text}${colors.reset}`; }
function formatBright(text) { return `${colors.bright}${text}${colors.reset}`; }

// Helper to get colorized status tag
function getStatusColor(status) {
  switch (status) {
    case 'done': return formatGreen('done');
    case 'in-progress': return formatBlue('in-progress');
    case 'todo': return formatYellow('todo');
    default: return status;
  }
}

// Helper to format ISO Date string to YYYY-MM-DD HH:MM:SS in local timezone
function formatDateTime(isoString) {
  if (!isoString) return 'N/A';
  const date = new Date(isoString);
  if (isNaN(date.getTime())) return isoString;

  const yyyy = date.getFullYear();
  const mm = String(date.getMonth() + 1).padStart(2, '0');
  const dd = String(date.getDate()).padStart(2, '0');
  
  const hh = String(date.getHours()).padStart(2, '0');
  const min = String(date.getMinutes()).padStart(2, '0');
  const ss = String(date.getSeconds()).padStart(2, '0');

  return `${yyyy}-${mm}-${dd} ${hh}:${min}:${ss}`;
}

// Helper to load tasks from the JSON file
async function loadTasks() {
  try {
    const data = await fs.readFile(TASKS_FILE, 'utf-8');
    return JSON.parse(data);
  } catch (error) {
    if (error.code === 'ENOENT') {
      // If the file does not exist, return an empty array
      return [];
    }
    throw new Error(`Error: Failed to read or parse tasks.json: ${error.message}`);
  }
}

// Helper to save tasks to the JSON file
async function saveTasks(tasks) {
  try {
    await fs.writeFile(TASKS_FILE, JSON.stringify(tasks, null, 2), 'utf-8');
  } catch (error) {
    throw new Error(`Error: Failed to write to tasks.json: ${error.message}`);
  }
}

// Display application help and usage instructions
function printHelp() {
  console.log(`
${formatBright('Task Tracker CLI')} - Manage your tasks from the command line

${formatBright('Usage:')}
  add "<description>"                  Add a new task (defaults to 'todo' status)
  update <id> "<description>"          Update the description of an existing task
  delete <id>                          Delete a task by ID
  mark-in-progress <id>                Mark a task's status as 'in-progress'
  mark-done <id>                       Mark a task's status as 'done'
  list                                 List all tasks
  list done                            List all tasks with 'done' status
  list todo                            List all tasks with 'todo' status
  list in-progress                     List all tasks with 'in-progress' status
  help                                 Show this help menu
  exit / quit                          Exit the interactive shell (Interactive mode only)
`);
}

// Helper to parse ID and validate it
function parseAndValidateId(idArg) {
  if (!idArg) {
    throw new Error('Error: Task ID is required.');
  }
  const id = parseInt(idArg, 10);
  if (isNaN(id) || id <= 0) {
    throw new Error('Error: Task ID must be a valid positive integer.');
  }
  return id;
}

// Tokenize interactive input lines respecting quotes
function parseInteractiveArgs(line) {
  const args = [];
  const regex = /"([^"]*)"|'([^']*)'|(\S+)/g;
  let match;
  while ((match = regex.exec(line)) !== null) {
    args.push(match[1] !== undefined ? match[1] : (match[2] !== undefined ? match[2] : match[3]));
  }
  return args;
}

// Main CLI command executor
async function executeCommand(command, args) {
  switch (command) {
    case 'add': {
      const description = args[0];
      if (!description || description.trim() === '') {
        throw new Error('Error: Task description is required.');
      }

      const tasks = await loadTasks();
      
      // Auto-increment ID starting from 1
      const nextId = tasks.reduce((max, task) => Math.max(max, task.id), 0) + 1;
      const now = new Date().toISOString();

      const newTask = {
        id: nextId,
        description: description.trim(),
        status: 'todo',
        createdAt: now,
        updatedAt: now,
      };

      tasks.push(newTask);
      await saveTasks(tasks);
      console.log(formatGreen(`Task added successfully (ID: ${nextId})`));
      break;
    }

    case 'update': {
      const id = parseAndValidateId(args[0]);
      const description = args[1];

      if (!description || description.trim() === '') {
        throw new Error('Error: Task description is required.');
      }

      const tasks = await loadTasks();
      const taskIndex = tasks.findIndex(t => t.id === id);

      if (taskIndex === -1) {
        throw new Error(`Error: Task with ID ${id} not found.`);
      }

      tasks[taskIndex].description = description.trim();
      tasks[taskIndex].updatedAt = new Date().toISOString();

      await saveTasks(tasks);
      console.log(formatGreen(`Task updated successfully (ID: ${id})`));
      break;
    }

    case 'delete': {
      const id = parseAndValidateId(args[0]);
      const tasks = await loadTasks();
      const taskIndex = tasks.findIndex(t => t.id === id);

      if (taskIndex === -1) {
        throw new Error(`Error: Task with ID ${id} not found.`);
      }

      tasks.splice(taskIndex, 1);
      await saveTasks(tasks);
      console.log(formatGreen(`Task deleted successfully (ID: ${id})`));
      break;
    }

    case 'mark-in-progress': {
      const id = parseAndValidateId(args[0]);
      const tasks = await loadTasks();
      const taskIndex = tasks.findIndex(t => t.id === id);

      if (taskIndex === -1) {
        throw new Error(`Error: Task with ID ${id} not found.`);
      }

      tasks[taskIndex].status = 'in-progress';
      tasks[taskIndex].updatedAt = new Date().toISOString();

      await saveTasks(tasks);
      console.log(formatGreen(`Task marked as in-progress successfully (ID: ${id})`));
      break;
    }

    case 'mark-done': {
      const id = parseAndValidateId(args[0]);
      const tasks = await loadTasks();
      const taskIndex = tasks.findIndex(t => t.id === id);

      if (taskIndex === -1) {
        throw new Error(`Error: Task with ID ${id} not found.`);
      }

      tasks[taskIndex].status = 'done';
      tasks[taskIndex].updatedAt = new Date().toISOString();

      await saveTasks(tasks);
      console.log(formatGreen(`Task marked as done successfully (ID: ${id})`));
      break;
    }

    case 'list': {
      const statusFilter = args[0];
      const validFilters = ['todo', 'in-progress', 'done'];

      if (statusFilter && !validFilters.includes(statusFilter)) {
        throw new Error(`Error: Invalid status filter. Please choose from: ${validFilters.join(', ')}`);
      }

      const tasks = await loadTasks();
      const filteredTasks = statusFilter
        ? tasks.filter(t => t.status === statusFilter)
        : tasks;

      if (filteredTasks.length === 0) {
        console.log(statusFilter ? formatYellow(`No tasks found with status: ${statusFilter}`) : formatYellow('No tasks found.'));
        return;
      }

      for (const task of filteredTasks) {
        const idStr = formatCyan(`[ID: ${task.id}]`);
        const descStr = formatBright(task.description);
        const statusStr = `[Status: ${getStatusColor(task.status)}]`;
        const timeStr = formatDim(`(Created: ${formatDateTime(task.createdAt)}, Updated: ${formatDateTime(task.updatedAt)})`);
        console.log(`${idStr} ${descStr} ${statusStr} ${timeStr}`);
      }
      break;
    }

    case 'help':
    case '--help':
    case '-h':
      printHelp();
      break;

    default:
      throw new Error(`Error: Unknown command "${command}". Type "help" to see available commands.`);
  }
}

// Start CLI interactive shell mode
function startInteractiveMode() {
  console.log(formatBright('Task Tracker Interactive Shell'));
  console.log(formatDim('Type "help" to see available commands, or "exit" / "quit" to exit.'));
  console.log(formatDim('------------------------------------------------------------'));

  const rl = readline.createInterface({
    input: process.stdin,
    output: process.stdout,
    prompt: 'task-cli> '
  });

  // A promise chain to execute commands sequentially
  let commandQueue = Promise.resolve();

  rl.prompt();

  rl.on('line', (line) => {
    const input = line.trim();
    if (input.toLowerCase() === 'exit' || input.toLowerCase() === 'quit') {
      commandQueue = commandQueue.then(() => {
        rl.close();
      });
      return;
    }

    if (input !== '') {
      const parsedArgs = parseInteractiveArgs(input);
      const cmd = parsedArgs[0];
      const cmdArgs = parsedArgs.slice(1);

      commandQueue = commandQueue.then(async () => {
        try {
          await executeCommand(cmd, cmdArgs);
        } catch (error) {
          console.error(formatRed(error.message));
        }
        rl.prompt();
      });
    } else {
      rl.prompt();
    }
  });

  rl.on('close', () => {
    console.log(formatBright('Goodbye!'));
  });
}

// Main CLI entry point
async function main() {
  const [,, command, ...args] = process.argv;

  if (!command) {
    // If run without arguments, enter interactive mode
    startInteractiveMode();
  } else {
    // One-shot execution mode
    try {
      await executeCommand(command, args);
    } catch (error) {
      console.error(formatRed(error.message));
      process.exit(1);
    }
  }
}

main().catch((error) => {
  console.error(formatRed(`Fatal: An unexpected error occurred: ${error.message}`));
  process.exit(1);
});