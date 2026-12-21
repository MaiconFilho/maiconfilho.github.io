interface DeviceHints extends Navigator {
  deviceMemory?: number
  connection?: { saveData?: boolean }
}

export function isLimitedDevice() {
  const device = navigator as DeviceHints
  const limitedCpu = device.hardwareConcurrency > 0 && device.hardwareConcurrency <= 4
  const limitedMemory = device.deviceMemory !== undefined && device.deviceMemory <= 4
  return limitedCpu || limitedMemory || device.connection?.saveData === true
}
