export const SERVICE_UUID = 'd0010000-b5a3-f393-e0a9-e50e24dcca9e';
export const CHAR_UUID_SCALE_RANGE = 'd0010002-b5a3-f393-e0a9-e50e24dcca9e';
export const CHAR_UUID_ROTATION = 'd0011001-b5a3-f393-e0a9-e50e24dcca9e';
export const CHAR_UUID_VOLUME = 'd0011002-b5a3-f393-e0a9-e50e24dcca9e';
export const CHAR_UUID_SCALE_RANGE_READ = 'd0010012-b5a3-f393-e0a9-e50e24dcca9e';
export const CHAR_UUID_ROTATION_READ = 'd0011011-b5a3-f393-e0a9-e50e24dcca9e';
export const CHAR_UUID_VOLUME_READ = 'd0011012-b5a3-f393-e0a9-e50e24dcca9e';
export const DEVICE_NAME = 'Hand Music Proto';

export const READ_CHARACTERISTICS: { [name: string]: string } = {
  scaleRange: CHAR_UUID_SCALE_RANGE_READ,
  rotation: CHAR_UUID_ROTATION_READ,
  volume: CHAR_UUID_VOLUME_READ
}

export const WRITE_CHARACTERISTICS: { [name: string]: string } = {
  scaleRange: CHAR_UUID_SCALE_RANGE,
  rotation: CHAR_UUID_ROTATION,
  volume: CHAR_UUID_VOLUME
}

export const CHARACTERISTICS_KEYS: { [name: string]: string } = {
  scaleRange: 'scaleRange',
  rotation: 'rotation',
  volume: 'volume'
}
