/* ============================================================
   BSA Backend — Settings Model
   Single-document store for all site settings
   ============================================================ */

const mongoose = require('mongoose');

const settingsSchema = new mongoose.Schema(
  {
    // This is always 'main' — ensures only one document exists
    _key: {
      type: String,
      default: 'main',
      unique: true,
      immutable: true,
    },

    // ─── Institute Info ───
    institute: {
      name: { type: String, default: "BHANDE Sir's ACADEMY" },
      shortName: { type: String, default: 'BSA' },
      tagline: { type: String, default: 'Shaping Futures Since 2008' },
      description: { type: String, default: '' },
      established: { type: Number, default: 2008 },
      phone1: { type: String, default: '' },
      phone2: { type: String, default: '' },
      email: { type: String, default: '' },
      address: { type: String, default: '' },
      city: { type: String, default: 'Amravati' },
      state: { type: String, default: 'Maharashtra' },
      pincode: { type: String, default: '' },
      googleRating: { type: Number, default: 4.9 },
      totalReviews: { type: Number, default: 0 },
      hours: { type: String, default: '' },
      mapEmbed: { type: String, default: '' },
      logo: { type: String, default: '' },
      logo_public_id: { type: String, default: '' },
      heroImage: { type: String, default: '' },
      heroImage_public_id: { type: String, default: '' },
    },

    // ─── Social Links ───
    social: {
      youtube: { type: String, default: '' },
      instagram: { type: String, default: '' },
      facebook: { type: String, default: '' },
      twitter: { type: String, default: '' },
      whatsapp: { type: String, default: '' },
      playStore: { type: String, default: '' },
    },

    // ─── SEO ───
    seo: {
      title: { type: String, default: '' },
      description: { type: String, default: '' },
      keywords: { type: String, default: '' },
      ogImage: { type: String, default: '' },
      ogImage_public_id: { type: String, default: '' },
    },

    // ─── Hero Section ───
    hero: {
      title: { type: String, default: 'Your Future Begins Here' },
      subtitle: { type: String, default: '' },
      cta1Text: { type: String, default: 'Explore Courses' },
      cta1Link: { type: String, default: '#courses' },
      cta2Text: { type: String, default: 'Get In Touch' },
      cta2Link: { type: String, default: '#contact' },
      stats: [
        {
          label: { type: String, default: '' },
          value: { type: Number, default: 0 },
          suffix: { type: String, default: '' },
        },
      ],
    },

    // ─── Theme Colors ───
    theme: {
      primary: { type: String, default: '#0A1628' },
      primaryLight: { type: String, default: '#1B2D4F' },
      secondary: { type: String, default: '#3A6EA5' },
      secondaryLight: { type: String, default: '#6B9BD2' },
      accent: { type: String, default: '#D4A843' },
      accentLight: { type: String, default: '#E8C97A' },
    },

    // ─── Facilities ───
    facilities: [
      {
        icon: { type: String, default: '' },
        title: { type: String, default: '' },
        description: { type: String, default: '' },
      },
    ],
  },
  {
    timestamps: true,
  }
);

// Static: get or create the single settings document
settingsSchema.statics.getSettings = async function () {
  let settings = await this.findOne({ _key: 'main' });
  if (!settings) {
    settings = await this.create({ _key: 'main' });
  }
  return settings;
};

module.exports = mongoose.model('Settings', settingsSchema);
