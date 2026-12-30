import { projects } from "./projects";

const github = "https://github.com/navama-xyz";

function Brand() {
  return (
    <a className="brand" href="/">
      <img src="../logos/navama-xyz-lockup-readme.svg" alt="NAVAMA.xyz, home page" width="1190" height="384" />
    </a>
  );
}

/** The logo's two peaks, with legs long enough to run off the page. */
function Peaks() {
  return (
    <svg className="peaks" viewBox="50 96 412 326" aria-hidden="true">
      <path className="n" d="M-236 1080 196 108l60 135" />
      <path className="gap" d="M-116 1080 316 108l432 972" />
      <path className="a" d="M-116 1080 316 108l432 972" />
    </svg>
  );
}

function Footer() {
  return (
    <footer className="band night">
      <div className="in bar">
        <Brand />
        <a href={github}>GitHub</a>
      </div>
    </footer>
  );
}

export const home = (
  <>
    <a className="skip" href="#projects">Skip to the projects</a>
    <header className="page band night hero">
      <div className="in">
        <nav className="bar" aria-label="Main">
          <Brand />
          <a className="wide" href="#projects">Projects</a>
          <a href={github}>GitHub</a>
        </nav>
        <div className="pitch">
          <h1>Software built by AI, <br />guided by people</h1>
          <p>AI agents develop, test and release our projects. People direct the work and make sure it is reliable.</p>
          <a className="btn pale" href="#projects">See the projects</a>
        </div>
        <Peaks />
      </div>
    </header>
    <main id="projects" tabIndex={-1}>
      <section className="page band mde">
        <div className="in">
          <div>
            <h2>md-editor</h2>
            <p>A lightweight Markdown editor for Linux. Write on the left, see the page on the right.</p>
            <div className="acts">
              <a className="btn ink" href="https://mde.navama.xyz">Get md-editor</a>
              <a className="btn line" href={`${github}/md-editor`}>Source code</a>
            </div>
            <p className="small">Free, open source. For Fedora, RHEL, Debian, Ubuntu and Mint.</p>
          </div>
          <img
            src="./src/assets/md-editor.webp"
            alt="md-editor with a note open: its Markdown on the left, the finished page on the right"
            loading="lazy"
            width="1000"
            height="628"
          />
        </div>
      </section>
      <div className="page last">
        <section className="band devs">
          <div className="in">
            <h2>For developers</h2>
            <ul>
              {projects.map(({ name, text, price, source, link }) => (
                <li key={name}>
                  <div>
                    <h3>{name}</h3>
                    <p className="small">{price}, {source}</p>
                  </div>
                  <p>{text}</p>
                  <a href={link.url} aria-label={`${link.label}: ${name}`}>{link.label}</a>
                </li>
              ))}
            </ul>
          </div>
        </section>
        <Footer />
      </div>
    </main>
  </>
);

export const notFound = (
  <main className="page band night hero">
    <div className="in">
      <div className="bar"><Brand /></div>
      <div className="pitch">
        <h1>Page not found</h1>
        <p>This address doesn’t exist on navama.xyz.</p>
        <a className="btn pale" href="/">Go to the home page</a>
      </div>
      <Peaks />
    </div>
  </main>
);
