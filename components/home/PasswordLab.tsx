"use client";

import { useMemo, useState } from "react";
import styles from "./InteractiveTools.module.css";

type ScenarioKey = "fast" | "slow" | "online";

interface ScenarioConfig {
  key: ScenarioKey;
  rate: number;
  name: string;
  buttonTitle: string;
  buttonSub: string;
  note: string;
}

const SCENARIOS: readonly ScenarioConfig[] = [
  {
    key: "fast",
    rate: 1.3e12,
    name: "Leaked database, fast hash",
    buttonTitle: "Leaked, fast hash",
    buttonSub: "MD5-class, 8 GPUs",
    note: "Assumes 8 high-end GPUs at about 164 billion MD5 guesses per second each, roughly 1.3 trillion per second together, based on a public hashcat benchmark.",
  },
  {
    key: "slow",
    rate: 1.0e6,
    name: "Leaked database, slow hash",
    buttonTitle: "Leaked, slow hash",
    buttonSub: "bcrypt-class, 8 GPUs",
    note: "Assumes a bcrypt-class hash that limits the same 8 GPUs to about one million guesses per second. This is a round planning figure, not a benchmark.",
  },
  {
    key: "online",
    rate: 10,
    name: "Online login attempts",
    buttonTitle: "Online login",
    buttonSub: "Rate limited",
    note: "Assumes the service allows about 10 guesses per second per attacker. Real services block much sooner, so this is generous to the attacker.",
  },
];

const COMMON_WORDS = new Set([
  "password",
  "passw0rd",
  "123456",
  "12345678",
  "123456789",
  "qwerty",
  "abc123",
  "iloveyou",
  "admin",
  "welcome",
  "letmein",
  "monkey",
  "dragon",
  "football",
  "naija",
  "lagos",
  "abuja",
  "nigeria",
  "chelsea",
  "arsenal",
  "manutd",
  "liverpool",
  "barcelona",
  "jesus",
  "blessed",
  "godisgood",
  "love",
  "princess",
  "sunshine",
  "master",
  "login",
  "pass",
  "summer",
  "winter",
  "harmattan",
  "jollof",
  "ronaldo",
  "messi",
  "killer",
  "shadow",
  "mustang",
  "superman",
  "michael",
  "daniel",
  "peter",
  "john",
  "ayo",
  "chidi",
  "tunde",
  "ibrahim",
]);

const LEET_MAP: Record<string, string> = {
  "0": "o",
  "1": "l",
  "3": "e",
  "4": "a",
  "5": "s",
  "7": "t",
  "@": "a",
  $: "s",
  "!": "i",
};

const LEVEL_LABELS = ["Weak", "Fair", "Good", "Strong"] as const;

type AnalysisFlag = "dict" | "repeat" | "seq" | "year";

interface CheckRow {
  id: string;
  tone: "ok" | "mid" | "no";
  symbol: string;
  text: string;
}

function getPoolSize(password: string): number {
  let size = 0;
  if (/[a-z]/.test(password)) size += 26;
  if (/[A-Z]/.test(password)) size += 26;
  if (/[0-9]/.test(password)) size += 10;
  if (/[^A-Za-z0-9]/.test(password)) size += 33;
  return size || 1;
}

function analysePassword(password: string): {
  guesses: number;
  flags: AnalysisFlag[];
} {
  const flags: AnalysisFlag[] = [];
  if (!password) {
    return { guesses: 1, flags };
  }

  const lower = password.toLowerCase();
  const base = lower.replace(/[0-9!@#$%^&*._\-]+$/, "");
  const decoded = base.replace(/[013457@$!]/g, (char) => LEET_MAP[char] || char);
  const tail = lower.length - base.length;
  const hit =
    COMMON_WORDS.has(lower) ||
    COMMON_WORDS.has(base) ||
    COMMON_WORDS.has(decoded);

  const rawGuesses = Math.pow(getPoolSize(password), password.length);
  let guesses = rawGuesses;

  if (hit) {
    guesses = Math.min(rawGuesses, 3000 * Math.pow(10, Math.min(tail, 6)) * 33);
    flags.push("dict");
  }

  if (/^(.)\1+$/.test(password)) {
    guesses = Math.min(guesses, 1e3);
    flags.push("repeat");
  }

  if (
    /(0123|1234|2345|3456|4567|5678|6789|abcd|bcde|qwer|asdf|zxcv)/i.test(
      password
    )
  ) {
    guesses = Math.min(guesses, Math.max(1e5, guesses / 1e6));
    flags.push("seq");
  }

  if (/(19|20)\d\d[^A-Za-z0-9]?$/.test(password)) {
    if (!flags.includes("dict")) {
      guesses = guesses / 1e4;
    }
    flags.push("year");
  }

  return { guesses: Math.max(guesses, 1), flags };
}

function formatDuration(seconds: number): string {
  if (seconds < 1) return "instantly";

  const units: ReadonlyArray<[string, number]> = [
    ["second", 1],
    ["minute", 60],
    ["hour", 3600],
    ["day", 86400],
    ["year", 31557600],
    ["thousand years", 3.15576e10],
    ["million years", 3.15576e13],
    ["billion years", 3.15576e16],
  ];

  let idx = 0;
  while (idx < units.length - 1 && seconds >= units[idx + 1][1]) {
    idx++;
  }

  const value = seconds / units[idx][1];
  if (idx === units.length - 1 && value > 999) {
    return "more than a trillion years";
  }

  const formatted =
    value < 10
      ? value.toFixed(1).replace(/\.0$/, "")
      : Math.round(value).toLocaleString("en-US");

  const plural = idx < 5 && formatted !== "1" ? "s" : "";
  return `${formatted} ${units[idx][0]}${plural}`;
}

function getLevel(seconds: number): 0 | 1 | 2 | 3 {
  if (seconds < 3600) return 0;
  if (seconds < 3.15576e7) return 1;
  if (seconds < 3.15576e9) return 2;
  return 3;
}

function PointArrow() {
  return (
    <svg
      className={styles.miniArrow}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M5 12h14M13 6l6 6-6 6" />
    </svg>
  );
}

export default function PasswordLab() {
  const [password, setPassword] = useState("Lagos2024!");
  const [scenarioKey, setScenarioKey] = useState<ScenarioKey>("fast");
  const [hidden, setHidden] = useState(false);

  const scenario =
    SCENARIOS.find((item) => item.key === scenarioKey) ?? SCENARIOS[0];

  const evaluation = useMemo(() => {
    const { guesses, flags } = analysePassword(password);
    const seconds = password ? guesses / 2 / scenario.rate : 0;
    const level = password ? getLevel(seconds) : 0;

    const checks: CheckRow[] = [];
    if (password) {
      if (password.length >= 12) {
        checks.push({
          id: "len",
          tone: "ok",
          symbol: "✓",
          text: `Length: ${password.length} characters. Twelve or more is a sound baseline.`,
        });
      } else {
        checks.push({
          id: "len",
          tone: password.length >= 8 ? "mid" : "no",
          symbol: password.length >= 8 ? "!" : "×",
          text: `Length: ${password.length} characters. Aim for 12 or more.`,
        });
      }

      if (flags.includes("dict")) {
        checks.push({
          id: "dict",
          tone: "no",
          symbol: "×",
          text: "Built on a common word or name with digits or symbols added. Attackers try these first.",
        });
      } else {
        checks.push({
          id: "dict",
          tone: "ok",
          symbol: "✓",
          text: "No common word pattern found in the built-in list.",
        });
      }

      if (flags.includes("year")) {
        checks.push({
          id: "year",
          tone: "no",
          symbol: "×",
          text: "Ends with a year. Years are among the first things guessed.",
        });
      }

      if (flags.includes("seq") || flags.includes("repeat")) {
        checks.push({
          id: "seq",
          tone: "no",
          symbol: "×",
          text: "Contains a keyboard run, a number sequence or repeated characters.",
        });
      }

      const mixesAll =
        /[a-z]/.test(password) &&
        /[A-Z]/.test(password) &&
        /[0-9]/.test(password) &&
        /[^A-Za-z0-9]/.test(password);

      checks.push(
        mixesAll
          ? {
              id: "mix",
              tone: "ok",
              symbol: "✓",
              text: "Mixes four character types. Length still matters more than variety.",
            }
          : {
              id: "mix",
              tone: "mid",
              symbol: "!",
              text: "Add length first. A passphrase of four unrelated words works well.",
            }
      );
    }

    return { seconds, level, checks };
  }, [password, scenario.rate]);

  const verdictLevelClass = [
    styles.lvl0,
    styles.lvl1,
    styles.lvl2,
    styles.lvl3,
  ][evaluation.level];

  const activeBarClass =
    evaluation.level < 1
      ? styles.meterBad
      : evaluation.level < 3
        ? styles.meterWarn
        : styles.meterGood;

  return (
    <section className={`c24-band ${styles.labBand}`} id="lab">
      <div className={`c24-wrap ${styles.split}`}>
        <div>
          <h2 className="c24-sec-title" data-c24-rv="">
            Password{" "}
            <mark className="c24-hl" data-c24-hl="">
              lab
            </mark>
          </h2>
          <p className="c24-sec-sub" data-c24-rv="">
            Most stolen passwords are not guessed one letter at a time. They are
            cracked from a leaked database, which is far faster than a login
            page allows.
          </p>

          <ul className={styles.mini}>
            <li className={styles.miniRow} data-c24-rv="">
              <PointArrow />
              <span>
                Length does more than symbols. Twelve characters beats eight
                with a <span className="c24-mono">!</span>.
              </span>
            </li>
            <li className={styles.miniRow} data-c24-rv="">
              <PointArrow />
              <span>
                A common word with a year on the end falls in seconds, however
                it is capitalised.
              </span>
            </li>
            <li className={styles.miniRow} data-c24-rv="">
              <PointArrow />
              <span>
                The scenario matters: a slow hash and a rate-limited login
                multiply the time.
              </span>
            </li>
          </ul>
        </div>

        <div className={styles.panel} aria-labelledby="pw-title" data-c24-rv="">
          <div className={styles.panelHead}>
            <h3 id="pw-title">Check a password pattern</h3>
            <span className={styles.pill}>Runs in your browser</span>
          </div>

          <div className={styles.panelBody}>
            <label className={styles.fieldLabel} htmlFor="pw">
              Sample loaded. Replace it with a pattern like yours.
            </label>

            <div className={styles.pwRow}>
              <input
                id="pw"
                type={hidden ? "password" : "text"}
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                autoComplete="off"
                spellCheck={false}
                autoCapitalize="off"
                className={styles.pwInput}
              />
              <button
                type="button"
                className={`c24-btn ${styles.pwToggle}`}
                aria-pressed={hidden}
                onClick={() => setHidden((prev) => !prev)}
              >
                {hidden ? "Show" : "Hide"}
              </button>
            </div>

            <p className={styles.hint}>
              Nothing you type leaves this page. Still, test a pattern like
              yours, not a password you use today.
            </p>

            <div className={styles.meter} aria-hidden="true">
              {[0, 1, 2, 3].map((barIndex) => (
                <i
                  key={barIndex}
                  className={`${styles.meterBar} ${
                    password && barIndex <= evaluation.level
                      ? activeBarClass
                      : ""
                  }`}
                />
              ))}
            </div>

            <div
              className={`${styles.verdict} ${verdictLevelClass}`}
              role="status"
              aria-live="polite"
            >
              <strong>
                {password ? LEVEL_LABELS[evaluation.level] : "Enter a password"}
              </strong>
              <span>
                {password
                  ? evaluation.seconds < 1
                    ? "cracked instantly"
                    : `cracked in about ${formatDuration(evaluation.seconds)}`
                  : ""}
              </span>
            </div>

            <div className={styles.scen} role="group" aria-label="Attack scenario">
              {SCENARIOS.map((item) => (
                <button
                  key={item.key}
                  type="button"
                  className={styles.scenBtn}
                  aria-pressed={scenarioKey === item.key}
                  onClick={() => setScenarioKey(item.key)}
                >
                  <b>{item.buttonTitle}</b>
                  <small>{item.buttonSub}</small>
                </button>
              ))}
            </div>

            {evaluation.checks.length > 0 && (
              <ul className={styles.checks}>
                {evaluation.checks.map((check) => (
                  <li key={check.id}>
                    <span
                      className={`${styles.dot} ${
                        check.tone === "ok"
                          ? styles.dotOk
                          : check.tone === "mid"
                            ? styles.dotMid
                            : styles.dotNo
                      }`}
                      aria-hidden="true"
                    >
                      {check.symbol}
                    </span>
                    <span>{check.text}</span>
                  </li>
                ))}
              </ul>
            )}

            <p className={styles.assume}>
              <strong>Scenario: {scenario.name}.</strong> {scenario.note} The
              time shown is the average, half of the search space. It uses a
              small built-in word list, so treat it as a guide, not a guarantee.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}