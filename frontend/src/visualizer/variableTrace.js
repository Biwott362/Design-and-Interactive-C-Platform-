/**
 * Deterministic tracing engine for the variable visualizer.
 *
 * A trace program is a list of predefined, validated steps (no C++ is executed):
 *   { line, action: 'declare', name, type, value, explanation }  value null = uninitialized
 *   { line, action: 'assign',  name, value, explanation }
 *   { line, action: 'output',  text, explanation }
 *
 * buildFrames() turns the steps into one immutable snapshot per position, so the
 * UI can move forwards and backwards by index without replaying state by hand.
 */

export const TYPE_INFO = {
  int: { size: '4 bytes', holds: 'whole numbers' },
  float: { size: '4 bytes', holds: 'decimal numbers (about 7 digits)' },
  double: { size: '8 bytes', holds: 'decimal numbers (about 15 digits)' },
  char: { size: '1 byte', holds: 'a single character' },
  bool: { size: '1 byte', holds: 'true or false' },
  string: { size: 'varies', holds: 'text (a sequence of characters)' },
}

export const START_EXPLANATION =
  'The program has not started yet. Memory is empty. Select Next step to run the first statement.'

function applyStep(previous, step, number) {
  const where = `Step ${number}`
  const variables = previous.variables.map((variable) => ({ ...variable, status: 'unchanged' }))
  const output = [...previous.output]
  const existing = variables.find((variable) => variable.name === step.name)

  switch (step.action) {
    case 'declare':
      if (!TYPE_INFO[step.type]) throw new Error(`${where}: unsupported type "${step.type}"`)
      if (existing) throw new Error(`${where}: "${step.name}" is already declared`)
      variables.push({
        name: step.name,
        type: step.type,
        value: step.value ?? null,
        previousValue: null,
        status: 'created',
      })
      break
    case 'assign':
      if (!existing) throw new Error(`${where}: "${step.name}" is assigned before it is declared`)
      Object.assign(variables[variables.indexOf(existing)], {
        previousValue: existing.value,
        value: step.value,
        status: 'updated',
      })
      break
    case 'output':
      output.push(step.text)
      break
    default:
      throw new Error(`${where}: unknown action "${step.action}"`)
  }

  return { line: step.line, explanation: step.explanation, action: step.action, variables, output }
}

/** Return frames[0..steps.length]; frame 0 is the state before any statement runs. */
export function buildFrames(program) {
  if (!program || !Array.isArray(program.steps)) throw new Error('A trace program needs a steps array')
  const frames = [{ line: null, explanation: START_EXPLANATION, action: null, variables: [], output: [] }]
  program.steps.forEach((step, index) => {
    frames.push(applyStep(frames[index], step, index + 1))
  })
  return frames
}
