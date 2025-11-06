import * as fs from 'fs-extra';
import * as path from 'path';
import { fileURLToPath } from 'url';
import Mustache from 'mustache';
import type { TemplateVariables } from '../types.js';
import { packageNameToPath } from './utils.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

export async function copyTemplateDir(
  templateName: string,
  targetDir: string
): Promise<void> {
  const templateDir = path.resolve(__dirname, '../../templates', templateName);

  if (!(await fs.pathExists(templateDir))) {
    throw new Error(`Template '${templateName}' not found at ${templateDir}`);
  }

  await fs.copy(templateDir, targetDir, {
    filter: (src) => {
      // Don't copy template-specific files that shouldn't be in output
      const basename = path.basename(src);
      return basename !== '.DS_Store';
    },
  });
}

export async function renderDir(
  targetDir: string,
  variables: TemplateVariables
): Promise<void> {
  await renderFilesRecursively(targetDir, variables);
  await renamePackageDirectories(targetDir, variables.pkgPath);
}

async function renderFilesRecursively(
  dirPath: string,
  variables: TemplateVariables
): Promise<void> {
  const entries = await fs.readdir(dirPath, { withFileTypes: true });

  for (const entry of entries) {
    const fullPath = path.join(dirPath, entry.name);

    if (entry.isDirectory()) {
      await renderFilesRecursively(fullPath, variables);
    } else if (entry.isFile()) {
      await renderFile(fullPath, variables);
    }
  }
}

async function renderFile(
  filePath: string,
  variables: TemplateVariables
): Promise<void> {
  // Only render text files (not binary files like wrapper jar)
  const skipExtensions = ['.jar', '.png', '.jpg', '.jpeg', '.gif', '.ico'];
  const ext = path.extname(filePath).toLowerCase();

  if (skipExtensions.includes(ext)) {
    return;
  }

  try {
    const content = await fs.readFile(filePath, 'utf-8');
    const rendered = Mustache.render(content, variables);
    await fs.writeFile(filePath, rendered, 'utf-8');
  } catch (error) {
    // If file is binary or can't be read as text, skip it
    // This is fine for files like gradlew which are binary shell scripts
  }
}

async function renamePackageDirectories(
  targetDir: string,
  pkgPath: string
): Promise<void> {
  // Find directories with {{pkgPath}} placeholder and rename them
  const srcMain = path.join(targetDir, 'src/main/kotlin');

  if (await fs.pathExists(srcMain)) {
    const placeholderDir = path.join(srcMain, '{{pkgPath}}');
    const actualDir = path.join(srcMain, pkgPath);

    if (await fs.pathExists(placeholderDir)) {
      // Ensure parent directories exist
      await fs.ensureDir(path.dirname(actualDir));
      await fs.move(placeholderDir, actualDir);
    }
  }
}

export function createTemplateVariables(
  projectName: string,
  packageName: string,
  versions: { gradle: string; kotlin: string; java: string; viaduct: string },
  useMise: boolean,
  license: string,
  author: string
): TemplateVariables {
  return {
    projectName,
    packageName,
    pkgPath: packageNameToPath(packageName),
    versions,
    useMise,
    license,
    author,
    year: new Date().getFullYear().toString(),
  };
}
