import Section from '@/Shared/Seaction/Section';
import { SwappingText } from '@animate-ui/react/primitives/texts/swapping';
import InstallCommand from '../components/InstallCommand';

const HERO_SWAP_TEXTS = [
  'PNPM Workspaces',
  'Full-Stack',
  'Zero-Config',
  'TypeScript',
];

const Herosection = () => {
  return (
    <Section>
      <div className="min-h-[500px] flex flex-col justify-center py-10">
        <div className="text-2xl md:text-5xl lg:text-6xl lg:leading-18">
          <h1 className="text-white">The Fastest Way to Start a</h1>
          <h2 className="text-white">
            <SwappingText
              text={HERO_SWAP_TEXTS}
              duration={2400}
              delay={500}
              direction="up"
              stagger={0.04}
              className="text-orange-500 mr-2 md:mr-4 font-semibold"
            />
            Monorepo
          </h2>
        </div>

        {/* CLI Download Btn */}
        <InstallCommand className="mt-10" />
      </div>
    </Section>
  );
};

export default Herosection;
