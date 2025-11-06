import { text, select, confirm } from '@clack/prompts';
import type { ScaffoldOptions } from '../types.js';
import { getDefaultVersions } from './versions.js';

export async function promptForOptions(
  initialOptions: Partial<ScaffoldOptions>
): Promise<Partial<ScaffoldOptions>> {
  const defaults = getDefaultVersions();
  const options: Partial<ScaffoldOptions> = { ...initialOptions };

  if (!options.template) {
    options.template = (await select({
      message: 'Select a template:',
      options: [
        { value: 'cli-basic', label: 'CLI Basic - Runnable Kotlin CLI with Viaduct core' },
        { value: 'server-ktor', label: 'Server (Ktor) - Coming soon', hint: 'Not yet available' },
        { value: 'aws-lambda', label: 'AWS Lambda - Coming soon', hint: 'Not yet available' },
        {
          value: 'gcp-cloudrun',
          label: 'GCP Cloud Run - Coming soon',
          hint: 'Not yet available',
        },
      ],
      initialValue: 'cli-basic',
    })) as ScaffoldOptions['template'];
  }

  if (!options.packageName) {
    options.packageName = (await text({
      message: 'Package name:',
      placeholder: 'com.example.viadapp',
      defaultValue: 'com.example.viadapp',
      validate: (value) => {
        if (!value) return 'Package name is required';
        if (!/^[a-z][a-z0-9]*(\.[a-z][a-z0-9]*)*$/.test(value)) {
          return 'Invalid package name format (use lowercase, dots for hierarchy)';
        }
        return undefined;
      },
    })) as string;
  }

  if (options.mise === undefined) {
    options.mise = await confirm({
      message: 'Use mise for toolchain management?',
      initialValue: true,
    });
  }

  if (!options.ci) {
    options.ci = (await select({
      message: 'Include CI workflow?',
      options: [
        { value: 'github', label: 'GitHub Actions' },
        { value: 'none', label: 'None' },
      ],
      initialValue: 'github',
    })) as 'github' | 'none';
  }

  if (options.git === undefined) {
    options.git = await confirm({
      message: 'Initialize git repository?',
      initialValue: true,
    });
  }

  if (!options.license) {
    options.license = (await select({
      message: 'License:',
      options: [
        { value: 'mit', label: 'MIT' },
        { value: 'none', label: 'None' },
      ],
      initialValue: 'mit',
    })) as 'mit' | 'none';
  }

  if (options.license === 'mit' && !options.author) {
    options.author = (await text({
      message: 'Author name (for license):',
      placeholder: 'Your Name',
    })) as string;
  }

  // Set defaults for versions if not provided
  options.gradle = options.gradle || defaults.gradle;
  options.kotlin = options.kotlin || defaults.kotlin;
  options.java = options.java || defaults.java;
  options.viaduct = options.viaduct || defaults.viaduct;

  return options;
}
