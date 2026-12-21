import { Dialog } from "@headlessui/react";
import {
  CheckIcon,
  DocumentDuplicateIcon,
  XMarkIcon,
} from "@heroicons/react/24/outline";
import { useEffect, useState } from "react";
import FilmEdges from "src/components/FilmEdges";
import PhotoStrip from "src/components/PhotoStrip";
import { Lora } from "next/font/google";
import Image from "next/image";
import Head from "next/head";

const lora = Lora({
  subsets: ["latin"],
  style: ["normal", "italic"],
  display: "swap",
});

const companies = {
  "Puente OS": ["www.getpuente.com", "puente.svg"],
  Platanus: ["platan.us", "platanus.png"],
  Skip: ["getskip.ai", "skip.png"],
  MACH: ["www.machbank.cl", "mach.png"],
  "Indies.la": ["indies.la", "indies.svg"],
  "Velum Labs": ["www.velum-labs.com", "velum.svg"],
} as const;

function CompanyLink({ name }: { name: keyof typeof companies }) {
  const [destination, icon] = companies[name];
  return (
    <a
      className="whitespace-nowrap"
      href={`https://${destination}/?ref=vicentematus.cl`}
    >
      <Image
        src={`/img/logos/${icon}`}
        alt=""
        width={22}
        height={22}
        className="mr-[0.25em] inline-block w-[1em] rounded-[0.18em] align-[-0.12em]"
      />
      {name}
    </a>
  );
}

const email = "vicentematusortiz@gmail.com";

function CopyEmail() {
  const [status, setStatus] = useState<"idle" | "copied" | "error">("idle");

  useEffect(() => {
    if (status !== "copied") return;
    const timer = window.setTimeout(() => setStatus("idle"), 2000);
    return () => window.clearTimeout(timer);
  }, [status]);

  async function copy() {
    try {
      await navigator.clipboard.writeText(email);
      setStatus("copied");
    } catch {
      setStatus("error");
    }
  }

  return (
    <>
      <button
        type="button"
        aria-label={`Copy email address: ${email}`}
        className="group flex min-h-[44px] w-full items-center justify-between gap-1 text-sm text-[#D9D4D1] hover:text-white min-[360px]:text-base min-[400px]:gap-2 sm:text-lg"
        onClick={copy}
      >
        <Image
          src="/img/windows-email.png"
          alt=""
          width={24}
          height={24}
          unoptimized
          className="w-5 shrink-0 sm:w-6"
        />
        <span className="mr-auto select-all">
          {status === "copied" ? "copied to clipboard!" : email}
        </span>
        {status === "copied" ? (
          <CheckIcon className="h-5 w-5 shrink-0" />
        ) : (
          <DocumentDuplicateIcon className="h-5 w-5 shrink-0 group-hover:opacity-100 group-focus-visible:opacity-100 [@media(hover:hover)]:opacity-0" />
        )}
      </button>
      <span
        role="status"
        className={status === "error" ? "text-sm" : "sr-only"}
      >
        {status === "copied" && "copied to clipboard!"}
        {status === "error" &&
          "Copy failed. Select the address and copy it manually."}
      </span>
    </>
  );
}

function ContactDialog() {
  const [open, setOpen] = useState(false);

  return (
    <>
      <button
        type="button"
        aria-haspopup="dialog"
        className="mb-2 block text-[#FFF8EF] underline hover:decoration-2 sm:mb-0 sm:inline"
        onClick={() => setOpen(true)}
      >
        Let’s talk
      </button>
      <Dialog
        open={open}
        onClose={setOpen}
        className={`${lora.className} fixed inset-0 z-50`}
      >
        <div className="fixed inset-0 bg-black/60" aria-hidden="true" />
        <div className="fixed inset-0 flex items-center justify-center overflow-y-auto p-4">
          <Dialog.Panel className="w-full max-w-sm rounded-xl border border-white/15 bg-[#1e1d20] p-3 text-[#FFF8EF] shadow-xl min-[400px]:p-5 sm:p-6">
            <div className="mb-3 flex items-center justify-between">
              <Dialog.Title className="text-2xl font-bold tracking-tight">
                Let’s talk
              </Dialog.Title>
              <button
                type="button"
                aria-label="Close"
                onClick={() => setOpen(false)}
                className="-mr-2 rounded-full p-2 hover:bg-white/10"
              >
                <XMarkIcon className="h-5 w-5" />
              </button>
            </div>
            <CopyEmail />
          </Dialog.Panel>
        </div>
      </Dialog>
    </>
  );
}

export default function Home() {
  const [frame, setFrame] = useState(0);
  return (
    <>
      <Head>
        <title>Vicente Matus - Founding Engineer</title>
        <meta
          name="description"
          content="Vicente is a technologist who loves analog photography and hip hop culture."
        />
        <link rel="icon" href="/img/favicon.ico" />
      </Head>

      <main
        lang="en"
        className={`${lora.className} relative flex min-h-screen flex-col justify-center bg-[#151416] px-[max(40px,9vw)] py-16 text-lg leading-relaxed text-[#D9D4D1] antialiased sm:px-16 sm:text-[21px] sm:leading-[33px] lg:px-[110px] [&_a:hover]:decoration-2 [&_a]:text-[#FFF8EF] [&_a]:underline [&_a]:decoration-1`}
      >
        <FilmEdges frame={frame} />
        <div className="mx-auto flex w-full max-w-[660px] flex-col gap-6">
          <h1 className="text-[clamp(1.25rem,6.9vw,3rem)] font-bold leading-tight tracking-[-0.04em] text-[#FFF8EF]">
            Hi, I’m{" "}
            <Image
              src="/img/me-in-35mm.png"
              alt=""
              width={70}
              height={70}
              priority
              className="inline-block w-[1.083em] rounded-full align-[-0.19em]"
            />{" "}
            <em>Vicente Matus</em>
          </h1>
          <p>
            I’m a founding engineer at <CompanyLink name="Puente OS" /> (backed
            by <CompanyLink name="Platanus" />
            ).
          </p>
          <p>
            Previously, I built <CompanyLink name="Skip" /> from zero to one,
            worked at <CompanyLink name="MACH" />, Chile’s first neobank, and
            started my career as a trainee at <CompanyLink name="Platanus" />.
          </p>
          <p>
            I hosted{" "}
            <a href="https://hackinfrafuturo.cl/recap?ref=vicentematus.cl">
              Chile’s largest hackathon
            </a>{" "}
            with <CompanyLink name="Indies.la" /> and{" "}
            <CompanyLink name="Velum Labs" />{" "}
            <span className="whitespace-nowrap">
              (backed by{" "}
              <a href="https://www.ycombinator.com/companies/velum-labs/?ref=vicentematus.cl">
                <Image
                  src="/img/logos/yc.png"
                  alt="Y Combinator"
                  width={22}
                  height={22}
                  className="mx-[0.1em] inline-block w-[0.9em] rounded-[0.15em] align-[-0.1em]"
                />
              </a>
              ).
            </span>{" "}
            I’ve also hosted a few other events, like{" "}
            <a href="https://2026.hack.indies.la/?ref=vicentematus.cl">
              this one
            </a>{" "}
            and{" "}
            <a href="https://www.linkedin.com/feed/update/urn:li:activity:7416902475401641984/?ref=vicentematus.cl">
              this
            </a>
            .
          </p>
          <PhotoStrip onFrameChange={setFrame} />
          <footer className="mt-2 text-sm min-[360px]:text-base sm:text-lg">
            <ContactDialog />
            <span className="hidden sm:inline"> · </span>
            <a href="https://github.com/vicentematus?ref=vicentematus.cl">
              GitHub
            </a>{" "}
            ·{" "}
            <a href="https://linkedin.com/in/vicentematus?ref=vicentematus.cl">
              LinkedIn
            </a>{" "}
            · <a href="https://x.com/vicentematuss">X</a> ·{" "}
            <a
              href="https://notas.vicentematus.cl/?ref=vicentematus.cl"
              hrefLang="es"
              rel="blog"
            >
              Blog (in Spanish)
            </a>
          </footer>
        </div>
      </main>
    </>
  );
}
