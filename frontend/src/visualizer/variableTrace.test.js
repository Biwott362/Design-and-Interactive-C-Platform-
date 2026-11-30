// Run with: npm test (uses Node's built-in test runner, no extra dependencies).
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { test } from 'node:test'
import { buildFrames, START_EXPLANATION, TYPE_INFO } from './variableTrace.js'

const demo = {
  code: ['int age = 20;', 'double height = 1.65;', 'age = 21;', 'cout << age;'],
  steps: [
    { line: 1, action: 'declare', name: 'age', type: 'int', value: '20', explanation: 'a' },
    { line: 2, action: 'declare', name: 'height', type: 'double', value: '1.65', explanation: 'b' },
    { line: 3, action: 'assign', name: 'age', value: '21', explanation: 'c' },
    { line: 4, action: 'output', text: '21', explanation: 'd' },
  ],
}

test('creates one frame per step plus the starting frame', () => {
  const frames = buildFrames(demo)
  assert.equal(frames.length, 5)
  assert.deepEqual(frames[0], {
    line: null, explanation: START_EXPLANATION, action: null, variables: [], output: [],
  })
})

test('declaring creates a variable with its type and initial value', () => {
  const [, first, second] = buildFrames(demo)
  assert.equal(first.line, 1)
  assert.deepEqual(first.variables, [
    { name: 'age', type: 'int', value: '20', previousValue: null, status: 'created' },
  ])
  assert.deepEqual(second.variables.map((v) => [v.name, v.status]), [
    ['age', 'unchanged'],
    ['height', 'created'],
  ])
})

test('assignment updates the value and remembers the previous one', () => {
  const frames = buildFrames(demo)
  const age = frames[3].variables.find((v) => v.name === 'age')
  assert.deepEqual(age, { name: 'age', type: 'int', value: '21', previousValue: '20', status: 'updated' })
})

test('earlier frames are not changed by later steps (Previous step shows the old state)', () => {
  const frames = buildFrames(demo)
  assert.equal(frames[1].variables[0].value, '20')
  assert.equal(frames[2].variables[0].value, '20')
  assert.equal(frames[4].variables[0].value, '21')
  assert.equal(frames[4].variables[0].status, 'unchanged')
})

test('output accumulates and uninitialized variables have a null value', () => {
  const frames = buildFrames({
    steps: [
      { line: 1, action: 'declare', name: 'n', type: 'int', value: null, explanation: 'x' },
      { line: 2, action: 'output', text: 'A', explanation: 'y' },
      { line: 3, action: 'output', text: 'B', explanation: 'z' },
    ],
  })
  assert.equal(frames[1].variables[0].value, null)
  assert.deepEqual(frames[3].output, ['A', 'B'])
})

test('invalid programs throw descriptive errors', () => {
  const step = (fields) => ({ line: 1, explanation: 'x', ...fields })
  assert.throws(() => buildFrames({ steps: [step({ action: 'assign', name: 'x', value: '1' })] }), /before it is declared/)
  assert.throws(() => buildFrames({ steps: [step({ action: 'declare', name: 'x', type: 'long' })] }), /unsupported type/)
  assert.throws(
    () => buildFrames({ steps: [step({ action: 'declare', name: 'x', type: 'int' }), step({ action: 'declare', name: 'x', type: 'int' })] }),
    /already declared/,
  )
  assert.throws(() => buildFrames({ steps: [step({ action: 'jump' })] }), /unknown action/)
  assert.throws(() => buildFrames(null), /steps array/)
})

test('every trace program in the Variables lesson content runs without errors', () => {
  const lesson = JSON.parse(
    readFileSync(new URL('../../../backend/app/content/variables.json', import.meta.url), 'utf8'),
  )
  const programs = [lesson.visualizer, ...lesson.sections.map((section) => section.visual)]
  for (const program of programs) {
    const frames = buildFrames(program)
    assert.equal(frames.length, program.steps.length + 1)
    for (const variable of frames.at(-1).variables) assert.ok(TYPE_INFO[variable.type])
  }
  const final = buildFrames(lesson.visualizer).at(-1).variables
  assert.deepEqual(final.map((v) => [v.name, v.type, v.value]), [
    ['age', 'int', '21'],
    ['height', 'double', '1.65'],
    ['grade', 'char', "'A'"],
    ['isStudent', 'bool', 'true'],
  ])
})
