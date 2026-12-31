import mongoose from 'mongoose';

const STUDENT_COUNTER_ID = 'studentId';
const INITIAL_STUDENT_SEQ = 1000;

const counterSchema = new mongoose.Schema(
  {
    _id: {
      type: String,
      required: true,
    },
    seq: {
      type: Number,
      required: true,
      default: INITIAL_STUDENT_SEQ,
    },
  },
  {
    versionKey: false,
  }
);

const Counter = mongoose.model('Counter', counterSchema);

/**
 * Atomically generates the next unique numeric studentId starting at 1001.
 * Safe under concurrent requests and never reuses deleted IDs.
 */
export async function getNextStudentId() {
  // Ensure the counter document exists with the initial seed before incrementing.
  // If two concurrent requests race on the first-ever insert, ignore E11000.
  try {
    await Counter.updateOne(
      { _id: STUDENT_COUNTER_ID },
      { $setOnInsert: { seq: INITIAL_STUDENT_SEQ } },
      { upsert: true }
    );
  } catch (error) {
    if (error.code !== 11000) {
      throw error;
    }
  }

  const counter = await Counter.findOneAndUpdate(
    { _id: STUDENT_COUNTER_ID },
    { $inc: { seq: 1 } },
    { new: true, upsert: true }
  );

  return counter.seq;
}

export default Counter;
