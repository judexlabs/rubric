export interface InstallCommands {
  readonly pnpm: string;
  readonly npm: string;
  readonly bun: string;
}

export interface DependencyInstallCommands {
  readonly pnpm: string;
  readonly npm: string;
  readonly bun: string;
}

export function getInstallCommands(installUrl: string): InstallCommands {
  return {
    pnpm: `pnpm dlx shadcn@latest add ${installUrl}`,
    npm: `npx shadcn@latest add ${installUrl}`,
    bun: `bunx shadcn@latest add ${installUrl}`,
  };
}

export function getDependencyInstallCommands(
  dependencies: readonly string[],
): DependencyInstallCommands | null {
  if (dependencies.length === 0) {
    return null;
  }
  const joined = dependencies.join(' ');
  return {
    pnpm: `pnpm add ${joined}`,
    npm: `npm install ${joined}`,
    bun: `bun add ${joined}`,
  };
}
