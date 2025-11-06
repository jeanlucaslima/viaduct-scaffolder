import fs from 'fs-extra';
import * as path from 'path';
import { spinner } from '@clack/prompts';
import type { PackageManager } from '../types.js';

export function detectPackageManager(override?: string): PackageManager {
  if (override) {
    return override as PackageManager;
  }

  const userAgent = process.env.npm_config_user_agent || '';

  if (userAgent.includes('pnpm')) return 'pnpm';
  if (userAgent.includes('yarn')) return 'yarn';
  if (userAgent.includes('bun')) return 'bun';
  return 'npm';
}

export async function ensureEmptyDir(
  dirPath: string,
  options: { force?: boolean } = {}
): Promise<void> {
  const exists = await fs.pathExists(dirPath);

  if (!exists) {
    await fs.ensureDir(dirPath);
    return;
  }

  const files = await fs.readdir(dirPath);
  if (files.length === 0) {
    return;
  }

  if (!options.force) {
    throw new Error(
      `Directory ${dirPath} is not empty. Use --yes to overwrite or choose a different directory.`
    );
  }

  await fs.emptyDir(dirPath);
}

export async function withSpinner<T>(
  message: string,
  fn: () => Promise<T>
): Promise<T> {
  const s = spinner();
  s.start(message);
  try {
    const result = await fn();
    s.stop(message);
    return result;
  } catch (error) {
    s.stop(message);
    throw error;
  }
}

export async function tryRun<T>(
  fn: () => Promise<T>,
  options: { soft?: boolean } = {}
): Promise<{ ok: boolean; value?: T; error?: Error }> {
  try {
    const value = await fn();
    return { ok: true, value };
  } catch (error) {
    if (!options.soft) {
      throw error;
    }
    return { ok: false, error: error as Error };
  }
}

export function packageNameToPath(packageName: string): string {
  return packageName.replace(/\./g, '/');
}

export function getProjectName(dirPath: string): string {
  return path.basename(path.resolve(dirPath));
}

export async function commandExists(command: string): Promise<boolean> {
  const result = await tryRun(
    async () => {
      const { execa } = await import('execa');
      await execa('which', [command], { stdio: 'pipe' });
    },
    { soft: true }
  );
  return result.ok;
}
