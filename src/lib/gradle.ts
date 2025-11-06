import fs from 'fs-extra';
import * as path from 'path';
import { execa } from 'execa';
import { log } from '@clack/prompts';
import { tryRun, commandExists } from './utils.js';

export async function hasGradleWrapper(targetDir: string): Promise<boolean> {
  const wrapperPath = path.join(targetDir, 'gradlew');
  return await fs.pathExists(wrapperPath);
}

export async function installGradleWrapper(
  targetDir: string,
  gradleVersion: string
): Promise<boolean> {
  // Check if wrapper already exists
  if (await hasGradleWrapper(targetDir)) {
    return true;
  }

  // Try to use system gradle
  const hasGradle = await commandExists('gradle');
  if (!hasGradle) {
    log.warn('Gradle not found in PATH. Relying on Foojay Toolchains for JDK provisioning.');
    printFoojayInfo();
    return false;
  }

  const result = await tryRun(
    () =>
      execa('gradle', ['wrapper', `--gradle-version=${gradleVersion}`], {
        cwd: targetDir,
        stdio: 'pipe',
      }),
    { soft: true }
  );

  if (!result.ok) {
    log.warn('Could not generate Gradle wrapper.');
    printGradleWrapperHelp(gradleVersion);
    return false;
  }

  return true;
}

export function printFoojayInfo(): void {
  log.info('●  Foojay Toolchains is enabled in settings.gradle.kts');
  log.info('●  You can run `./gradlew build` and JDK 17 will download automatically');
}

export function printGradleWrapperHelp(gradleVersion: string): void {
  log.info('To generate the Gradle wrapper, you have two options:');
  log.info('');
  log.info('Option 1: Use mise to install Gradle:');
  log.info('  mise trust');
  log.info('  mise install');
  log.info(`  gradle wrapper --gradle-version=${gradleVersion}`);
  log.info('');
  log.info('Option 2: Use Foojay Toolchains (automatic):');
  log.info('  Run: ./gradlew build');
  log.info('  Gradle will download JDK 17 automatically');
}
