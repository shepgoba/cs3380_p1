import inquirer from 'inquirer';
import fs from 'fs';

class TodoList {
	static loadFromFile(path) {
		const rawData = fs.readFileSync(path, 'utf8');
		return new TodoList(JSON.parse(rawData));
	}

	constructor(tasks = []) {
		this.tasks = tasks;
	}

	addTasks(...tasks) {
		for (const task of tasks) {
			this.tasks.push(task);
		}
	}

	printTasks() {
		console.log("Current Todo List:");
		if (this.tasks.length === 0) {
			console.log("<empty>");
			return;
		}

		for (const task of this.tasks) {
			const completed_str = task.completed ? "[X]" : "[]";
			console.log(`${completed_str} ${task.task_name}`);
		}
	}
}


class TodoListTask {
	constructor(task_name, completed = false) {
		this.task_name = task_name;
		this.completed = completed;
	}
}


async function promptNewTasks()
{
	let tasks = [];
	while (true) {
		const newTaskNameAnswer = await inquirer.prompt([
			{
				type: "input",
				name: "task_name",
				message: "Enter the new task's name (or q to exit):",
			}
		]);
				
		const newTaskName = newTaskNameAnswer.task_name;

		// prevent empty strings
		if (!newTaskName)
			continue;

		if (newTaskName === "q")
			break;


		const newTask = new TodoListTask(newTaskName);
		tasks.push(newTask);
	}

	return tasks;
}

async function main()
{
	const STORAGE_PATH = 'tasks.json';
	
	// load stored task list from STORAGE_PATH
	let todoList;
	if (fs.existsSync(STORAGE_PATH)) {
		todoList = TodoList.loadFromFile(STORAGE_PATH);
	} else {
		todoList = new TodoList();
	}

	// main loop
	while (true) {
		const actionAnswer = await inquirer.prompt([
			{
				type: "list",
				name: "selected_action",
				message: "What would you like to do?",
				choices: [
					{ name: "View list", value: "v" },
					{ name: "Add item(s)", value: "a" },
					{ name: "Check off an item", value: "c" },
					{ name: "Remove an item", value: "r" },
					{ name: "Quit", value: "q" }
    			]
			}
		]);

		const action = actionAnswer.selected_action;

		switch (action) {
			case "v":
				todoList.printTasks();
			break;
			case "a":
				const newTasks = await promptNewTasks();
				todoList.addTasks(...newTasks);
			break;
			case "c":
				const completedTaskAnswer = await inquirer.prompt([
					{
						type: "list",
						name: "task_name",
						message: "Which task would you like to mark as completed?",
						choices: todoList.tasks.map((task) => task.task_name)
					}
				]);

				console.log('task name' + completedTaskAnswer.task_name);

				const task = todoList.tasks.filter(t => t.task_name === completedTaskAnswer.task_name)[0];
				task.completed = true;
			break;
			case "r":
				const taskToRemove = await inquirer.prompt([
					{
						type: "list",
						name: "task_name",
						message: "Which task would you like to delete?",
						choices: todoList.tasks.map((task) => task.task_name)
					}
				]);

				todoList.tasks = todoList.tasks.filter(t => t.task_name !== taskToRemove.task_name);
			break;
			case "q":
				// quit, save data to file
				const data = JSON.stringify(todoList.tasks);
				try {
					fs.writeFileSync(STORAGE_PATH, data);
					console.log(`Todo list has been saved to ${STORAGE_PATH}`);
				} catch (err) {
					console.error('Error writing file:', err);
				}
				return;
			break;
		}

		console.log();
	}
}

main();