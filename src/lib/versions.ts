import { log } from '@clack/prompts';
import type { ScaffoldOptions, VersionMatrix } from '../types.js';

const versionMatrices: VersionMatrix[] = [
  {
    gradle: '8.x',
    kotlin: '1.9.x',
    viaduct: '0.8.0',
    status: 'supported',
  },
  {
    gradle: '9.x',
    kotlin: '2.0+',
    viaduct: '0.8.x',
    status: 'warn',
    note: 'Viaduct Gradle plugin may not support 9.x yet',
  },
];

export function validateAndAdjustVersions(options: ScaffoldOptions): void {
  const gradleMajor = parseInt(options.gradle.split('.')[0], 10);
  const kotlinMajor = parseInt(options.kotlin.split('.')[0], 10);
  const kotlinMinor = parseInt(options.kotlin.split('.')[1], 10);

  // Rule: If Gradle >= 9 and Kotlin < 2.0, bump Kotlin to 2.x
  if (gradleMajor >= 9 && kotlinMajor < 2) {
    const oldKotlin = options.kotlin;
    options.kotlin = '2.0.0';
    log.warn(
      `Gradle ${options.gradle} requires Kotlin 2.x. Bumping from ${oldKotlin} to ${options.kotlin}.`
    );
  }

  // Warn if using Gradle 9.x
  if (gradleMajor >= 9) {
    log.warn(
      'Gradle 9.x is newer; verify Viaduct plugin compatibility. Consider using Gradle 8.7 for production.'
    );
  }

  // Validate that we have a reasonable combination
  if (gradleMajor < 8) {
    log.error('Gradle version must be 8.0 or higher.');
    process.exit(2);
  }

  if (gradleMajor === 8 && kotlinMajor >= 2) {
    log.warn(
      'Using Kotlin 2.x with Gradle 8.x. This may work but Gradle 9.x is recommended for Kotlin 2.x.'
    );
  }
}

export function getDefaultVersions() {
  return {
    gradle: '8.7',
    kotlin: '1.9.24',
    java: '17',
    viaduct: '0.8.0',
  };
}
