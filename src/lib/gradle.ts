import { execa } from 'execa';
import { log } from '@clack/prompts';
import { tryRun } from './utils.js';

export async function installGradleWrapper(
  targetDir: string,
  gradleVersion: string
): Promise<boolean> {
  // Try to use system gradle first
  const result = await tryRun(
    () =>
      execa('gradle', ['wrapper', `--gradle-version=${gradleVersion}`], {
        cwd: targetDir,
        stdio: 'pipe',
      }),
    { soft: true }
  );

  if (!result.ok) {
    log.warn(
      'Could not generate Gradle wrapper automatically. This usually means gradle is not installed.'
    );
    printGradleWrapperHelp(gradleVersion);
    return false;
  }

  return true;
}

export function printGradleWrapperHelp(gradleVersion: string): void {
  log.info('To generate the Gradle wrapper, you have two options:');
  log.info('');
  log.info('Option 1: Install Gradle via mise and generate wrapper:');
  log.info(`  mise local gradle@${gradleVersion}`);
  log.info('  mise trust');
  log.info('  mise install');
  log.info(`  gradle wrapper --gradle-version=${gradleVersion}`);
  log.info('');
  log.info('Option 2: Use the Foojay Toolchains plugin (automatic):');
  log.info('  The generated build.gradle.kts is already configured to use it.');
  log.info('  Just run: ./gradlew build (wrapper will bootstrap automatically)');
}
