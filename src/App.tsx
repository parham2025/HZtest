import { memo, useEffect } from "react";
import { initSite } from "./engine";

const Bolt = () => (
  <svg viewBox="0 0 24 24" aria-hidden="true">
    <path d="M13 2 4 14h6l-1 8 9-12h-6z" />
  </svg>
);
const Plane = () => (
  <svg viewBox="0 0 24 24" aria-hidden="true">
    <path d="M21.5 3.5 2.5 10.8l5.6 2.1 2.1 6.4 3-3.8 5.2 3.9z" />
  </svg>
);
const LangBtns = () => (
  <>
    <button data-lang="en">EN</button>
    <button data-lang="ckb">کوردی</button>
    <button data-lang="fa">فارسی</button>
    <button data-lang="ar">العربية</button>
  </>
);

const Site = memo(function Site() {
  useEffect(() => {
    const destroy = initSite();
    return destroy;
  }, []);

  return (
    <>
      <div id="vhprobe" />
      <div id="loader">
        <div className="ld-in">
          <div className="ld-logo">
            PA<span>forge</span>
          </div>
          <div className="ld-bar">
            <i />
          </div>
          <div className="ld-num">0%</div>
        </div>
      </div>
      <canvas id="gl" />
      <div id="progress" />

      <header id="nav">
        <a href="#hero" className="logo" data-go="hero" aria-label="PAforge">
          <svg viewBox="0 0 32 32" aria-hidden="true">
            <path d="M16 1 29 8.5v15L16 31 3 23.5v-15z" style={{ fill: "var(--accent)" }} />
            <path d="M16 7 24 11.6v8.8L16 25l-8-4.6v-8.8z" style={{ fill: "var(--bg)" }} />
          </svg>
          <span>
            PA<b>forge</b>
          </span>
        </a>
        <nav className="links">
          <a href="#manifesto" data-go="manifesto" data-i18n="nav_about" />
          <a href="#craft" data-go="craft" data-i18n="nav_craft" />
          <a href="#process" data-go="process" data-i18n="nav_process" />
          <a href="#work" data-go="work" data-i18n="nav_work" />
          <a href="#contact" data-go="contact" data-i18n="nav_contact" />
        </nav>
        <div className="nav-r">
          <div className="langs" role="group" aria-label="Language">
            <LangBtns />
          </div>
          <a className="tg" href="https://t.me/PAforge" target="_blank" rel="noopener noreferrer">
            <Plane />
            <span data-i18n="nav_cta" />
          </a>
        </div>
      </header>

      <main>
        {/* HERO */}
        <section id="hero" className="hero">
          <div className="hero-in" id="heroIn">
            <p className="kicker" data-i18n="hero_kicker" />
            <h1 className="display hero-title">
              <span className="line">
                <span data-i18n="hero_l1" />
              </span>
              <span className="line">
                <span data-i18n="hero_l2" />
              </span>
            </h1>
            <p className="hero-sub" data-i18n="hero_sub" />
            <div className="scroll-hint">
              <i />
              <span data-i18n="hero_scroll" />
            </div>
          </div>
          <div className="sticker" id="sticker">
            <svg viewBox="0 0 100 100">
              <defs>
                <path id="cp" d="M50 50m-38 0a38 38 0 1 1 76 0a38 38 0 1 1-76 0" />
              </defs>
              <text fontFamily="Chango, sans-serif" fontSize="7" fill="currentColor">
                <textPath href="#cp" textLength="234" lengthAdjust="spacing">
                  PAFORGE • DEV TEAM • PAFORGE • DEV TEAM •
                </textPath>
              </text>
            </svg>
            <div className="core">
              <Bolt />
            </div>
          </div>
          <div className="band" id="band">
            <div className="mq" id="mq" />
          </div>
        </section>

        {/* MANIFESTO */}
        <section id="manifesto">
          <div className="mf-wrap" id="mfWrap">
            <div className="mf-stage">
              <div className="mini m1">
                <canvas data-art="code" data-pal="c1" />
              </div>
              <div className="mini m2">
                <canvas data-art="gears" data-pal="c2" />
              </div>
              <div className="mini m3">
                <canvas data-art="blob" data-pal="c4" />
              </div>
              <p className="mf-text" id="mfText" />
            </div>
          </div>
        </section>

        {/* CRAFT */}
        <section id="craft">
          <div className="cr-wrap" id="crWrap">
            <div className="cr-stage">
              <div className="cr-track" id="crTrack">
                <div className="cr-title">
                  <h2 className="display" data-i18n="craft_title" />
                  <p data-i18n="craft_hint" />
                </div>
                {[
                  ["k1", "01", "code", "c1", "c1"],
                  ["k2", "02", "sphere", "c2", "c2"],
                  ["k3", "03", "gears", "c3", "c3"],
                  ["k4", "04", "blob", "c4", "c4"],
                ].map(([k, n, art, pal, key]) => (
                  <article className={"card " + k} key={k}>
                    <div className="card-in">
                      <span className="card-n">{n}</span>
                      <div className="art">
                        <canvas data-art={art} data-pal={pal} />
                      </div>
                      <div className="card-t">
                        <h3 data-i18n={key + "_t"} />
                        <p data-i18n={key + "_d"} />
                      </div>
                    </div>
                  </article>
                ))}
                <div style={{ width: "8vw", flex: "none" }} />
              </div>
            </div>
          </div>
        </section>

        {/* PROCESS */}
        <section id="process">
          <div className="pr-wrap" id="prWrap">
            <div className="pr-stage">
              <div className="pr-world" id="prWorld">
                <div className="pr-item">
                  <div className="pn pn-title">
                    <p className="kicker" data-i18n="nav_process" />
                    <h2 className="display" data-i18n="proc_title" />
                  </div>
                </div>
                {["01", "02", "03", "04"].map((n, i) => (
                  <div className="pr-item" key={n}>
                    <div className="pn">
                      <span className="pn-num">{n}</span>
                      <h3 className="display" data-i18n={"p" + (i + 1) + "_t"} />
                      <p data-i18n={"p" + (i + 1) + "_d"} />
                    </div>
                  </div>
                ))}
              </div>
              <div className="pr-bar">
                <i id="prBar" />
              </div>
              <div className="pr-count" id="prCount">
                00 / 04
              </div>
            </div>
          </div>
        </section>

        {/* WORK */}
        <section id="work">
          <div className="wk-head" id="wkHead">
            <p className="kicker rv" data-i18n="work_label" />
            <h2 className="display wk-big" id="wkBig" data-i18n="work_title" />
          </div>

          <div className="el">
            <div className="el-copy rv">
              <span className="wk-tag" data-i18n="el_tag" />
              <h3 className="wk-name">
                <Bolt />
                <span>Electropy</span>
              </h3>
              <p className="el-lead" data-i18n="el_d" />
              <div className="el-feats">
                {[1, 2, 3].map((n) => (
                  <div className="el-f" key={n}>
                    <b>0{n}</b>
                    <div>
                      <h4 data-i18n={"f" + n + "_t"} />
                      <p data-i18n={"f" + n + "_d"} />
                    </div>
                  </div>
                ))}
              </div>
              <div className="el-cta">
                <a className="btn-main" href="http://electropy.paforge.ir" target="_blank" rel="noopener noreferrer">
                  <span data-i18n="el_cta" />
                  <span aria-hidden="true">↗</span>
                </a>
                <span className="el-live">
                  <i />
                  <span data-i18n="el_live" />
                </span>
              </div>
            </div>

            <div className="el-stage" id="elStage">
              <div className="el-halo" />
              <a className="el-win" id="elWin" href="http://electropy.paforge.ir" target="_blank" rel="noopener noreferrer" aria-label="Electropy">
                <div className="el-bar">
                  <i />
                  <i />
                  <i />
                  <span className="el-url">electropy.paforge.ir</span>
                </div>
                <div className="el-screen" id="elScreen">
                  <div className="el-dash">
                    <aside className="el-side">
                      <b className="on" />
                      <b />
                      <b />
                      <b />
                    </aside>
                    <div className="el-main">
                      <div className="el-card c-chart">
                        <span className="el-lbl">Flow</span>
                        <canvas data-art="chart" />
                      </div>
                      <div className="el-card c-gauge">
                        <span className="el-lbl">Load</span>
                        <canvas data-art="gauge" />
                      </div>
                      <div className="el-card c-bars">
                        <span className="el-lbl">Signal</span>
                        <canvas data-art="bars" />
                      </div>
                      <div className="el-card c-list">
                        <span className="el-lbl">Modes</span>
                        <div className="el-rows">
                          <div className="row">
                            <span>Live</span>
                            <i className="tgl" />
                          </div>
                          <div className="row">
                            <span>Auto</span>
                            <i className="tgl" />
                          </div>
                          <div className="row">
                            <span>Sync</span>
                            <i className="tgl off" />
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                  <img
                    id="elShot"
                    className="el-shot"
                    src="image-1.png"
                    alt="Electropy screenshot"
                    onError={(e) => {
                      e.currentTarget.style.display = "none";
                    }}
                  />
                  <span className="el-open">
                    <span data-i18n="el_cta" /> ↗
                  </span>
                </div>
              </a>
              <div className="el-chip c-a" data-k="18">
                <span>⚡ Live</span>
              </div>
              <div className="el-chip c-b" data-k="26">
                <span>● Ready</span>
              </div>
              <div className="el-chip c-c" data-k="12">
                <span>∿ Flow</span>
              </div>
              <p className="el-hint" data-i18n="el_hint" />
            </div>
          </div>

          <div className="next rv">
            <div>
              <small data-i18n="next_t" />
            </div>
            <h3 className="display" data-i18n="next_d" />
          </div>
        </section>

        {/* CONTACT */}
        <section id="contact" className="ct">
          <p className="kicker rv" data-i18n="contact_k" />
          <h2 className="display ct-t rv">
            <span data-i18n="contact_t1" />
            <span data-i18n="contact_t2" />
          </h2>
          <a className="btn-tg" id="magnet" href="https://t.me/PAforge" target="_blank" rel="noopener noreferrer">
            <Plane />
            <span data-i18n="contact_btn" />
          </a>
          <div className="foot">
            <span data-i18n="footer" />
            <div className="langs">
              <LangBtns />
            </div>
            <a href="https://t.me/PAforge" target="_blank" rel="noopener noreferrer">
              t.me/PAforge
            </a>
          </div>
        </section>
      </main>
    </>
  );
});

export default function App() {
  return <Site />;
}
