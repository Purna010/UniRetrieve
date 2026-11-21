import mongoose from 'mongoose';

const UserSchema = new mongoose.Schema({
  id: { type: String, required: true, unique: true },
  name: { type: String, required: true },
  email: { type: String, required: true, unique: true },
  passwordHash: { type: String, required: true },
  role: { type: String, default: 'user' },
  studentId: { type: String, default: 'N/A' },
  collegeId: { type: String, default: 'sdmit_ujire' },
  collegeName: { type: String, default: 'SDM Institute of Technology, Ujire' },
  collegeLocation: {
    lat: { type: Number, default: 12.9965 },
    lng: { type: Number, default: 75.3284 },
    label: { type: String, default: 'SDM Institute of Technology, Ujire' }
  },
  isStaff: { type: Boolean, default: false },
  staffId: { type: String, default: 'N/A' },
  designation: { type: String, default: 'N/A' }
});

export default mongoose.models.User || mongoose.model('User', UserSchema);
