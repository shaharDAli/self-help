// Builds the prompt the user copies into an AI chatbot of their choice to
// generate a practice ladder for a new topic, and the matching parser for
// pasting the chatbot's reply back into a topic.

export function buildLadderPrompt(topicName) {
  const topic = topicName.trim() || '<your topic>'
  return `I'm learning ${topic} using a "practice ladder" method: predict before trying, run it myself, read the error in my own file, look up docs before asking for help, ask for a hint only (never the full fix), fix it myself, then write the rule I learned in one sentence.

Build me a practice ladder for ${topic}: 6 to 10 levels, ordered from the smallest possible "hello world" step up to a realistic, close-to-production use case. Each level should be something I do myself by writing and running something, not just reading.

Reply with ONLY valid JSON, no markdown code fences, no commentary before or after it, in exactly this shape:

{
  "topic": "${topic}",
  "tasks": [
    { "number": 1, "title": "Short title (2-5 words)", "description": "One line: what this level proves or what to build" }
  ]
}

Number the tasks sequentially starting at 1, in the order I should attempt them. Do not include anything in your reply other than that JSON object.`
}

export function parseLadderResponse(raw) {
  const text = raw.trim()
  if (!text) throw new Error('Paste the JSON reply from the chatbot first.')

  const start = text.indexOf('{')
  const end = text.lastIndexOf('}')
  if (start === -1 || end === -1 || end < start) {
    throw new Error("That doesn't look like JSON — make sure you pasted the whole reply.")
  }

  let data
  try {
    data = JSON.parse(text.slice(start, end + 1))
  } catch {
    throw new Error("Couldn't parse that as JSON. Paste the chatbot's reply unchanged.")
  }

  const name = typeof data.topic === 'string' ? data.topic.trim() : ''
  if (!name) throw new Error('The JSON is missing a "topic" name.')

  if (!Array.isArray(data.tasks) || data.tasks.length === 0) {
    throw new Error('The JSON has no "tasks" array.')
  }

  const tasks = data.tasks.map((task, index) => ({
    number: Number.isFinite(task?.number) ? task.number : index + 1,
    title: typeof task?.title === 'string' ? task.title.trim() : `Level ${index + 1}`,
    description: typeof task?.description === 'string' ? task.description.trim() : '',
  }))

  return { name, tasks }
}
