import { makeId } from './storage'

export function nextRuleCode(rules) {
  const max = rules.reduce((m, r) => Math.max(m, Number(r.code?.slice(1)) || 0), 0)
  return `R${max + 1}`
}

function draftRuleText(task) {
  const firstNoteLine = task.notes
    .split('\n')
    .map((line) => line.trim())
    .find(Boolean)
  if (firstNoteLine) return firstNoteLine
  return task.description ? `${task.title}: ${task.description}` : task.title
}

export function makeRuleForTask(task, rules) {
  return { id: makeId(), code: nextRuleCode(rules), text: draftRuleText(task), taskId: task.id }
}
