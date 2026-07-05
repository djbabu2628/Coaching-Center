/* ============================================================
   BSA Backend — Settings Service
   Business logic for site settings (single-document)
   ============================================================ */

const Settings = require('../models/Settings');

/**
 * Get the full settings document
 */
async function getAll() {
  return Settings.getSettings();
}

/**
 * Get a specific settings group (e.g., 'institute', 'social', 'theme')
 */
async function getGroup(group) {
  const settings = await Settings.getSettings();
  if (settings[group] === undefined) {
    return null;
  }
  return settings[group];
}

/**
 * Update a specific settings group
 */
async function updateGroup(group, data) {
  const settings = await Settings.getSettings();

  if (group === 'facilities') {
    // Facilities is an array — replace entirely
    settings.facilities = data;
  } else if (group === 'hero') {
    // Hero has nested stats array — merge carefully
    if (data.stats) {
      settings.hero.stats = data.stats;
    }
    Object.keys(data).forEach((key) => {
      if (key !== 'stats') {
        settings.hero[key] = data[key];
      }
    });
  } else if (settings[group] && typeof settings[group] === 'object') {
    // Merge for objects like institute, social, seo, theme
    Object.assign(settings[group], data);
  } else {
    return null; // Unknown group
  }

  settings.markModified(group);
  await settings.save();
  return settings[group];
}

/**
 * Reset settings to defaults
 */
async function resetToDefaults() {
  await Settings.deleteMany({});
  return Settings.getSettings();
}

module.exports = { getAll, getGroup, updateGroup, resetToDefaults };
