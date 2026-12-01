import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { parseMaterialsCourse } from '../src/features/learning/materials-course-data.js';

const source = await readFile(new URL('../Materi_Probabilitas_dan_Statistika.md', import.meta.url), 'utf8');
const course = parseMaterialsCourse(source);

test('course document exposes all ten chapters and their visualizations', () => {
  assert.equal(course.chapters.length, 10);
  assert.match(course.chapters[0].title, /STATISTIKA DASAR/);
  assert.match(course.chapters[9].title, /CHEAT SHEET/);
  assert.equal(course.chapters.flatMap(({ visualizations }) => visualizations).length, 26);
  assert.ok(course.chapters.every(({ markdown }) => markdown.length > 0));
});

test('practice section keeps all thirty questions and answer keys', () => {
  assert.equal(course.exercises.length, 30);
  assert.equal(course.exercises[0].number, 1);
  assert.equal(course.exercises.at(-1).number, 30);
  assert.ok(course.exercises.every(({ question, answer }) => question && answer));
  assert.equal(course.exercises[8].chapter, 2);
  assert.equal(course.exercises[22].chapter, 9);
});

test('formula-heavy chapters explain the symbols used in their formulas', () => {
  const expectedExplanations = [
    [3, 'Arti simbol pada rumus mean'],
    [4, 'Arti simbol aturan peluang'],
    [5, 'Arti simbol'],
    [6, 'Arti simbol'],
    [7, 'Arti simbol'],
    [8, 'Arti simbol standardisasi'],
    [9, 'Arti simbol koreksi kontinuitas'],
    [10, 'Arti simbol parameter'],
  ];

  for (const [chapterNumber, explanation] of expectedExplanations) {
    const chapter = course.chapters.find(({ number }) => number === chapterNumber);
    assert.ok(chapter.markdown.includes(explanation), `Bab ${chapterNumber} should explain formula symbols.`);
  }
});
