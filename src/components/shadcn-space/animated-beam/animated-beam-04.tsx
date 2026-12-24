import type { SVGProps } from "react";
import { AppWindow } from "lucide-react";
import { cn } from "@/lib/utils";
import "@/components/shadcn-space/animated-beam/animated-beam-04.css";

const GithubIcon = (props: SVGProps<SVGSVGElement>) => (
  <svg viewBox="0 0 16 16" fill="currentColor" {...props}>
    <path d="M8 0.000502537C3.5805 0.000502537 0 3.584 0 8.0005C0 11.537 2.292 14.5345 5.4685 15.592C5.87 15.6675 6.015 15.42 6.015 15.206C6.015 15.016 6.0105 14.5135 6.0075 13.8465C3.781 14.3285 3.312 12.771 3.312 12.771C2.9475 11.849 2.4215 11.6015 2.4215 11.6015C1.6975 11.107 2.479 11.1175 2.479 11.1175C3.281 11.172 3.703 11.94 3.703 11.94C4.4165 13.164 5.575 12.81 6.0335 12.604C6.1035 12.0885 6.312 11.734 6.539 11.5365C4.763 11.336 2.8955 10.6485 2.8955 7.583C2.8955 6.7075 3.2055 5.9945 3.718 5.4345C3.6295 5.234 3.3585 4.419 3.7885 3.317C3.7885 3.317 4.458 3.1035 5.9885 4.1375C6.64041 3.95998 7.31285 3.86903 7.9885 3.867C8.6685 3.8715 9.348 3.9605 9.9885 4.1375C11.51 3.1035 12.179 3.317 12.179 3.317C12.6085 4.419 12.3375 5.2335 12.2595 5.4345C12.767 5.9945 13.077 6.708 13.077 7.583C13.077 10.6555 11.207 11.333 9.429 11.5285C9.707 11.768 9.9675 12.2605 9.9675 13.008C9.9675 14.078 9.9575 14.94 9.9575 15.2005C9.9575 15.4085 10.0975 15.6585 10.5095 15.578C13.7095 14.5315 15.999 11.5315 15.999 8C15.999 3.5835 12.4185 2.54313e-06 7.999 2.54313e-06L8 0.000502537Z" />
  </svg>
);

// GitLab and WordPress marks from Simple Icons (CC0), simpleicons.org
const GitlabIcon = (props: SVGProps<SVGSVGElement>) => (
  <svg viewBox="0 0 24 24" fill="#FC6D26" {...props}>
    <path d="m23.6004 9.5927-.0337-.0862L20.3.9814a.851.851 0 0 0-.3362-.405.8748.8748 0 0 0-.9997.0539.8748.8748 0 0 0-.29.4399l-2.2055 6.748H7.5375l-2.2057-6.748a.8573.8573 0 0 0-.29-.4412.8748.8748 0 0 0-.9997-.0537.8585.8585 0 0 0-.3362.4049L.4332 9.5015l-.0325.0862a6.0657 6.0657 0 0 0 2.0119 7.0105l.0113.0087.03.0213 4.976 3.7264 2.462 1.8633 1.4995 1.1321a1.0085 1.0085 0 0 0 1.2197 0l1.4995-1.1321 2.4619-1.8633 5.006-3.7489.0125-.01a6.0682 6.0682 0 0 0 2.0094-7.003z" />
  </svg>
);

const WordpressIcon = (props: SVGProps<SVGSVGElement>) => (
  <svg viewBox="0 0 24 24" fill="currentColor" {...props}>
    <path d="M21.469 6.825c.84 1.537 1.318 3.3 1.318 5.175 0 3.979-2.156 7.456-5.363 9.325l3.295-9.527c.615-1.54.82-2.771.82-3.864 0-.405-.026-.78-.07-1.11m-7.981.105c.647-.03 1.232-.105 1.232-.105.582-.075.514-.93-.067-.899 0 0-1.755.135-2.88.135-1.064 0-2.85-.15-2.85-.15-.585-.03-.661.855-.075.885 0 0 .54.061 1.125.09l1.68 4.605-2.37 7.08L5.354 6.9c.649-.03 1.234-.1 1.234-.1.585-.075.516-.93-.065-.896 0 0-1.746.138-2.874.138-.2 0-.438-.008-.69-.015C4.911 3.15 8.235 1.215 12 1.215c2.809 0 5.365 1.072 7.286 2.833-.046-.003-.091-.009-.141-.009-1.06 0-1.812.923-1.812 1.914 0 .89.513 1.643 1.06 2.531.411.72.89 1.643.89 2.977 0 .915-.354 1.994-.821 3.479l-1.075 3.585-3.9-11.61.001.014zM12 22.784c-1.059 0-2.081-.153-3.048-.437l3.237-9.406 3.315 9.087c.024.053.05.101.078.149-1.12.393-2.325.609-3.582.609M1.211 12c0-1.564.336-3.05.935-4.39L7.29 21.709C3.694 19.96 1.212 16.271 1.211 12M12 0C5.385 0 0 5.385 0 12s5.385 12 12 12 12-5.385 12-12S18.615 0 12 0" />
  </svg>
);

// EmDash mark from its docs favicon (MIT), github.com/emdash-cms/emdash
const EmdashIcon = (props: SVGProps<SVGSVGElement>) => (
  <svg viewBox="0 0 75 75" fill="none" {...props}>
    <rect x="3" y="3" width="69" height="69" rx="10.518" stroke="url(#animated-beam-04-emdash-border)" strokeWidth="6" />
    <rect x="18" y="34" width="39.3661" height="6.56101" fill="url(#animated-beam-04-emdash-dash)" />
    <defs>
      <linearGradient id="animated-beam-04-emdash-border" x1="-42.9996" y1="124" x2="92.4233" y2="-41.7456" gradientUnits="userSpaceOnUse">
        <stop stopColor="#0F006B" />
        <stop offset="0.0833" stopColor="#281A81" />
        <stop offset="0.1667" stopColor="#5D0C83" />
        <stop offset="0.25" stopColor="#911475" />
        <stop offset="0.3333" stopColor="#CE2F55" />
        <stop offset="0.4167" stopColor="#FF6633" />
        <stop offset="0.5" stopColor="#F6821F" />
        <stop offset="0.5833" stopColor="#FBAD41" />
        <stop offset="0.6667" stopColor="#FFCD89" />
        <stop offset="0.75" stopColor="#FFE9CB" />
        <stop offset="0.8333" stopColor="#FFF7EC" />
        <stop offset="0.9167" stopColor="#FFF8EE" />
        <stop offset="1" stopColor="white" />
      </linearGradient>
      <linearGradient id="animated-beam-04-emdash-dash" x1="91.4992" y1="27.4982" x2="28.1217" y2="54.1775" gradientUnits="userSpaceOnUse">
        <stop stopColor="white" />
        <stop offset="0.1293" stopColor="#FFF8EE" />
        <stop offset="0.6171" stopColor="#FBAD41" />
        <stop offset="0.848" stopColor="#F6821F" />
        <stop offset="1" stopColor="#FF6633" />
      </linearGradient>
    </defs>
  </svg>
);

const GmailIcon = (props: SVGProps<SVGSVGElement>) => (
  <svg viewBox="0 0 20.2143 15.2381" {...props}>
    <path
      d="M4.59481 15.1631V7.35376L2.1729 5.13808L0.00111898 3.90853V13.7849C0.00111898 14.5475 0.618933 15.1631 1.37926 15.1631H4.59481Z"
      fill="#4285F4"
    />
    <path
      d="M15.6195 15.1631H18.8351C19.5977 15.1631 20.2132 14.5452 20.2132 13.785V3.90862L17.7533 5.31692L15.6195 7.35377V15.1631Z"
      fill="#34A853"
    />
    <path
      d="M4.59479 7.35375L4.26524 4.30242L4.59479 1.38199L10.1072 5.51633L15.6196 1.38199L15.9882 4.14474L15.6196 7.35375L10.1072 11.4881L4.59479 7.35375Z"
      fill="#EA4335"
    />
    <path
      d="M15.6195 1.38199V7.35374L20.2132 3.90851V2.07102C20.2132 0.366798 18.2678 -0.60473 16.9058 0.417328L15.6195 1.38199Z"
      fill="#FBBC04"
    />
    <path
      d="M0.00131836 3.90854L2.11404 5.49314L4.59501 7.35377V1.38202L3.3087 0.417359C1.94437 -0.604778 0.00131836 0.366828 0.00131836 2.07097V3.90854Z"
      fill="#C5221F"
    />
  </svg>
);

const ClaudeIcon = (props: SVGProps<SVGSVGElement>) => (
  <svg viewBox="0 0 16 16" fill="#D97757" {...props}>
    <path d="M3.11946 10.6694L6.24859 8.91366L6.30121 8.76118L6.24859 8.67635H6.09611L5.57315 8.64413L3.78523 8.59581L2.23463 8.53138L0.732349 8.45084L0.354363 8.37031L0 7.90319L0.0365105 7.67017L0.354363 7.45648L0.809665 7.49621L1.81584 7.56494L3.32564 7.6691L4.42094 7.73353L6.04349 7.90212H6.30121L6.33772 7.79796L6.24967 7.73353L6.18094 7.6691L4.61852 6.61031L2.92725 5.49138L2.04134 4.84709L1.56242 4.52064L1.32081 4.2146L1.21664 3.54668L1.65154 3.06776L2.2357 3.10749L2.38497 3.14722L2.97664 3.60252L4.24054 4.58078L5.89101 5.79635L6.13262 5.99715L6.22926 5.92843L6.24107 5.88011L6.13262 5.69863L5.2349 4.07608L4.27705 2.42561L3.85074 1.74158L3.73799 1.33138C3.69826 1.16279 3.66926 1.02104 3.66926 0.848159L4.1643 0.175944L4.43812 0.0878906L5.09852 0.175944L5.37664 0.417555L5.78685 1.35608L6.45154 2.83366L7.48242 4.84279L7.78416 5.43876L7.94523 5.99071L8.00537 6.1593H8.10953V6.06266L8.19436 4.93084L8.35114 3.54131L8.50362 1.75339L8.55624 1.24977L8.80537 0.646279L9.3004 0.319837L9.68698 0.504535L10.0048 0.959836L9.96081 1.25406L9.77181 2.48252L9.40134 4.40682L9.15973 5.69541H9.3004L9.46148 5.53433L10.1133 4.66883L11.2086 3.2997L11.6918 2.75635L12.2556 2.15608L12.6175 1.87044H13.3015L13.8051 2.6189L13.5796 3.39205L12.8752 4.28547L12.291 5.04252L11.4534 6.17004L10.9305 7.07205L10.9788 7.144L11.1034 7.13219L12.9954 6.7295L14.0177 6.5448L15.2376 6.33541L15.7895 6.59312L15.8497 6.85514L15.6328 7.39098L14.3281 7.71313L12.7979 8.01917L10.5192 8.55823L10.4913 8.57863L10.5235 8.61836L11.5501 8.715L11.9893 8.73863H13.0642L15.0658 8.88789L15.5887 9.23366L15.9023 9.65675L15.8497 9.9789L15.0443 10.3891L13.9576 10.1314L11.4212 9.52789L10.5514 9.31098H10.4311V9.38292L11.156 10.0916L12.4843 11.2911L14.1477 12.8374L14.2325 13.2197L14.0188 13.5214L13.7933 13.4892L12.3318 12.3896L11.7681 11.8946L10.4913 10.8197H10.4064V10.9325L10.7007 11.3631L12.2545 13.6986L12.335 14.4149L12.2223 14.6479L11.8196 14.7886L11.3772 14.708L10.4677 13.4312L9.52913 11.9934L8.77208 10.7048L8.67973 10.7574L8.23302 15.5692L8.02362 15.8151L7.5404 15.9998L7.13772 15.6938L6.92403 15.1988L7.13772 14.2205L7.39544 12.9437L7.60483 11.929L7.79383 10.6683L7.90658 10.2495L7.89906 10.2216L7.80671 10.2334L6.85638 11.5381L5.41101 13.4914L4.26738 14.7155L3.99356 14.824L3.51893 14.5781L3.56295 14.1389L3.82819 13.748L5.41101 11.7346L6.36564 10.4868L6.98201 9.76628L6.97772 9.66212H6.94121L2.73718 12.3918L1.98873 12.4884L1.66658 12.1867L1.70631 11.6916L1.85879 11.5306L3.12268 10.6608L3.11839 10.6651L3.11946 10.6694Z" />
  </svg>
);

// Gemini and OpenAI marks from Simple Icons (CC0), simpleicons.org
const GeminiIcon = (props: SVGProps<SVGSVGElement>) => (
  <svg viewBox="0 0 24 24" {...props}>
    <defs>
      <linearGradient id="animated-beam-04-gemini" x1="0" y1="24" x2="24" y2="0" gradientUnits="userSpaceOnUse">
        <stop offset="0" stopColor="#4796E3" />
        <stop offset="0.6" stopColor="#9168C0" />
        <stop offset="1" stopColor="#D96570" />
      </linearGradient>
    </defs>
    <path
      fill="url(#animated-beam-04-gemini)"
      d="M11.04 19.32Q12 21.51 12 24q0-2.49.93-4.68.96-2.19 2.58-3.81t3.81-2.55Q21.51 12 24 12q-2.49 0-4.68-.93a12.3 12.3 0 0 1-3.81-2.58 12.3 12.3 0 0 1-2.58-3.81Q12 2.49 12 0q0 2.49-.96 4.68-.93 2.19-2.55 3.81a12.3 12.3 0 0 1-3.81 2.58Q2.49 12 0 12q2.49 0 4.68.96 2.19.93 3.81 2.55t2.55 3.81"
    />
  </svg>
);

const OpenaiIcon = (props: SVGProps<SVGSVGElement>) => (
  <svg viewBox="0 0 24 24" fill="currentColor" {...props}>
    <path d="M22.2819 9.8211a5.9847 5.9847 0 0 0-.5157-4.9108 6.0462 6.0462 0 0 0-6.5098-2.9A6.0651 6.0651 0 0 0 4.9807 4.1818a5.9847 5.9847 0 0 0-3.9977 2.9 6.0462 6.0462 0 0 0 .7427 7.0966 5.98 5.98 0 0 0 .511 4.9107 6.051 6.051 0 0 0 6.5146 2.9001A5.9847 5.9847 0 0 0 13.2599 24a6.0557 6.0557 0 0 0 5.7718-4.2058 5.9894 5.9894 0 0 0 3.9977-2.9001 6.0557 6.0557 0 0 0-.7475-7.0729zm-9.022 12.6081a4.4755 4.4755 0 0 1-2.8764-1.0408l.1419-.0804 4.7783-2.7582a.7948.7948 0 0 0 .3927-.6813v-6.7369l2.02 1.1686a.071.071 0 0 1 .038.052v5.5826a4.504 4.504 0 0 1-4.4945 4.4944zm-9.6607-4.1254a4.4708 4.4708 0 0 1-.5346-3.0137l.142.0852 4.783 2.7582a.7712.7712 0 0 0 .7806 0l5.8428-3.3685v2.3324a.0804.0804 0 0 1-.0332.0615L9.74 19.9502a4.4992 4.4992 0 0 1-6.1408-1.6464zM2.3408 7.8956a4.485 4.485 0 0 1 2.3655-1.9728V11.6a.7664.7664 0 0 0 .3879.6765l5.8144 3.3543-2.0201 1.1685a.0757.0757 0 0 1-.071 0l-4.8303-2.7865A4.504 4.504 0 0 1 2.3408 7.872zm16.5963 3.8558L13.1038 8.364 15.1192 7.2a.0757.0757 0 0 1 .071 0l4.8303 2.7913a4.4944 4.4944 0 0 1-.6765 8.1042v-5.6772a.79.79 0 0 0-.407-.667zm2.0107-3.0231l-.142-.0852-4.7735-2.7818a.7759.7759 0 0 0-.7854 0L9.409 9.2297V6.8974a.0662.0662 0 0 1 .0284-.0615l4.8303-2.7866a4.4992 4.4992 0 0 1 6.6802 4.66zM8.3065 12.863l-2.02-1.1638a.0804.0804 0 0 1-.038-.0567V6.0742a4.4992 4.4992 0 0 1 7.3757-3.4537l-.142.0805L8.704 5.459a.7948.7948 0 0 0-.3927.6813zm1.0976-2.3654l2.602-1.4998 2.6069 1.4998v2.9994l-2.5974 1.4997-2.6067-1.4997Z" />
  </svg>
);

// The hub takes turns: one model per 3s beam cycle, switching as the beams leave the sources.
// Add a model here and the timing follows.
const models = [
  { label: "Claude", icon: ClaudeIcon, iconClass: "size-8" },
  { label: "Gemini", icon: GeminiIcon, iconClass: "size-8" },
  { label: "GPT", icon: OpenaiIcon, iconClass: "size-7 text-foreground" },
];

// Each model is on screen for 1/n of the n x 3s loop: in quickly, held, out at the end of its turn
const turn = 100 / models.length;
const modelKeyframes = `@keyframes animated-beam-04-model {
  0% { opacity: 0; transform: scale(0.7); }
  ${(turn * 0.08).toFixed(2)}%, ${(turn * 0.88).toFixed(2)}% { opacity: 1; transform: scale(1); }
  ${turn.toFixed(2)}%, 100% { opacity: 0; transform: scale(0.7); }
}`;

// Paths are drawn in a 400 x 300 viewBox: sources at x 40, hub at (200, 150), app at x 330
const OUTPUT_PATH = "M200 150 H330";

const sources = [
  { label: "GitHub", icon: GithubIcon, y: 30, position: "top-1/10", iconClass: "size-5 text-foreground", beamClass: "stroke-sky-400" },
  { label: "Gmail", icon: GmailIcon, y: 90, position: "top-3/10", iconClass: "h-4 w-5", beamClass: "stroke-red-400" },
  { label: "GitLab", icon: GitlabIcon, y: 150, position: "top-1/2", iconClass: "size-5", beamClass: "stroke-orange-400" },
  { label: "WordPress", icon: WordpressIcon, y: 210, position: "top-7/10", iconClass: "size-5 text-foreground", beamClass: "stroke-blue-400" },
  { label: "EmDash", icon: EmdashIcon, y: 270, position: "top-9/10", iconClass: "size-5", beamClass: "stroke-amber-300" },
].map((source) => ({
  ...source,
  // Straight out of the tile, then an S-curve into the hub
  path:
    source.y === 150
      ? "M40 150 H200"
      : `M40 ${source.y} H80 C140 ${source.y} 140 150 200 150`,
}));

const AnimatedBeamFanIn = () => {
  return (
    <div className="relative mx-auto aspect-4/3 w-full max-w-lg">
      {/* Connection lines with travelling light pulses */}
      <svg
        aria-hidden="true"
        viewBox="0 0 400 300"
        fill="none"
        className="absolute inset-0 size-full"
      >
        {sources.map((source) => (
          <g key={source.label}>
            <path
              d={source.path}
              pathLength={100}
              strokeWidth={1.5}
              vectorEffect="non-scaling-stroke"
              className="stroke-border"
            />
            <path
              d={source.path}
              pathLength={100}
              strokeWidth={2}
              strokeLinecap="round"
              className={cn(
                "animated-beam-04-pulse animated-beam-04-source",
                source.beamClass
              )}
            />
          </g>
        ))}
        <path
          d={OUTPUT_PATH}
          pathLength={100}
          strokeWidth={1.5}
          vectorEffect="non-scaling-stroke"
          className="stroke-border"
        />
        <path
          d={OUTPUT_PATH}
          pathLength={100}
          strokeWidth={2}
          strokeLinecap="round"
          className="animated-beam-04-pulse animated-beam-04-output stroke-teal-400"
        />
      </svg>

      {/* Sources */}
      {sources.map((source) => {
        const Icon = source.icon;
        return (
          <div
            key={source.label}
            className={cn(
              "absolute left-1/10 flex size-11 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-xl border border-border bg-background",
              source.position
            )}
          >
            <Icon aria-hidden="true" className={source.iconClass} />
            <span className="sr-only">{source.label}</span>
          </div>
        );
      })}

      {/* Model hub */}
      <style>{modelKeyframes}</style>
      <div className="absolute top-1/2 left-1/2 flex size-16 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border border-border bg-background">
        <span
          aria-hidden="true"
          className="animated-beam-04-hub-ring absolute inset-0 rounded-full border border-foreground/20"
        />
        {models.map((model, i) => {
          const Icon = model.icon;
          return (
            <span
              key={model.label}
              className={cn(
                "animated-beam-04-model absolute inset-0 flex items-center justify-center",
                i === 0 && "animated-beam-04-model-first"
              )}
              style={{ animationDuration: `${models.length * 3}s`, animationDelay: `${i * 3}s` }}
            >
              <Icon aria-hidden="true" className={model.iconClass} />
            </span>
          );
        })}
        <span className="sr-only">{models.map((m) => m.label).join(", ")}</span>
      </div>
      <div
        aria-hidden="true"
        className="absolute top-1/2 left-1/2 mt-11 h-4 w-24 -translate-x-1/2 text-center text-xs text-muted-foreground"
      >
        {models.map((model, i) => (
          <span
            key={model.label}
            className={cn("animated-beam-04-model absolute inset-0", i === 0 && "animated-beam-04-model-first")}
            style={{ animationDuration: `${models.length * 3}s`, animationDelay: `${i * 3}s` }}
          >
            {model.label}
          </span>
        ))}
      </div>

      {/* Output */}
      <div className="absolute top-1/2 left-33/40 flex -translate-x-1/2 -translate-y-1/2 items-center gap-2.5 rounded-2xl border border-border bg-background p-2 pe-4">
        <span className="flex size-9 items-center justify-center rounded-xl bg-teal-400/15 text-teal-400">
          <AppWindow className="size-5" />
        </span>
        <span className="flex flex-col">
          <span className="text-sm font-semibold whitespace-nowrap text-foreground">
            Your App
          </span>
          <span className="text-xs whitespace-nowrap text-muted-foreground">
            Synced
          </span>
        </span>
      </div>
    </div>
  );
};

export default AnimatedBeamFanIn;
