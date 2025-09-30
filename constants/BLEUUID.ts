export const SERVICE_UUID = 'd0010000-b5a3-f393-e0a9-e50e24dcca9e';
export const CHAR_UUID_SCALE = 'd0010001-b5a3-f393-e0a9-e50e24dcca9e';
export const CHAR_UUID_SCALE_RANGE = 'd0010002-b5a3-f393-e0a9-e50e24dcca9e';
export const CHAR_UUID_ROTATION = 'd0011001-b5a3-f393-e0a9-e50e24dcca9e';
export const CHAR_UUID_DISTANCE = 'd0011002-b5a3-f393-e0a9-e50e24dcca9e';
export const DEVICE_NAME = 'Hand Music Proto';

export const CHARACTERISTICS: { [name: string]: string } = {
  scale: CHAR_UUID_SCALE,
  scaleRange: CHAR_UUID_SCALE_RANGE,
  rotation: CHAR_UUID_ROTATION,
  distance: CHAR_UUID_DISTANCE
}

export const CHARACTERISTICS_KEYS: { [name: string]: string } = {
  scale: 'scale',
  scaleRange: 'scaleRange',
  rotation: 'rotation',
  distance: 'distance'
}
