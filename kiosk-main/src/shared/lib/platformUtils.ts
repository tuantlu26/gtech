// Platform detection utility for styling fixes
export const getPlatform = (): 'windows' | 'mac' | 'linux' | 'unknown' => {
  if (typeof window === 'undefined') return 'unknown';

  const userAgent = window.navigator.userAgent.toLowerCase();

  if (userAgent.includes('win')) return 'windows';
  if (userAgent.includes('mac')) return 'mac';
  if (userAgent.includes('linux')) return 'linux';

  return 'unknown';
};

export const isWindows = (): boolean => getPlatform() === 'windows';

export const getPlatformClass = (): string => {
  const platform = getPlatform();
  return `platform-${platform}`;
};

// Apply platform-specific classes to document
export const applyPlatformClasses = (): void => {
  if (typeof document === 'undefined') return;

  const platformClass = getPlatformClass();
  document.documentElement.classList.add(platformClass);

  // Add specific Windows enhancements
  if (isWindows()) {
    document.documentElement.classList.add('windows-enhanced');
  }
};