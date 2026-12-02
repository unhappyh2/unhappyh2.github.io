const feed = document.querySelector("#asides-feed");
const dateFormat = new Intl.DateTimeFormat("en", {
  month: "long", day: "numeric", year: "numeric", timeZone: "UTC"
});

function makeNote(date, id, body) {
  const article = document.createElement("article");
  article.className = "short-note";
  article.id = id;
  const link = document.createElement("a");
  link.href = "#" + id;
  link.className = "note-permalink";
  const time = document.createElement("time");
  time.dateTime = date;
  time.textContent = dateFormat.format(new Date(date + "T00:00:00Z"));
  link.setAttribute("aria-label", "Permanent link to note from " + time.textContent);
  link.append(time);
  const paragraph = document.createElement("p");
  paragraph.dir = "auto";
  paragraph.textContent = body;
  article.append(link, paragraph);
  return article;
}

async function loadNotes() {
  try {
    const response = await fetch(new URL("entries.txt", import.meta.url), {cache: "no-cache"});
    if (!response.ok) throw new Error("Notes unavailable");
    const source = (await response.text()).replace(/\r\n/g, "\n");
    const headings = [...source.matchAll(/^## (\d{4}-\d{2}-\d{2}) \| ([a-z0-9-]+)[ \t]*$/gm)];
    const notes = headings.map((heading, index) => {
      const end = headings[index + 1]?.index ?? source.length;
      const body = source.slice(heading.index + heading[0].length, end).trim();
      return makeNote(heading[1], heading[2], body);
    });
    if (notes.length) {
      feed.replaceChildren(...notes.reverse());
      document.getElementById(location.hash.slice(1))?.scrollIntoView();
    } else {
      feed.textContent = "No asides yet.";
    }
  } catch {
    const link = document.createElement("a");
    link.className = "text-link";
    link.href = "entries.txt";
    link.textContent = "Read the plain-text notes";
    feed.replaceChildren("The notes couldn’t be loaded. ", link);
  }
}

loadNotes();
