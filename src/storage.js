const fs = require('node:fs/promises');
const path = require('node:path');

const directory = path.join(__dirname, '..', 'data');

async function readAll(file) {
  try {
    const text = await fs.readFile(file, 'utf8');
    const records = JSON.parse(text);
    if (!Array.isArray(records)) {
      throw new Error('Expected an array in the data file');
    }
    return records;
  } catch (error) {
    if (error.code !== 'ENOENT') throw error;
    await fs.mkdir(directory, { recursive: true });
    try {
      await fs.writeFile(file, '[]\n', { flag: 'wx' });
      return [];
    } catch (createError) {
      if (createError.code !== 'EEXIST') throw createError;
      return readAll(file);
    }
  }
}

async function writeAll(file, records) {
  const temporary = file + '.tmp';
  await fs.writeFile(temporary, JSON.stringify(records, null, 2) + '\n');
  await fs.rename(temporary, file);
}

// Run changes in order so simultaneous requests cannot overwrite each other.
let pending = Promise.resolve();

function changeRecords(file, change) {
  const operation = pending.then(async () => {
    const records = await readAll(file);
    const result = change(records);
    if (!result.error) await writeAll(file, records);
    return result;
  });
  pending = operation.catch(() => {});
  return operation;
}

function dataFile(resource) {
  return path.join(directory, resource + '.json');
}

module.exports = { dataFile, readAll, changeRecords };
