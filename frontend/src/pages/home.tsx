import { Link } from 'react-router';
import Carousel, { type HeroSlide } from '@/components/ui/carousel';

const HERO_SLIDES: HeroSlide[] = [
  {
    id: 'slide-synchronized-crew',
    imageSrc: '/images/hero-1.webp',
    imageAlt: 'Synchronized boat racing crew paddling in unison through churning spray',
    imageClassName: 'object-center',
    badge: 'Synchronized Crew Power',
    title: 'Every Stroke Counts When the Fleet Surges',
    subtitle:
      'Follow live stage heats, semifinals, and finals as crews push at peak tempo from start signal to finish line.',
    primaryCtaLabel: 'Explore Stages',
    primaryCtaHref: '/stages',
    secondaryCtaLabel: 'Live Schedule',
    secondaryCtaHref: '/stages',
  },
  {
    id: 'slide-offshore-helm',
    imageSrc: '/images/hero-2.webp',
    imageAlt: 'Offshore sailor in yellow foul-weather gear braced on deck watching the rig and course',
    imageClassName: 'object-center',
    badge: 'Offshore Helm & Course Control',
    title: 'Precision Seamanship Across Every Port Leg',
    subtitle:
      'Track departure and arrival ports, timezone-synced stage start windows, and leg-by-leg route progression.',
    primaryCtaLabel: 'Browse Ports',
    primaryCtaHref: '/ports',
    secondaryCtaLabel: 'View Stages',
    secondaryCtaHref: '/stages',
  },
  {
    id: 'slide-championship-podium',
    imageSrc: '/images/hero-3.webp',
    imageAlt: 'Winning boat race team celebrating on the podium with their silver trophy cup',
    imageClassName: 'object-[center_25%]',
    badge: 'Official Championship Standings',
    title: 'Earn Every Point, Claim the Cup',
    subtitle:
      'Monitor cumulative fleet rankings, stage placements, and podium contenders across the full regatta circuit.',
    primaryCtaLabel: 'View Standings',
    primaryCtaHref: '/standings',
    secondaryCtaLabel: 'All Stages',
    secondaryCtaHref: '/stages',
  },
];

const COASTAL_FEATURES = [
  {
    title: 'Stage Scheduling',
    detail: 'Timezone-synced heats, semifinals, and finals with conflict-free timestamps.',
  },
  {
    title: 'Harbor & Port Legs',
    detail: 'Verified departure and arrival ports mapped across every coastal leg.',
  },
  {
    title: 'Live Fleet Rankings',
    detail: 'Real-time crew standings and stage points from the first whistle to the cup.',
  },
];

export default function Home() {
  return (
    <div className="flex w-full flex-1 flex-col lg:min-h-0 lg:flex-row">
      {/* Left 70%: Hero Carousel */}
      <div className="h-[58vh] min-h-[360px] w-full sm:h-[62vh] lg:h-full lg:w-[70%]">
        <Carousel slides={HERO_SLIDES} />
      </div>

      {/* Right 30%: Coastal & Regatta App Description Panel */}
      <aside
        aria-labelledby="app-description-heading"
        className="flex w-full flex-col justify-between border-t border-cyan-900/10 bg-gradient-to-b from-[#e6f5f7] via-[#eef7f8] to-[#dff1f3] p-6 sm:p-8 lg:h-full lg:w-[30%] lg:overflow-y-auto lg:border-t-0 lg:border-l lg:border-cyan-900/12 lg:p-7"
      >
        <div className="space-y-4">
          <div className="inline-flex items-center gap-2 rounded-full border border-cyan-700/20 bg-cyan-500/12 px-3 py-1 text-[11px] font-semibold tracking-wider text-cyan-800 uppercase">
            <span className="h-1.5 w-1.5 rounded-full bg-teal-600" />
            Coastal Race Control
          </div>

          <h2
            id="app-description-heading"
            className="font-display text-2xl leading-snug font-semibold tracking-tight text-cyan-950 xl:text-[1.7rem]"
          >
            Sunlit Horizons, Exact Regatta Timing
          </h2>

          <p className="text-sm leading-relaxed text-slate-700">
            HelmRank brings the clarity of open coastal waters to boat race operations—uniting
            stage schedules, port-to-port courses, and live fleet standings in one breezy interface.
          </p>

          <ul className="space-y-2.5 pt-1">
            {COASTAL_FEATURES.map((item) => (
              <li
                key={item.title}
                className="rounded-xl border border-cyan-900/10 bg-[#f6fbfb]/90 p-3.5 shadow-2xs"
              >
                <p className="font-display text-sm font-semibold text-cyan-950">
                  {item.title}
                </p>
                <p className="mt-0.5 text-xs leading-relaxed text-slate-600">
                  {item.detail}
                </p>
              </li>
            ))}
          </ul>
        </div>
      </aside>
    </div>
  );
}