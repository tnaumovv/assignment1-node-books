const { randomUUID } = require('node:crypto');
const { dataFile, readAll, changeRecords } = require('./storage');
const { sendJson, sendError, parseBody } = require('./utils');
const { validate } = require('./validate');
const { resource, filter } = require('./config');

const file = dataFile(resource);

async function listRecords(res, params) {
  let records = await readAll(file);
  const value = params.get(filter);
  if (value !== null) {
    records = records.filter(record =>
      record[filter]?.toLowerCase() === value.toLowerCase()
    );
  }
  sendJson(res, 200, { count: records.length, data: records });
}

async function getRecord(res, id) {
  const records = await readAll(file);
  const record = records.find(item => item.id === id);
  if (!record) return sendError(res, 404, 'Record not found');
  sendJson(res, 200, { data: record });
}

async function readFields(req, res) {
  const body = await parseBody(req);
  if (!body) {
    sendError(res, 400, 'Expected a valid JSON object');
    return null;
  }
  const { fields, errors } = validate(body, req.method === 'PATCH');
  if (errors.length) {
    sendError(res, 400, 'Validation failed', errors);
    return null;
  }
  return fields;
}

async function createRecord(req, res) {
  const fields = await readFields(req, res);
  if (!fields) return;

  const record = await changeRecords(file, records => {
    const now = new Date().toISOString();
    const item = { id: randomUUID(), ...fields, createdAt: now, updatedAt: now };
    records.push(item);
    return item;
  });
  sendJson(res, 201, { data: record }, { Location: `/api/${resource}/${record.id}` });
}

async function updateRecord(req, res, id) {
  const records = await readAll(file);
  if (!records.some(item => item.id === id)) {
    return sendError(res, 404, 'Record not found');
  }
  const fields = await readFields(req, res);
  if (!fields) return;

  const result = await changeRecords(file, items => {
    // The record could have been deleted while the body was arriving.
    const index = items.findIndex(item => item.id === id);
    if (index === -1) return { error: 'Record not found' };

    const old = items[index];
    const base = req.method === 'PATCH' ? old : { id, createdAt: old.createdAt };
    items[index] = { ...base, ...fields, updatedAt: new Date().toISOString() };
    return items[index];
  });
  if (result.error) return sendError(res, 404, result.error);
  sendJson(res, 200, { data: result });
}

async function deleteRecord(res, id) {
  const result = await changeRecords(file, records => {
    const index = records.findIndex(item => item.id === id);
    if (index === -1) return { error: 'Record not found' };
    records.splice(index, 1);
    return {};
  });
  if (result.error) return sendError(res, 404, result.error);
  res.writeHead(204, { 'Content-Type': 'application/json; charset=utf-8' });
  res.end();
}

module.exports = { listRecords, getRecord, createRecord, updateRecord, deleteRecord };
