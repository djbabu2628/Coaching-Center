/* ============================================================
   BSA Backend — Backup Service
   Export, import, and reset operations
   ============================================================ */

const Course = require('../models/Course');
const Faculty = require('../models/Faculty');
const Result = require('../models/Result');
const Gallery = require('../models/Gallery');
const Testimonial = require('../models/Testimonial');
const Faq = require('../models/Faq');
const Notice = require('../models/Notice');
const Settings = require('../models/Settings');

const collections = { Course, Faculty, Result, Gallery, Testimonial, Faq, Notice };

/**
 * Export all data as JSON
 */
async function exportAll() {
  const data = {};

  for (const [name, Model] of Object.entries(collections)) {
    data[name.toLowerCase()] = await Model.find().lean();
  }

  // Settings (single document)
  const settings = await Settings.getSettings();
  data.settings = settings.toObject();
  delete data.settings._id;
  delete data.settings.__v;

  return data;
}

/**
 * Import data from JSON
 */
async function importAll(data) {
  // Import collections
  for (const [name, Model] of Object.entries(collections)) {
    const key = name.toLowerCase();
    if (data[key] && Array.isArray(data[key])) {
      await Model.deleteMany({});
      // Remove _id fields to let Mongoose generate new ones
      const cleaned = data[key].map((item) => {
        const { _id, __v, ...rest } = item;
        return rest;
      });
      if (cleaned.length) await Model.insertMany(cleaned);
    }
  }

  // Import settings
  if (data.settings) {
    await Settings.deleteMany({});
    const { _key, ...settingsData } = data.settings;
    const newSettings = new Settings({ _key: 'main', ...settingsData });
    await newSettings.save();
  }

  return true;
}

/**
 * Reset all data (delete everything)
 */
async function resetAll() {
  for (const Model of Object.values(collections)) {
    await Model.deleteMany({});
  }
  await Settings.deleteMany({});
  // Re-create default settings
  await Settings.getSettings();
  return true;
}

module.exports = { exportAll, importAll, resetAll };
