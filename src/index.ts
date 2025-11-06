import { Command } from 'commander';
import { intro, outro, log, note } from '@clack/prompts';
import { execa } from 'execa';
import * as path from 'path';
import type { ScaffoldOptions } from './types.js';
import { detectPackageManager, ensureEmptyDir, getProjectName, withSpinner } from './lib/utils.js';
import { promptForOptions } from './lib/prompts.js';
import { validateAndAdjustVersions, getDefaultVersions } from './lib/versions.js';
import { copyTemplateDir, renderDir, createTemplateVariables } from './lib/template.js';
import { writeMiseToml, autoSetupMise } from './lib/mise.js';
import { installGradleWrapper, hasGradleWrapper } from './lib/gradle.js';

const program = new Command();

program
  .name('create-viaduct')
  .description('Scaffold a production-ready Viaduct starter project')
  .version('0.1.0')
  .argument('[directory]', 'Target directory for the project')
  .option('--template <name>', 'Template to use')
  .option('--package <name>', 'Package name')
  .option('--gradle <version>', 'Gradle version')
  .option('--kotlin <version>', 'Kotlin version')
  .option('--java <version>', 'Java version')
  .option('--viaduct <version>', 'Viaduct version')
  .option('--mise', 'Use mise for toolchain management')
  .option('--no-mise', 'Do not use mise for toolchain management')
  .option('--ci <type>', 'CI workflow type (github|none)')
  .option('--git', 'Initialize git repository')
  .option('--no-git', 'Do not initialize git repository')
  .option('--license <type>', 'License type (mit|none)')
  .option('--author <name>', 'Author name for license')
  .option('--verify', 'Run gradlew build and example query')
  .option('--yes', 'Skip prompts and use defaults')
  .option('--pm <manager>', 'Package manager override (npm|pnpm|yarn|bun)')
  .option('--telemetry', 'Enable telemetry (not implemented)')
  .action(async (directory, options) => {
    try {
      await main(directory, options);
    } catch (error) {
      if (error instanceof Error) {
        log.error(error.message);
        console.error(error.stack);
        process.exit(1);
      }
      throw error;
    }
  });

async function main(directory: string | undefined, cliOptions: any): Promise<void> {
  intro('Create Viaduct');

  const pm = detectPackageManager(cliOptions.pm);
  const defaults = getDefaultVersions();

  // Determine target directory
  let targetDir: string;
  if (directory) {
    targetDir = path.resolve(process.cwd(), directory);
  } else if (cliOptions.yes) {
    log.error('Directory argument is required when using --yes flag');
    process.exit(1);
  } else {
    const { text } = await import('@clack/prompts');
    const dirInput = await text({
      message: 'Project directory:',
      placeholder: 'my-viaduct-app',
      validate: (value) => {
        if (!value) return 'Directory is required';
        return undefined;
      },
    });
    targetDir = path.resolve(process.cwd(), dirInput as string);
  }

  const projectName = getProjectName(targetDir);

  // Build initial options from CLI flags
  const initialOptions: Partial<ScaffoldOptions> = {
    dir: targetDir,
    template: cliOptions.template as ScaffoldOptions['template'],
    packageName: cliOptions.package,
    gradle: cliOptions.gradle || defaults.gradle,
    kotlin: cliOptions.kotlin || defaults.kotlin,
    java: cliOptions.java || defaults.java,
    viaduct: cliOptions.viaduct || defaults.viaduct,
    mise: cliOptions.mise !== undefined ? cliOptions.mise : true,
    ci: cliOptions.ci as 'github' | 'none',
    git: cliOptions.git !== undefined ? cliOptions.git : true,
    license: cliOptions.license as 'mit' | 'none',
    author: cliOptions.author || '',
    verify: cliOptions.verify || false,
    yes: cliOptions.yes || false,
    pm,
    telemetry: cliOptions.telemetry || false,
  };

  // Prompt for missing options if not in --yes mode
  let finalOptions: ScaffoldOptions;
  if (cliOptions.yes) {
    // When using --yes, ensure all required fields have defaults
    finalOptions = {
      ...initialOptions,
      template: initialOptions.template || 'cli-basic',
      packageName: initialOptions.packageName || 'com.example.viadapp',
      ci: initialOptions.ci || 'github',
      license: initialOptions.license || 'mit',
      mise: initialOptions.mise !== undefined ? initialOptions.mise : true,
      git: initialOptions.git !== undefined ? initialOptions.git : true,
    } as ScaffoldOptions;
  } else {
    const prompted = await promptForOptions(initialOptions);
    finalOptions = { ...initialOptions, ...prompted } as ScaffoldOptions;
  }

  // Validate and adjust version matrix
  validateAndAdjustVersions(finalOptions);

  // Ensure directory is empty
  await withSpinner('Preparing directory', () =>
    ensureEmptyDir(finalOptions.dir, { force: finalOptions.yes })
  );

  // Copy template
  await withSpinner('Copying template files', () =>
    copyTemplateDir(finalOptions.template, finalOptions.dir)
  );

  // Render template variables
  const variables = createTemplateVariables(
    projectName,
    finalOptions.packageName,
    {
      gradle: finalOptions.gradle,
      kotlin: finalOptions.kotlin,
      java: finalOptions.java,
      viaduct: finalOptions.viaduct,
    },
    finalOptions.mise,
    finalOptions.license,
    finalOptions.author
  );

  await withSpinner('Rendering templates', () => renderDir(finalOptions.dir, variables));

  // Set up tooling (mise + gradle wrapper)
  let wrapperInstalled = false;
  await withSpinner('Installing toolchains & wrapper', async () => {
    // Write mise.toml if requested
    if (finalOptions.mise) {
      await writeMiseToml(finalOptions.dir, {
        java: finalOptions.java,
        gradle: finalOptions.gradle,
      });

      // Auto-setup mise when using --yes or --verify
      if (finalOptions.yes || finalOptions.verify) {
        await autoSetupMise(finalOptions.dir);
      }
    }

    // Try to install Gradle wrapper
    wrapperInstalled = await installGradleWrapper(finalOptions.dir, finalOptions.gradle);
  });

  // Initialize git if requested
  if (finalOptions.git) {
    await withSpinner('Initializing git repository', async () => {
      await execa('git', ['init'], { cwd: finalOptions.dir });
      await execa('git', ['add', '.'], { cwd: finalOptions.dir });
      await execa(
        'git',
        ['commit', '-m', 'chore: scaffold with create-viaduct'],
        { cwd: finalOptions.dir }
      );
    });
  }

  // Verify if requested
  if (finalOptions.verify) {
    const hasWrapper = await hasGradleWrapper(finalOptions.dir);

    if (hasWrapper) {
      await withSpinner('Running verification build', async () => {
        await execa('./gradlew', ['clean', 'build'], {
          cwd: finalOptions.dir,
          stdio: 'inherit',
        });
      });

      log.info('Running example query...');
      await execa(
        './gradlew',
        ['-q', 'run', '--args', "{ greeting author }"],
        {
          cwd: finalOptions.dir,
          stdio: 'inherit',
        }
      );
    } else {
      log.warn('Cannot verify: Gradle wrapper not found.');
      log.info('You can still build the project using Foojay Toolchains:');
      log.info('  cd ' + path.basename(finalOptions.dir));
      log.info('  ./gradlew clean build');
    }
  }

  // Print next steps
  const nextSteps = buildNextStepsMessage(finalOptions, wrapperInstalled);
  note(nextSteps, 'Next steps');

  outro('Done! Happy coding with Viaduct!');
}

function buildNextStepsMessage(
  options: ScaffoldOptions,
  wrapperInstalled: boolean
): string {
  const steps: string[] = [];

  steps.push(`cd ${path.basename(options.dir)}`);

  if (options.mise && !wrapperInstalled) {
    steps.push('');
    steps.push('# Install toolchains and generate wrapper via mise:');
    steps.push('mise trust');
    steps.push('mise install');
    steps.push(`gradle wrapper --gradle-version=${options.gradle}`);
  }

  steps.push('');
  steps.push('# Build and run your app:');
  steps.push('./gradlew clean build');
  steps.push("./gradlew -q run --args=\"'{ greeting author }'\"");

  if (options.ci === 'github') {
    steps.push('');
    steps.push('# Push to GitHub to trigger CI:');
    steps.push('git remote add origin <your-repo-url>');
    steps.push('git push -u origin main');
  }

  return steps.join('\n');
}

program.parse();
