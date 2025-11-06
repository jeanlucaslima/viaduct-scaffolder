import fs from 'fs-extra';
import * as path from 'path';
import { execa } from 'execa';
import { log } from '@clack/prompts';
import { tryRun, commandExists } from './utils.js';

export async function writeMiseToml(
  targetDir: string,
  versions: { java: string; gradle: string }
): Promise<void> {
  const miseContent = `[tools]
java = "temurin-${versions.java}"
gradle = "${versions.gradle}"
`;

  await fs.writeFile(path.join(targetDir, 'mise.toml'), miseContent, 'utf-8');
}

export async function hasMise(): Promise<boolean> {
  return await commandExists('mise');
}

export async function tryMiseTrust(targetDir: string): Promise<boolean> {
  const result = await tryRun(
    () =>
      execa('mise', ['trust'], {
        cwd: targetDir,
        stdio: 'pipe',
      }),
    { soft: true }
  );

  if (!result.ok) {
    log.warn(
      'Could not run `mise trust` automatically. Please run it manually in your project directory.'
    );
    return false;
  }

  return true;
}

export async function tryMiseInstall(targetDir: string): Promise<boolean> {
  const result = await tryRun(
    () =>
      execa('mise', ['install'], {
        cwd: targetDir,
        stdio: 'pipe',
      }),
    { soft: true }
  );

  if (!result.ok) {
    log.warn('Could not run `mise install` automatically.');
    return false;
  }

  return true;
}

export async function autoSetupMise(targetDir: string): Promise<boolean> {
  const miseAvailable = await hasMise();
  if (!miseAvailable) {
    return false;
  }

  // Run trust and install automatically
  await tryMiseTrust(targetDir);
  const installed = await tryMiseInstall(targetDir);

  return installed;
}

export function printMiseInstructions(): void {
  log.info('To use mise toolchains, run the following commands:');
  log.info('  mise trust');
  log.info('  mise install');
}
