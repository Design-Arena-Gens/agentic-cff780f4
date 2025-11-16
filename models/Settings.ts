import mongoose, { Schema, models } from 'mongoose';

export interface ISettings {
  _id: string;
  websiteTitle: string;
  createdAt: Date;
  updatedAt: Date;
}

const SettingsSchema = new Schema<ISettings>({
  websiteTitle: {
    type: String,
    default: 'Knowledge Hub - Digital Library',
  },
  createdAt: {
    type: Date,
    default: Date.now,
  },
  updatedAt: {
    type: Date,
    default: Date.now,
  },
});

const Settings = models.Settings || mongoose.model<ISettings>('Settings', SettingsSchema);

export default Settings;
