import { select } from '@clack/prompts';
import handleCancel from '../../../utils/isCancel.js';
import { runShadcnSetup } from './shadcn.js';
import { setupNextjs } from './nextjs.js';
import { setupReact } from './react.js';
import type { WebFramework } from '../../../types/options.js';

export async function addWeb(
  projectPath: string,
  nonInteractive?: {
    framework: WebFramework;
    tailwind: boolean;
    shadcn: boolean;
    shadcnPreset?: string;
  },
) {
  let framework: WebFramework;
  if (nonInteractive) {
    framework = nonInteractive.framework;
  } else {
    const picked = await select({
      message:
        'Which frontend website setup would you like to include in apps/web?',
      options: [
        {
          value: 'nextjs',
          label: 'Next.js',
          hint: 'App Router',
        },
        {
          value: 'react',
          label: 'React (Vite)',
          hint: 'Vite',
        },
        {
          value: 'skip',
          label: 'None',
          hint: 'Skip',
        },
      ],
      initialValue: 'nextjs',
    });

    handleCancel(picked);
    framework = picked as WebFramework;
  }

  if (framework === 'nextjs') {
    await setupNextjs(projectPath, true, Boolean(nonInteractive));
    await runShadcnSetup(projectPath, true, {
      nonInteractive: Boolean(nonInteractive),
      enabled: nonInteractive?.shadcn,
      presetCode: nonInteractive?.shadcnPreset,
    });
  } else if (framework === 'react') {
    await setupReact(projectPath, true, nonInteractive);
  }

  return framework;
}

export { setupNextjs } from './nextjs.js';
export { setupReact } from './react.js';
export { runShadcnSetup, setupShadcn, promptShadcn } from './shadcn.js';
