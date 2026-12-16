import { Page, PageHead } from '../components/Shell.jsx';
import credits from '../data/credits.json';
import { CITIES } from '../data/cities/index.js';

// Every photograph LOCUS shows, with its author, licence and what it really depicts, by city.
export default function Credits() {
  const all = Object.entries(credits);
  const groups = CITIES.map((c) => ({
    city: c,
    list: all.filter(([, x]) => (x.city || 'mumbai') === c.id).sort((a, b) => (a[1].subject || '').localeCompare(b[1].subject || '')),
  })).filter((g) => g.list.length);
  return (
    <Page title="Photo credits">
      <PageHead
        title="Photo credits"
        sub="LOCUS venues are invented, so each one is pictured by a real photograph of the place nearest to it. These are those photographs, from Wikimedia Commons, with their authors and licences."
      />
      <section className="wrap credits-list">
        {groups.map(({ city, list }) => (
          <div key={city.id} className="credits-city">
            <h2 className="h3">
              {city.name} <span className="credits-n">{list.length}</span>
            </h2>
            <ul>
              {list.map(([slug, c]) => (
                <li key={slug}>
                  <img src={`/photos/sm/${slug}.jpg`} alt="" loading="lazy" decoding="async" width="120" height="80" />
                  <span>
                    <strong>{c.subject || slug}</strong>
                    <span>
                      <a href={c.source} target="_blank" rel="noreferrer">
                        {c.author}
                      </a>
                      , {c.license}
                    </span>
                  </span>
                </li>
              ))}
            </ul>
          </div>
        ))}
        <p className="credits-more">Street maps © OpenStreetMap contributors, under the Open Database Licence.</p>
      </section>
    </Page>
  );
}
