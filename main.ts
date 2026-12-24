import { readdir, readFile, mkdir, writeFile } from 'node:fs/promises';
import { join, parse } from 'node:path';

const inputDirectory = process.env.MAKEFUN_INPUT_DIR ?? '/input';
const outputDirectory = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

const inputFiles = (await readdir(inputDirectory)).filter((name) => name.endsWith('.in'));
if (inputFiles.length !== 1) {
  throw new Error(`Expected exactly one .in file, found ${inputFiles.length}`);
}

const inputName = inputFiles[0];
const input = await readFile(join(inputDirectory, inputName));
const answers: string[] = [];
const oddRadii = new Int32Array(5000);
const evenRadii = new Int32Array(5000);

function longestPalindromeLength(start, end) {
  const length = end - start;
  let best = length > 0 ? 1 : 0;
  let left = 0;
  let right = -1;

  for (let center = 0; center < length; center += 1) {
    let radius = center > right
      ? 1
      : Math.min(oddRadii[left + right - center], right - center + 1);

    while (
      center - radius >= 0 &&
      center + radius < length &&
      input[start + center - radius] === input[start + center + radius]
    ) {
      radius += 1;
    }

    oddRadii[center] = radius;
    best = Math.max(best, radius * 2 - 1);
    if (center + radius - 1 > right) {
      left = center - radius + 1;
      right = center + radius - 1;
    }
  }

  left = 0;
  right = -1;
  for (let center = 0; center < length; center += 1) {
    let radius = center > right
      ? 0
      : Math.min(evenRadii[left + right - center + 1], right - center + 1);

    while (
      center - radius - 1 >= 0 &&
      center + radius < length &&
      input[start + center - radius - 1] === input[start + center + radius]
    ) {
      radius += 1;
    }

    evenRadii[center] = radius;
    best = Math.max(best, radius * 2);
    if (center + radius - 1 > right) {
      left = center - radius;
      right = center + radius - 1;
    }
  }

  return best;
}

let lineStart = 0;
for (let position = 0; position < input.length; position += 1) {
  if (input[position] === 10) {
    answers.push(String(longestPalindromeLength(lineStart, position)));
    lineStart = position + 1;
  }
}

await mkdir(outputDirectory, { recursive: true });
const outputName = `${parse(inputName).name}.out`;
await writeFile(join(outputDirectory, outputName), `${answers.join('\n')}\n`);
