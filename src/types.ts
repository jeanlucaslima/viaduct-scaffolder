export interface ScaffoldOptions {
  dir: string;
  template: 'cli-basic' | 'server-ktor' | 'aws-lambda' | 'gcp-cloudrun';
  packageName: string;
  gradle: string;
  kotlin: string;
  java: string;
  viaduct: string;
  mise: boolean;
  ci: 'github' | 'none';
  git: boolean;
  license: 'mit' | 'none';
  author: string;
  verify: boolean;
  yes: boolean;
  pm?: 'npm' | 'pnpm' | 'yarn' | 'bun';
  telemetry: boolean;
}

export interface TemplateVariables {
  projectName: string;
  packageName: string;
  pkgPath: string;
  versions: {
    gradle: string;
    kotlin: string;
    java: string;
    viaduct: string;
  };
  useMise: boolean;
  license: string;
  author: string;
  year: string;
}

export interface VersionMatrix {
  gradle: string;
  kotlin: string;
  viaduct: string;
  status: 'supported' | 'warn';
  note?: string;
}

export type PackageManager = 'npm' | 'pnpm' | 'yarn' | 'bun';
