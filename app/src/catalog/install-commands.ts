export interface InstallCommands {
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
