/*
  Legacy compatibility module.

  This file used to open its own SQLite connection to a *different* file
  (backend/../sambhav.db) with a partial schema. On Render that pointed
  outside the persistent disk and its schema lacked monitoring_events and
  several column migrations, so code routed through here hit
  "no such table" errors (notably /ai routes querying user_events).

  All schema creation and migrations now live in config/db.js, which is
  Render-aware and runs under db.serialize() before any query executes.
  This module simply re-exports the same shared connection.
*/
module.exports = require("./config/db");
