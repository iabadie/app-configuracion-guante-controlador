export const SERVICE_UUID = 'd0010000-b5a3-f393-e0a9-e50e24dcca9e';

// Scales: 3 scales x 5 notes, configurable from the app
export const CHAR_UUID_SCALES_WRITE = 'd0010002-b5a3-f393-e0a9-e50e24dcca9e';
export const CHAR_UUID_SCALES_READ = 'd0010012-b5a3-f393-e0a9-e50e24dcca9e';

// Note selector (gyro X axis): configurable range + live angle reading
export const CHAR_UUID_NOTE_RANGE_WRITE = 'd0011001-b5a3-f393-e0a9-e50e24dcca9e';
export const CHAR_UUID_NOTE_RANGE_READ = 'd0011011-b5a3-f393-e0a9-e50e24dcca9e';
export const CHAR_UUID_NOTE_LIVE_READ = 'd0011021-b5a3-f393-e0a9-e50e24dcca9e';

// Expression selector (gyro Y axis): configurable range + live angle reading
export const CHAR_UUID_EXPRESSION_RANGE_WRITE = 'd0011002-b5a3-f393-e0a9-e50e24dcca9e';
export const CHAR_UUID_EXPRESSION_RANGE_READ = 'd0011012-b5a3-f393-e0a9-e50e24dcca9e';
export const CHAR_UUID_EXPRESSION_LIVE_READ = 'd0011022-b5a3-f393-e0a9-e50e24dcca9e';

export const DEVICE_NAME = 'Hand Music Proto';

export const READ_CHARACTERISTICS: { [name: string]: string } = {
  scales: CHAR_UUID_SCALES_READ,
  noteRange: CHAR_UUID_NOTE_RANGE_READ,
  noteLive: CHAR_UUID_NOTE_LIVE_READ,
  expressionRange: CHAR_UUID_EXPRESSION_RANGE_READ,
  expressionLive: CHAR_UUID_EXPRESSION_LIVE_READ,
};

export const WRITE_CHARACTERISTICS: { [name: string]: string } = {
  scales: CHAR_UUID_SCALES_WRITE,
  noteRange: CHAR_UUID_NOTE_RANGE_WRITE,
  expressionRange: CHAR_UUID_EXPRESSION_RANGE_WRITE,
};

export const CHARACTERISTICS_KEYS: { [name: string]: string } = {
  scales: 'scales',
  noteRange: 'noteRange',
  noteLive: 'noteLive',
  expressionRange: 'expressionRange',
  expressionLive: 'expressionLive',
};
