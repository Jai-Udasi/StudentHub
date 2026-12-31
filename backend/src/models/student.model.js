import mongoose from 'mongoose';

const studentSchema = new mongoose.Schema(
  {
    studentId: {
      type: Number,
      required: [true, 'Student ID is required'],
      unique: true,
      index: true,
    },
    firstName: {
      type: String,
      required: [true, 'First name is required'],
      trim: true,
      maxlength: [100, 'First name must be 100 characters or fewer'],
    },
    lastName: {
      type: String,
      required: [true, 'Last name is required'],
      trim: true,
      maxlength: [100, 'Last name must be 100 characters or fewer'],
    },
    age: {
      type: Number,
      required: [true, 'Age is required'],
      min: [1, 'Age must be a positive integer'],
      max: [150, 'Age must be 150 or less'],
      validate: {
        validator: Number.isInteger,
        message: 'Age must be a positive integer',
      },
    },
    course: {
      type: String,
      required: [true, 'Course is required'],
      trim: true,
      maxlength: [120, 'Course must be 120 characters or fewer'],
      index: true,
    },
    gender: {
      type: String,
      enum: {
        values: ['Male', 'Female', 'Other'],
        message: 'Gender must be Male, Female, or Other',
      },
      default: 'Other',
      trim: true,
    },
  },
  {
    timestamps: true,
    versionKey: false,
    toJSON: {
      transform(_doc, ret) {
        delete ret._id;
        return ret;
      },
    },
    toObject: {
      transform(_doc, ret) {
        delete ret._id;
        return ret;
      },
    },
  }
);

studentSchema.index({ firstName: 1 });

const Student = mongoose.model('Student', studentSchema);

export default Student;
